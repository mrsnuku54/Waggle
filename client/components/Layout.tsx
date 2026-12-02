import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import Nav from './Nav'
import { supabase } from '../../supabase'
import waggleBackground from '../assets/DesignerGood.png'
import waggleTeam from '../assets/waggle-fam.png'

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
      className={`min-h-screen text-slate-900 ${isAuthPage ? '' : 'bg-cover bg-center bg-fixed'}`}
      style={
        isAuthPage
          ? undefined
          : { backgroundImage: `url(${isHomePage ? waggleTeam : waggleBackground})` }
      }
    >
      {!isAuthPage && (
        <header>
          {logoutError && <p role="alert">{logoutError}</p>}
          <Nav isLoggedIn={isLoggedIn} onLogout={handleLogout} />
        </header>
      )}
      <main
        className={
          isAuthPage || isHomePage ? undefined : 'min-h-[calc(100vh-5rem)] bg-white/80'
        }
      >
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
