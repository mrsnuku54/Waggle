import { Send } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import { ChatMessageItem } from '@/components/chat-message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useChatScroll } from '@/hooks/use-chat-scroll'
import { useRealtimeChat } from '@/hooks/use-realtime-chat'
import { cn } from '@/lib/utils'

interface RealtimeChatProps {
  matchId: number
  username: string
}

export const RealtimeChat = ({ matchId, username }: RealtimeChatProps) => {
  const { containerRef, scrollToBottom } = useChatScroll()
  const { messages, sendMessage, isConnected, error } = useRealtimeChat({
    matchId,
  })
  const [newMessage, setNewMessage] = useState('')

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const handleSendMessage = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault()
      if (!newMessage.trim() || !isConnected) return

      if (await sendMessage(newMessage)) setNewMessage('')
    },
    [newMessage, isConnected, sendMessage],
  )

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-3xl border-2 border-amber-300/75 bg-slate-950/65 text-violet-50 shadow-2xl shadow-black/60 ring-1 ring-violet-300/25 backdrop-blur-md antialiased">
      <div
        ref={containerRef}
        className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5"
      >
        {messages.length === 0 ? (
          <div className="rounded-2xl border border-violet-300/20 bg-slate-900/60 px-4 py-6 text-center text-sm font-medium text-violet-200/80">
            No messages yet. Start the conversation!
          </div>
        ) : null}
        <div className="space-y-1">
          {messages.map((message, index) => {
            const previousMessage = index > 0 ? messages[index - 1] : null
            const showHeader =
              !previousMessage ||
              previousMessage.user.name !== message.user.name

            return (
              <div
                key={message.id}
                className="animate-in fade-in slide-in-from-bottom-4 duration-300"
              >
                <ChatMessageItem
                  message={message}
                  isOwnMessage={message.user.name === username}
                  showHeader={showHeader}
                />
              </div>
            )
          })}
        </div>
      </div>

      {error ? (
        <p
          className="mx-4 mb-2 rounded-xl border border-rose-400/50 bg-rose-950/85 px-3.5 py-2 text-xs font-semibold text-rose-200"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <form
        onSubmit={handleSendMessage}
        className="flex w-full items-center gap-2 border-t border-violet-300/25 bg-slate-900/70 p-3.5 sm:p-4"
      >
        <Input
          className={cn(
            'rounded-full border-2 border-amber-300/45 bg-slate-950/80 px-4 py-2 text-sm font-medium text-violet-50 shadow-inner placeholder:text-violet-200/45 transition-all duration-300 hover:border-amber-300/75 focus-visible:border-amber-300 focus-visible:ring-4 focus-visible:ring-amber-300/25',
            isConnected && newMessage.trim() ? 'w-[calc(100%-44px)]' : 'w-full',
          )}
          type="text"
          value={newMessage}
          onChange={(event) => setNewMessage(event.target.value)}
          placeholder="Type a message..."
          disabled={!isConnected}
        />
        {isConnected && newMessage.trim() && (
          <Button
            className="aspect-square shrink-0 cursor-pointer rounded-full border-2 border-amber-300 bg-amber-300 text-slate-950 shadow-md transition-all duration-150 hover:bg-amber-400 animate-in fade-in slide-in-from-right-4 duration-300"
            type="submit"
            disabled={!isConnected}
          >
            <Send className="size-4" />
          </Button>
        )}
      </form>
    </div>
  )
}
