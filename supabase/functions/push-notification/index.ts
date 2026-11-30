import { createClient } from '@supabase/supabase-js'
import webpush from 'web-push'

interface NotificationRecord {
  id: number
  recipient_owner_id: number
  type: 'message' | 'match'
  match_id: number
  title: string
  body: string
}

interface WebhookPayload {
  type?: string
  table?: string
  schema?: string
  record?: NotificationRecord
}

const webhookSecret = Deno.env.get('PUSH_WEBHOOK_SECRET')
const supabaseUrl = Deno.env.get('SUPABASE_URL')
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY')
const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY')
const vapidSubject = Deno.env.get('VAPID_SUBJECT')

Deno.serve(async (request) => {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed.' }, { status: 405 })
  }
  if (!webhookSecret || request.headers.get('x-notification-webhook-secret') !== webhookSecret) {
    return Response.json({ error: 'Unauthorized.' }, { status: 401 })
  }
  if (!supabaseUrl || !serviceRoleKey || !vapidPublicKey || !vapidPrivateKey || !vapidSubject) {
    console.error('Push notification function secrets are incomplete.')
    return Response.json({ error: 'Push notifications are not configured.' }, { status: 500 })
  }

  let payload: WebhookPayload
  try {
    payload = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON payload.' }, { status: 400 })
  }

  const notification = payload.record
  if (
    payload.type !== 'INSERT' ||
    payload.schema !== 'public' ||
    payload.table !== 'notifications' ||
    !notification ||
    !Number.isSafeInteger(notification.id) ||
    !Number.isSafeInteger(notification.recipient_owner_id) ||
    !Number.isSafeInteger(notification.match_id) ||
    !['message', 'match'].includes(notification.type) ||
    typeof notification.title !== 'string' ||
    typeof notification.body !== 'string'
  ) {
    return Response.json({ error: 'Unexpected notification event payload.' }, { status: 400 })
  }

  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey)
  const supabase = createClient(supabaseUrl, serviceRoleKey)
  const { data: subscriptions, error: subscriptionsError } = await supabase
    .from('push_subscriptions')
    .select('endpoint, p256dh, auth')
    .eq('owner_id', notification.recipient_owner_id)

  if (subscriptionsError) {
    console.error('Could not load push subscriptions:', subscriptionsError)
    return Response.json({ error: 'Could not load push subscriptions.' }, { status: 500 })
  }

  const pushPayload = JSON.stringify({
    title: notification.title,
    body:
      notification.type === 'message'
        ? 'Open Waggle to read your new message.'
        : notification.body,
    url: `/matches/${notification.match_id}`,
    tag: `waggle-${notification.type}-${notification.id}`,
  })

  const failures: string[] = []
  let sent = 0

  for (const subscription of subscriptions) {
    try {
      await webpush.sendNotification(
        {
          endpoint: subscription.endpoint,
          keys: { p256dh: subscription.p256dh, auth: subscription.auth },
        },
        pushPayload,
      )
      sent += 1
    } catch (pushError) {
      const statusCode =
        typeof pushError === 'object' && pushError !== null && 'statusCode' in pushError
          ? Number(pushError.statusCode)
          : undefined

      if (statusCode === 404 || statusCode === 410) {
        const { error: deleteError } = await supabase
          .from('push_subscriptions')
          .delete()
          .eq('owner_id', notification.recipient_owner_id)
          .eq('endpoint', subscription.endpoint)
        if (deleteError) failures.push(`Could not remove expired subscription: ${deleteError.message}`)
      } else {
        failures.push(pushError instanceof Error ? pushError.message : 'Push delivery failed.')
      }
    }
  }

  if (failures.length > 0) {
    console.error('One or more push notifications failed:', failures)
    return Response.json({ sent, failures }, { status: 502 })
  }

  return Response.json({ sent })
})
