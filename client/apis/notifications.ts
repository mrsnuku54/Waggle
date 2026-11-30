import { supabase } from '../../supabase'

export type NotificationType = 'message' | 'match'

export interface AppNotification {
  id: number
  recipient_owner_id: number
  type: NotificationType
  match_id: number
  message_id: number | null
  title: string
  body: string
  created_at: string
  read_at: string | null
}

export async function getNotifications(ownerId: number): Promise<AppNotification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('id, recipient_owner_id, type, match_id, message_id, title, body, created_at, read_at')
    .eq('recipient_owner_id', ownerId)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) throw error
  return data as AppNotification[]
}

export async function markNotificationRead(
  notificationId: number,
  ownerId: number,
): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', notificationId)
    .eq('recipient_owner_id', ownerId)

  if (error) throw error
}

export async function markAllNotificationsRead(ownerId: number): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('recipient_owner_id', ownerId)
    .is('read_at', null)

  if (error) throw error
}
