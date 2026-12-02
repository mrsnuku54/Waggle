import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getMyOwner } from '../apis/owners'
import { supabase } from '../../supabase'

interface AuthState {
  userId: string | null
  error?: Error
}

export function useOwner() {
  const [authState, setAuthState] = useState<AuthState>()

  useEffect(() => {
    let active = true
    let receivedAuthChange = false
    let receivedSession = false
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (_event === 'INITIAL_SESSION' && !session) return

      if (_event !== 'INITIAL_SESSION') receivedAuthChange = true
      if (session) receivedSession = true
      setAuthState({ userId: session?.user.id ?? null })
    })

    void supabase.auth.getSession().then(
      ({ data, error }) => {
        if (!active || receivedAuthChange || receivedSession) return

        setAuthState(
          error
            ? { userId: null, error }
            : { userId: data.session?.user.id ?? null },
        )
      },
      (error: unknown) => {
        if (!active || receivedAuthChange || receivedSession) return

        setAuthState({
          userId: null,
          error: error instanceof Error ? error : new Error(String(error)),
        })
      },
    )

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  return useQuery({
    queryKey: ['owner', authState?.userId, authState?.error?.message],
    queryFn: () => {
      if (authState?.error) throw authState.error
      return getMyOwner()
    },
    enabled: authState !== undefined,
  })
}
