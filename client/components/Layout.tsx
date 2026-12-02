import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import Nav from './Nav'
import { supabase } from '../../supabase'

function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup'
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
    <div className="min-h-screen bg-[linear-gradient(135deg,#e9d5ff_0%,#c4b5fd_50%,#a78bfa_100%)] text-slate-900">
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
