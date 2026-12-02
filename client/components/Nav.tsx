import { NavLink } from 'react-router'
import NotificationNavLink from './NotificationNavLink'

interface Props {
  isLoggedIn: boolean
  onLogout: () => void
}

const itemStyles =
  'rounded-full px-4 py-2 text-base font-semibold transition-colors ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2'

function navLinkClass({ isActive }: { isActive: boolean }) {
  return `${itemStyles} ${
    isActive ? 'bg-violet-600 text-white' : 'text-slate-800 hover:bg-violet-100'
  }`
}

function Nav({ isLoggedIn, onLogout }: Props) {
  return (
    <nav
      aria-label="Main"
      className="mx-auto mt-4 flex w-fit max-w-[95vw] flex-wrap items-center justify-center gap-6 rounded-3xl border-2 border-violet-300 bg-white/85 px-8 py-3 shadow-lg backdrop-blur"
    >
      {isLoggedIn ? (
        <>
          <NavLink to="/browse" className={navLinkClass}>
            Browse
          </NavLink>
          <NavLink to="/matches" className={navLinkClass}>
            Matches
          </NavLink>
          <NotificationNavLink />
          <NavLink to="/settings" className={navLinkClass}>
            Settings
          </NavLink>
          <button
            type="button"
            onClick={onLogout}
            className={`${itemStyles} cursor-pointer border-2 border-violet-600 text-violet-700 hover:bg-violet-50`}
          >
            Log out
          </button>
        </>
      ) : (
        <>
          <NavLink to="/login" className={navLinkClass}>
            Log in
          </NavLink>
          <NavLink to="/signup" className={navLinkClass}>
            Sign up
          </NavLink>
        </>
      )}
    </nav>
  )
}

export default Nav
