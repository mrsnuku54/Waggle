import { Link } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  markAllNotificationsRead,
  markNotificationRead,
} from '../apis/notifications'
import { useOwner } from '../hooks/useOwner'
import { useNotifications } from '../hooks/useNotifications'
import { usePushNotifications } from '../hooks/usePushNotifications'

function Notifications() {
  const owner = useOwner()
  const ownerId = owner.data?.id
  const notifications = useNotifications(ownerId)
  const push = usePushNotifications(ownerId)
  const queryClient = useQueryClient()

  const markAllRead = useMutation({
    mutationFn: () => {
      if (ownerId === undefined) throw new Error('Sign in to update notifications.')
      return markAllNotificationsRead(ownerId)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications', ownerId] }),
  })

  const markOneRead = useMutation({
    mutationFn: (id: number) => {
      if (ownerId === undefined) throw new Error('Sign in to update notifications.')
      return markNotificationRead(id, ownerId)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications', ownerId] }),
  })

  if (owner.isPending) return <p role="status">Loading your profile...</p>
  if (owner.isError) {
    return <p role="alert">Could not load your profile: {owner.error.message}</p>
  }
  if (!owner.data) {
    return (
      <section className="mx-auto max-w-3xl space-y-4 p-4">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <p>Log in to view your notifications.</p>
        <Link to="/login">Log in</Link>
      </section>
    )
  }
  if (notifications.isPending) return <p role="status">Loading notifications...</p>
  if (notifications.isError) {
    return <p role="alert">Could not load notifications: {notifications.error.message}</p>
  }

  const unreadCount = notifications.data.filter((item) => item.read_at === null).length

  return (
    <section className="mx-auto max-w-3xl space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Notifications</h1>
        {unreadCount > 0 ? (
          <button
            type="button"
            className="rounded-md border px-3 py-2 text-sm"
            disabled={markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
          >
            Mark all as read
          </button>
        ) : null}
      </div>

      <section aria-labelledby="push-settings-heading" className="space-y-2 rounded-lg border p-4">
        <h2 id="push-settings-heading" className="font-semibold">
          Browser notifications
        </h2>
        {!push.isSupported ? (
          <p className="text-sm text-muted-foreground">
            Push notifications are not supported by this browser.
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Get alerts for messages and matches when supported by your browser and platform,
              including when Waggle is not open.
            </p>
            <button
              type="button"
              className="rounded-md border px-3 py-2 text-sm"
              disabled={push.isBusy}
              onClick={() => void (push.isSubscribed ? push.unsubscribe() : push.subscribe())}
            >
              {push.isBusy
                ? 'Saving...'
                : push.isSubscribed
                  ? 'Disable browser notifications'
                  : 'Enable browser notifications'}
            </button>
          </>
        )}
        {push.error ? <p role="alert">{push.error}</p> : null}
      </section>

      {markAllRead.isError ? (
        <p role="alert">
          Could not mark notifications as read: {markAllRead.error.message}
        </p>
      ) : null}
      {markOneRead.isError ? (
        <p role="alert">Could not update this notification: {markOneRead.error.message}</p>
      ) : null}

      {notifications.data.length === 0 ? (
        <p>No notifications yet.</p>
      ) : (
        <ul className="space-y-3">
          {notifications.data.map((notification) => (
            <li
              key={notification.id}
              className={`rounded-lg border p-4 ${
                notification.read_at === null ? 'border-primary/50 bg-muted/50' : ''
              }`}
            >
              <Link
                to={`/matches/${notification.match_id}`}
                className="block"
                onClick={() => {
                  if (notification.read_at === null) markOneRead.mutate(notification.id)
                }}
              >
                <p className="font-semibold">{notification.title}</p>
                <p className="text-sm text-muted-foreground">{notification.body}</p>
                <time
                  className="mt-1 block text-xs text-muted-foreground"
                  dateTime={notification.created_at}
                >
                  {new Date(notification.created_at).toLocaleString()}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Notifications
