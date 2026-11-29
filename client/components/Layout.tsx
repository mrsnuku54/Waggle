import { useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router'
import Nav from './Nav'
import { supabase } from '../../supabase'

function Layout() {
	const navigate = useNavigate()
	const [isLoggedIn, setIsLoggedIn] = useState(false)
	const [logoutError, setLogoutError] = useState('')

	useEffect(() => {
		const {
			data: { subscription },
		} = supabase.auth.onAuthStateChange((_event, session) => {
			setIsLoggedIn(!!session)
		})

		return () => subscription.unsubscribe()
	}, [])

	async function handleLogout() {
		setLogoutError('')
		const { error } = await supabase.auth.signOut()

		if (error) {
			setLogoutError(error.message)
			return
		}

		navigate('/login')
	}

	return (
		<>
			<header>
				{logoutError && <p role="alert">{logoutError}</p>}
				<Nav isLoggedIn={isLoggedIn} onLogout={handleLogout} />
			</header>
			<main>
				<Outlet />
			</main>
		</>
	)
}

export default Layout
