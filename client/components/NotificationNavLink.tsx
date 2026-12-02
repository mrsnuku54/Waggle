import { NavLink } from 'react-router'
import { useOwner } from '../hooks/useOwner'
import { useNotifications } from '../hooks/useNotifications'

// Same look as the other nav links in Nav.tsx
const itemStyles =
  'rounded-full px-4 py-2 text-sm font-semibold transition-colors ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2'

function navLinkClass({ isActive }: { isActive: boolean }) {
  return `${itemStyles} ${
    isActive ? 'bg-violet-600 text-white' : 'text-slate-800 hover:bg-violet-100'
  }`
}

function NotificationNavLink() {
  const owner = useOwner()
  const notifications = useNotifications(owner.data?.id)
  const unreadCount = notifications.data?.filter((item) => item.read_at === null).length ?? 0

  return (
    <>
      <NavLink
        to="/notifications"
        aria-label={`Notifications, ${unreadCount} unread`}
        className={navLinkClass}
      >
        Notifications{unreadCount > 0 ? ` (${unreadCount})` : ''}
      </NavLink>
      {notifications.isError ? (
        <span role="alert" title={notifications.error.message}>
          Could not load notification count.
        </span>
      ) : null}
    </>
  )
}

export default NotificationNavLink
