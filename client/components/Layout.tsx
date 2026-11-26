import { Outlet, useNavigate } from 'react-router'
import Nav from './Nav'
import { sampleOwner } from '../data/sampleData'

function Layout() {
	const navigate = useNavigate()

	// TODO: swap for useUser() (Travis)
	const owner = sampleOwner

	function handleLogout() {
		// TODO (Travis): await supabase.auth.signOut()
		navigate('/login')
	}

	return (
		<>
			<header>
				<Nav isLoggedIn={!!owner} onLogout={handleLogout} />
			</header>
			<main>
				<Outlet />
			</main>
		</>
	)
}

export default Layout
