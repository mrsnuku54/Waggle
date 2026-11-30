import { useEffect, useId } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getNotifications } from '../apis/notifications'
import { supabase } from '../../supabase'

export function useNotifications(ownerId: number | undefined) {
  const subscriptionId = useId().replace(/:/g, '')
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: ['notifications', ownerId],
    queryFn: () => {
      if (ownerId === undefined) throw new Error('Owner ID is required to load notifications.')
      return getNotifications(ownerId)
    },
    enabled: ownerId !== undefined,
  })

  useEffect(() => {
    if (ownerId === undefined) return

    const channel = supabase
      .channel(`notifications:owner:${ownerId}:${subscriptionId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `recipient_owner_id=eq.${ownerId}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey: ['notifications', ownerId] })
        },
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [ownerId, queryClient, subscriptionId])

  return query
}
