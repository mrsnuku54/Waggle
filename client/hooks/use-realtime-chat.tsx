'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../../supabase'

interface UseRealtimeChatProps {
  matchId: number
}

export interface ChatMessage {
  id: string
  content: string
  user: {
    name: string
  }
  createdAt: string
}

const EVENT_MESSAGE_TYPE = 'message'

interface MessageRow {
  id: number | string
  text: string
  created_at: string
  sender_name: string
}

function mapMessage(row: MessageRow): ChatMessage {
  if (!row.sender_name?.trim()) {
    throw new Error(`Could not load the sender name for message ${row.id}.`)
  }

  return {
    id: String(row.id),
    content: row.text,
    user: { name: row.sender_name },
    createdAt: row.created_at,
  }
}

function mapBroadcastMessage(payload: unknown): ChatMessage | null {
  if (!payload || typeof payload !== 'object') return null

  const message = payload as Record<string, unknown>
  const user = message.user
  if (!user || typeof user !== 'object') return null

  const name = (user as Record<string, unknown>).name
  if (
    (typeof message.id !== 'string' && typeof message.id !== 'number') ||
    typeof message.content !== 'string' ||
    typeof name !== 'string' ||
    typeof message.createdAt !== 'string'
  ) {
    return null
  }

  return {
    id: String(message.id),
    content: message.content,
    user: { name },
    createdAt: message.createdAt,
  }
}

function mergeMessages(current: ChatMessage[], incoming: ChatMessage[]) {
  const byId = new Map(current.map((message) => [message.id, message]))
  incoming.forEach((message) => byId.set(message.id, message))
  return [...byId.values()].sort((first, second) =>
    first.createdAt.localeCompare(second.createdAt),
  )
}

interface MatchMessages {
  matchId: number
  messages: ChatMessage[]
}

interface ChatConnection {
  matchId: number
  connected: boolean
}

