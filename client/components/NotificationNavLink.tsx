import { NavLink } from 'react-router'
import { useNotifications } from '../hooks/useNotifications'
import { useOwner } from '../hooks/useOwner'

const itemStyles =
  'rounded-full px-4 py-2 text-base font-bold tracking-wide text-slate-900 transition-all duration-150 ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2'

function NotificationNavLink() {
  const owner = useOwner()
  const notifications = useNotifications(owner.data?.id)
  const unreadCount =
    notifications.data?.filter((item) => item.read_at === null).length ?? 0

  return (
    <>
      <NavLink
        to="/notifications"
        aria-label={`Notifications, ${unreadCount} unread`}
        className={({ isActive }) =>
          `${itemStyles} ${
            isActive
              ? 'bg-amber-300 text-slate-950 shadow-sm'
              : 'text-slate-900 hover:bg-amber-200/70'
          }`
        }
      >
        Notifications{unreadCount > 0 ? ` (${unreadCount})` : ''}
      </NavLink>
      {notifications.isError ? (
        <span
          role="alert"
          title={notifications.error.message}
          className="sr-only"
        >
          Could not load notification count.
        </span>
      ) : null}
    </>
  )
}

export default NotificationNavLink
