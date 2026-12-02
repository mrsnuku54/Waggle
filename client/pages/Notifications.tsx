import { Link } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import waggleBg from '../assets/photoWithNoWaggle.png'
import {
  markAllNotificationsRead,
  markNotificationRead,
} from '../apis/notifications'
import { useOwner } from '../hooks/useOwner'
import { useNotifications } from '../hooks/useNotifications'
import { usePushNotifications } from '../hooks/usePushNotifications'
import LovePotionBackground from '../components/LovePotionBackground'

function Notifications() {
  const owner = useOwner()
  const ownerId = owner.data?.id
  const notifications = useNotifications(ownerId)
  const push = usePushNotifications(ownerId)
  const queryClient = useQueryClient()

  const markAllRead = useMutation({
    mutationFn: () => {
      if (ownerId === undefined)
        throw new Error('Sign in to update notifications.')
      return markAllNotificationsRead(ownerId)
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['notifications', ownerId] }),
  })

  const markOneRead = useMutation({
    mutationFn: (id: number) => {
      if (ownerId === undefined)
        throw new Error('Sign in to update notifications.')
      return markNotificationRead(id, ownerId)
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['notifications', ownerId] }),
  })

  const pageShell = (content: React.ReactNode) => (
    <section className="notifications relative flex min-h-[calc(100vh-6rem)] flex-col items-center justify-start gap-6 px-4 py-10">
      {/* Full-page background image */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: `url(${waggleBg})` }}
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
      />

      {/* Shaded overlay so cards & navbar pop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-slate-950/60 backdrop-blur-[1.5px]"
      />

      <LovePotionBackground layerClass="z-[1]" />

      <div className="relative z-20 flex w-full max-w-3xl flex-col gap-6">
        {content}
      </div>
    </section>
  )

  const statusCard = (content: React.ReactNode) => (
    <div className="relative mx-auto w-full max-w-md">
      <div
        aria-hidden="true"
        className="pet-card-glow pointer-events-none absolute -inset-1.5 rounded-3xl bg-amber-300/20 blur-xl"
      />
      <div className="relative flex flex-col items-center gap-4 rounded-3xl border-2 border-amber-300/75 bg-slate-950/65 p-6 text-center shadow-2xl shadow-black/60 ring-1 ring-violet-300/25 backdrop-blur-md">
        {content}
      </div>
    </div>
  )

  if (owner.isPending) {
    return pageShell(
      statusCard(
        <p role="status" className="text-sm font-medium text-violet-100/85">
          Loading your profile...
        </p>,
      ),
    )
  }

  if (owner.isError) {
    return pageShell(
      statusCard(
        <p
          role="alert"
          className="rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-3 text-sm font-medium text-rose-200"
        >
          Could not load your profile: {owner.error.message}
        </p>,
      ),
    )
  }

  if (!owner.data) {
    return pageShell(
      statusCard(
        <>
          <h1 className="text-2xl font-extrabold uppercase tracking-wide text-amber-300">
            Notifications
          </h1>
          <p className="text-sm font-medium text-violet-100/80">
            Log in to view your notifications.
          </p>
          <Link
            to="/login"
            className="rounded-2xl border-2 border-amber-300 bg-amber-300 px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow-md transition hover:bg-amber-400"
          >
            Log in
          </Link>
        </>,
      ),
    )
  }

  if (notifications.isPending) {
    return pageShell(
      statusCard(
        <p role="status" className="text-sm font-medium text-violet-100/85">
          Loading notifications...
        </p>,
      ),
    )
  }

  if (notifications.isError) {
    return pageShell(
      statusCard(
        <p
          role="alert"
          className="rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-3 text-sm font-medium text-rose-200"
        >
          Could not load notifications: {notifications.error.message}
        </p>,
      ),
    )
  }

  const unreadCount = notifications.data.filter(
    (item) => item.read_at === null,
  ).length

  return pageShell(
    <>
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold uppercase tracking-wide text-amber-300 drop-shadow sm:text-4xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm font-medium text-violet-100/80">
            {unreadCount > 0
              ? `You have ${unreadCount} unread alert${unreadCount === 1 ? '' : 's'}`
              : 'All caught up on your playdate alerts'}
          </p>
        </div>

        {unreadCount > 0 ? (
          <button
            type="button"
            disabled={markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
            className="cursor-pointer rounded-2xl border-2 border-amber-300 bg-amber-300 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-slate-950 shadow-lg shadow-black/40 transition-all duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {markAllRead.isPending ? 'Updating...' : 'Mark all as read'}
          </button>
        ) : null}
      </div>

      {/* Browser push settings card */}
      <section
        aria-labelledby="push-settings-heading"
        className="relative rounded-3xl border-2 border-amber-300/55 bg-slate-950/65 p-5 shadow-2xl shadow-black/50 ring-1 ring-violet-300/25 backdrop-blur-md sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="space-y-1">
            <h2
              id="push-settings-heading"
              className="text-xs font-bold uppercase tracking-wider text-violet-200/90"
            >
              Browser notifications
            </h2>
            {!push.isSupported ? (
              <p className="text-sm text-violet-100/70">
                Push notifications are not supported by this browser.
              </p>
            ) : (
              <p className="text-sm leading-relaxed text-violet-100/75">
                Get alerts for messages and matches when supported by your
                browser and platform, including when Waggle is not open.
              </p>
            )}
          </div>

          {push.isSupported ? (
            <button
              type="button"
              disabled={push.isBusy}
              onClick={() =>
                void (push.isSubscribed ? push.unsubscribe() : push.subscribe())
              }
              className={`shrink-0 cursor-pointer rounded-2xl border-2 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider shadow-md transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/40 disabled:cursor-not-allowed disabled:opacity-60 ${
                push.isSubscribed
                  ? 'border-violet-300/40 bg-slate-900/90 text-violet-100 hover:border-rose-400/60 hover:text-rose-200'
                  : 'border-amber-300/75 bg-slate-900/90 text-amber-300 hover:border-amber-300 hover:bg-amber-300 hover:text-slate-950'
              }`}
            >
              {push.isBusy
                ? 'Saving...'
                : push.isSubscribed
                  ? 'Disable browser notifications'
                  : 'Enable browser notifications'}
            </button>
          ) : null}
        </div>

        {push.error ? (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-rose-400/50 bg-rose-950/85 px-3.5 py-2 text-xs font-semibold text-rose-200"
          >
            {push.error}
          </p>
        ) : null}
      </section>

      {/* Mutation errors */}
      {markAllRead.isError ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-3 text-sm font-medium text-rose-200"
        >
          Could not mark notifications as read: {markAllRead.error.message}
        </p>
      ) : null}
      {markOneRead.isError ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-3 text-sm font-medium text-rose-200"
        >
          Could not update this notification: {markOneRead.error.message}
        </p>
      ) : null}

      {/* Notifications list */}
      {notifications.data.length === 0 ? (
        statusCard(
          <>
            <span aria-hidden="true" className="text-4xl">
              🔔
            </span>
            <p className="text-base font-semibold text-violet-100/90">
              No notifications yet.
            </p>
            <Link
              to="/browse"
              className="rounded-2xl border-2 border-amber-300 bg-amber-300 px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow-md transition hover:bg-amber-400"
            >
              Browse pets
            </Link>
          </>,
        )
      ) : (
        <ul className="space-y-3.5">
          {notifications.data.map((notification) => {
            const isUnread = notification.read_at === null

            return (
              <li
                key={notification.id}
                className={`group relative rounded-2xl backdrop-blur-md transition-all duration-150 ${
                  isUnread
                    ? 'border-2 border-amber-300/80 bg-slate-950/75 shadow-xl shadow-black/50 ring-1 ring-amber-300/20 hover:border-amber-300'
                    : 'border border-violet-300/25 bg-slate-950/55 shadow-lg shadow-black/40 hover:border-amber-300/50 hover:bg-slate-950/70'
                }`}
              >
                <Link
                  to={`/matches/${notification.match_id}`}
                  className="block p-4 sm:p-5"
                  onClick={() => {
                    if (isUnread) markOneRead.mutate(notification.id)
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {isUnread ? (
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.8)]"
                        />
                      ) : null}
                      <p
                        className={`text-base font-extrabold tracking-wide ${
                          isUnread ? 'text-amber-300' : 'text-violet-50'
                        }`}
                      >
                        {notification.title}
                      </p>
                    </div>

                    {isUnread ? (
                      <span className="shrink-0 rounded-full border border-amber-300/60 bg-amber-300/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        New
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-1.5 text-sm leading-relaxed text-violet-100/80">
                    {notification.body}
                  </p>

                  <time
                    className="mt-2.5 block text-xs font-semibold uppercase tracking-wider text-violet-200/65"
                    dateTime={notification.created_at}
                  >
                    {new Date(notification.created_at).toLocaleString()}
                  </time>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </>,
  )
}

export default Notifications