export function useRealtimeChat({ matchId }: UseRealtimeChatProps) {
  const [messageState, setMessageState] = useState<MatchMessages>({
    matchId,
    messages: [],
  })
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const ownerIdRef = useRef<number | null>(null)
  const [connection, setConnection] = useState<ChatConnection>({
    matchId,
    connected: false,
  })
  const [chatError, setChatError] = useState<{ matchId: number; message: string | null }>({
    matchId,
    message: null,
  })
  const isConnected = connection.matchId === matchId && connection.connected
  const messages = messageState.matchId === matchId ? messageState.messages : []
  const error = chatError.matchId === matchId ? chatError.message : null

  useEffect(() => {
    let active = true
    let channel: ReturnType<typeof supabase.channel> | null = null
    let presenceInterval: number | undefined
    let presenceSessionId: string | null = null
    let presenceOwnerId: number | null = null
    let visibilityHandler: (() => void) | null = null
    channelRef.current = null
    ownerIdRef.current = null

    const loadHistory = async () => {
      const { data, error: historyError } = await supabase
        .from('messages')
        .select('id, text, created_at, sender_name')
        .eq('match_id', matchId)
        .order('created_at', { ascending: true })

      if (historyError) throw historyError

      const history = (data as MessageRow[]).map(mapMessage)
      if (active) {
        setMessageState((current) => ({
          matchId,
          messages: mergeMessages(
            current.matchId === matchId ? current.messages : [],
            history,
          ),
        }))
      }
    }

    const connect = async () => {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError) throw authError
      if (!user) throw new Error('You must be signed in to open this chat.')

      const { data: owner, error: ownerError } = await supabase
        .from('owners')
        .select('id')
        .eq('auth_id', user.id)
        .single()

      if (ownerError) throw ownerError
      if (!active) return

      const stalePresenceBefore = new Date(Date.now() - 90_000).toISOString()
      const { error: stalePresenceError } = await supabase
        .from('chat_presence')
        .delete()
        .eq('owner_id', owner.id)
        .lt('last_seen_at', stalePresenceBefore)
      if (stalePresenceError) throw stalePresenceError
      if (!active) return

      ownerIdRef.current = owner.id
      presenceOwnerId = owner.id
      presenceSessionId = crypto.randomUUID()

      const updatePresence = async (isActive: boolean) => {
        if (!presenceSessionId) return

        const result = isActive
          ? await supabase.from('chat_presence').upsert(
              {
                owner_id: owner.id,
                match_id: matchId,
                session_id: presenceSessionId,
                last_seen_at: new Date().toISOString(),
              },
              { onConflict: 'owner_id,match_id,session_id' },
            )
          : await supabase
              .from('chat_presence')
              .delete()
              .eq('owner_id', owner.id)
              .eq('match_id', matchId)
              .eq('session_id', presenceSessionId)

        if (result.error && active) {
          setChatError({
            matchId,
            message: `Could not update chat activity: ${result.error.message}`,
          })
        }
      }

      visibilityHandler = () => {
        void updatePresence(document.visibilityState === 'visible')
      }

      const newChannel = supabase.channel(`match:${matchId}:messages`, {
        config: { private: true },
      })
      channel = newChannel
      channelRef.current = newChannel

      newChannel
        .on('broadcast', { event: EVENT_MESSAGE_TYPE }, (payload) => {
          const message = mapBroadcastMessage(payload.payload)
          if (message) {
            setMessageState((current) => ({
              matchId,
              messages: mergeMessages(
                current.matchId === matchId ? current.messages : [],
                [message],
              ),
            }))
          }
        })
        .subscribe((status) => {
          if (!active) return
          setConnection({ matchId, connected: status === 'SUBSCRIBED' })

          if (status === 'SUBSCRIBED') {
            setChatError({ matchId, message: null })
            void supabase
              .from('notifications')
              .update({ read_at: new Date().toISOString() })
              .eq('recipient_owner_id', owner.id)
              .eq('match_id', matchId)
              .is('read_at', null)
              .then(({ error: notificationError }) => {
                if (active && notificationError) {
                  setChatError({
                    matchId,
                    message: `Could not mark chat notifications as read: ${notificationError.message}`,
                  })
                }
              })
            if (visibilityHandler) {
              document.addEventListener('visibilitychange', visibilityHandler)
              visibilityHandler()
            }
            if (presenceInterval === undefined) {
              presenceInterval = window.setInterval(() => {
                if (document.visibilityState === 'visible') void updatePresence(true)
              }, 30_000)
            }
            void loadHistory().catch((historyError: unknown) => {
              if (active) {
                setChatError({
                  matchId,
                  message:
                    historyError instanceof Error
                      ? historyError.message
                      : 'Could not load chat history.',
                })
              }
            })
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            setChatError({
              matchId,
              message: 'Could not connect to this chat. Please try again.',
            })
          }
        })
    }

    void connect().catch((connectError: unknown) => {
      if (active) {
        setChatError({
          matchId,
          message:
            connectError instanceof Error
              ? connectError.message
              : 'Could not initialize this chat.',
        })
      }
    })

    return () => {
      active = false
      ownerIdRef.current = null
      channelRef.current = null
      if (presenceInterval !== undefined) window.clearInterval(presenceInterval)
      if (visibilityHandler) {
        document.removeEventListener('visibilitychange', visibilityHandler)
      }
      if (presenceSessionId && presenceOwnerId !== null) {
        void supabase
          .from('chat_presence')
          .delete()
          .eq('owner_id', presenceOwnerId)
          .eq('match_id', matchId)
          .eq('session_id', presenceSessionId)
          .then(({ error: presenceError }) => {
            if (presenceError) console.error('Could not clear chat activity:', presenceError)
          })
      }
      if (channel) void supabase.removeChannel(channel)
    }
  }, [matchId])

  const sendMessage = useCallback(
    async (content: string): Promise<boolean> => {
      const ownerId = ownerIdRef.current
      if (!ownerId || !channelRef.current || !isConnected) return false

      const text = content.trim()
      if (!text) return false

      setChatError({ matchId, message: null })
      try {
        const { data, error: insertError } = await supabase
          .from('messages')
          .insert({
            text,
            match_id: matchId,
            sender_owner_id: ownerId,
          })
          .select('id, text, created_at, sender_name')
          .single()

        if (insertError) throw insertError

        const message = mapMessage(data as MessageRow)
        setMessageState((current) => ({
          matchId,
          messages: mergeMessages(
            current.matchId === matchId ? current.messages : [],
            [message],
          ),
        }))
        return true
      } catch (sendError) {
        setChatError({
          matchId,
          message:
            sendError instanceof Error
              ? sendError.message
              : 'Could not send this message.',
        })
        return false
      }
    },
    [isConnected, matchId],
  )

  return { messages, sendMessage, isConnected, error }
}
