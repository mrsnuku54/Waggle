import { Link } from 'react-router'
import NotificationNavLink from './NotificationNavLink'

interface Props {
	isLoggedIn: boolean
	onLogout: () => void
}

function Nav({ isLoggedIn, onLogout }: Props) {
	return (
		<nav aria-label="Main" className="nav">
			<Link to="/">Waggle</Link>

			{isLoggedIn ? (
				<>
					<Link to="/browse">Browse</Link>
					<Link to="/matches">Matches</Link>
					<NotificationNavLink />
					<Link to="/settings">Settings</Link>
					<button type="button" onClick={onLogout}>
						Log out
					</button>
				</>
			) : (
				<>
					<Link to="/login">Log in</Link>
					<Link to="/signup">Sign up</Link>
				</>
			)}
		</nav>
	)
}

export default Nav
