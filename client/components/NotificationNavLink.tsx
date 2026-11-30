import { Link } from 'react-router'
import { useOwner } from '../hooks/useOwner'
import { useNotifications } from '../hooks/useNotifications'

function NotificationNavLink() {
  const owner = useOwner()
  const notifications = useNotifications(owner.data?.id)
  const unreadCount = notifications.data?.filter((item) => item.read_at === null).length ?? 0

  return (
    <>
      <Link to="/notifications" aria-label={`Notifications, ${unreadCount} unread`}>
        Notifications{unreadCount > 0 ? ` (${unreadCount})` : ''}
      </Link>
      {notifications.isError ? (
        <span role="alert" title={notifications.error.message}>
          Could not load notification count.
        </span>
      ) : null}
    </>
  )
}

export default NotificationNavLink
