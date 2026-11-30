import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../supabase'

interface UsePushNotificationsResult {
  isSupported: boolean
  isSubscribed: boolean
  isBusy: boolean
  error: string | null
  subscribe: () => Promise<void>
  unsubscribe: () => Promise<void>
}

interface SubscriptionState {
  ownerId: number | undefined
  isSubscribed: boolean
}

function decodeVapidKey(value: string): ArrayBuffer {
  const padding = '='.repeat((4 - (value.length % 4)) % 4)
  const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = window.atob(base64)
  const bytes = new Uint8Array(raw.length)
  for (let index = 0; index < raw.length; index += 1) {
    bytes[index] = raw.charCodeAt(index)
  }
  return bytes.buffer
}

export function usePushNotifications(ownerId: number | undefined): UsePushNotificationsResult {
  const isSupported =
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  const [subscriptionState, setSubscriptionState] = useState<SubscriptionState>({
    ownerId,
    isSubscribed: false,
  })
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isSubscribed =
    subscriptionState.ownerId === ownerId && subscriptionState.isSubscribed

  useEffect(() => {
    if (!isSupported || ownerId === undefined) return

    let active = true
    void navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => {
        if (active) setSubscriptionState({ ownerId, isSubscribed: subscription !== null })
      })
      .catch((registrationError: unknown) => {
        if (active) {
          setError(
            registrationError instanceof Error
              ? registrationError.message
              : 'Could not check browser notification settings.',
          )
        }
      })

    return () => {
      active = false
    }
  }, [isSupported, ownerId])

  const subscribe = useCallback(async () => {
    if (ownerId === undefined) {
      setError('Sign in before enabling browser notifications.')
      return
    }

    const vapidPublicKey = import.meta.env.VITE_SUPABASE_VAPID_PUBLIC_KEY
    if (!vapidPublicKey) {
      setError('Browser notifications are not configured yet.')
      return
    }

    setIsBusy(true)
    setError(null)
    try {
      const permission =
        Notification.permission === 'default'
          ? await Notification.requestPermission()
          : Notification.permission

      if (permission !== 'granted') {
        throw new Error('Allow notifications in your browser settings to enable push alerts.')
      }

      const registration = await navigator.serviceWorker.register('/sw.js')
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeVapidKey(vapidPublicKey),
        }))
      const subscriptionData = subscription.toJSON()
      const endpoint = subscriptionData.endpoint
      const p256dh = subscriptionData.keys?.p256dh
      const auth = subscriptionData.keys?.auth

      if (!endpoint || !p256dh || !auth) {
        throw new Error('The browser returned an incomplete push subscription.')
      }

      const { error: saveError } = await supabase.from('push_subscriptions').upsert(
        {
          owner_id: ownerId,
          endpoint,
          p256dh,
          auth,
        },
        { onConflict: 'owner_id,endpoint' },
      )

      if (saveError) throw saveError
      setSubscriptionState({ ownerId, isSubscribed: true })
    } catch (subscriptionError) {
      setError(
        subscriptionError instanceof Error
          ? subscriptionError.message
          : 'Could not enable browser notifications.',
      )
    } finally {
      setIsBusy(false)
    }
  }, [ownerId])

  const unsubscribe = useCallback(async () => {
    if (ownerId === undefined) return

    setIsBusy(true)
    setError(null)
    try {
      const registration = await navigator.serviceWorker.getRegistration('/')
      const subscription = await registration?.pushManager.getSubscription()
      if (!subscription) {
        setSubscriptionState({ ownerId, isSubscribed: false })
        return
      }

      const { error: deleteError } = await supabase
        .from('push_subscriptions')
        .delete()
        .eq('owner_id', ownerId)
        .eq('endpoint', subscription.endpoint)
      if (deleteError) throw deleteError

      const unsubscribed = await subscription.unsubscribe()
      if (!unsubscribed) throw new Error('The browser did not remove the push subscription.')
      setSubscriptionState({ ownerId, isSubscribed: false })
    } catch (subscriptionError) {
      setError(
        subscriptionError instanceof Error
          ? subscriptionError.message
          : 'Could not disable browser notifications.',
      )
    } finally {
      setIsBusy(false)
    }
  }, [ownerId])

  return { isSupported, isSubscribed, isBusy, error, subscribe, unsubscribe }
}
