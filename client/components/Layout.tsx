import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import Nav from './Nav'
import { supabase } from '../../supabase'

function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup'
  const isHomePage = location.pathname === '/'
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
          <div
      className={`min-h-screen bg-fixed text-slate-900 ${
        isHomePage
          ? 'bg-[radial-gradient(ellipse_at_50%_60%,#c084fc_0%,#9333ea_30%,#6b21a8_60%,#3b0764_100%)]'
          : 'bg-[linear-gradient(135deg,#e9d5ff_0%,#c4b5fd_50%,#a78bfa_100%)]'
      }`}
    >
      {!isAuthPage && (
        <header>
          {logoutError && <p role="alert">{logoutError}</p>}
          <Nav isLoggedIn={isLoggedIn} onLogout={handleLogout} />
        </header>
      )}
      <main>
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
