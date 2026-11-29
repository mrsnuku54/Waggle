import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getMyOwner } from '../apis/owners'
import { supabase } from '../../supabase'

export function useOwner() {
  const [authUserId, setAuthUserId] = useState<string | null | undefined>()

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUserId(session?.user.id ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  return useQuery({
    queryKey: ['owner', authUserId],
    queryFn: getMyOwner,
    enabled: authUserId !== undefined,
  })
}
