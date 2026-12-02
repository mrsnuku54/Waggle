import { Link, NavLink } from 'react-router'
import NotificationNavLink from './NotificationNavLink'

interface Props {
  isLoggedIn: boolean
  onLogout: () => void
}

const itemStyles =
  'rounded-full px-4 py-2 text-sm font-semibold transition-all duration-150 ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2'

function navLinkClass({ isActive }: { isActive: boolean }) {
  return `${itemStyles} ${
    isActive
      ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/30'
      : 'text-slate-700 hover:bg-violet-100/90 hover:text-violet-950'
  }`
}

function Nav({ isLoggedIn, onLogout }: Props) {
  return (
    <header className="sticky top-0 z-40 px-3 pt-3">
      <nav
        aria-label="Main"
        className="mx-auto flex w-fit max-w-[95vw] flex-wrap items-center justify-center gap-1.5 rounded-full border border-violet-200/90 bg-white/95 px-3.5 py-2 shadow-xl shadow-black/25 ring-1 ring-violet-300/60 backdrop-blur-md"
      >
        <Link
          to="/"
          className="mr-1.5 flex items-center rounded-full px-1 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
        >
          <img
            src="/images/waggle.png"
            alt="Waggle"
            className="h-11 w-auto sm:h-12"
          />
        </Link>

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
              className={`${itemStyles} ml-1 cursor-pointer border border-violet-300 bg-violet-50/70 text-violet-700 hover:border-violet-600 hover:bg-violet-600 hover:text-white`}
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={navLinkClass}>
              Log in
            </NavLink>
            <NavLink
              to="/signup"
              className={`${itemStyles} bg-violet-600 text-white shadow-sm hover:bg-violet-700`}
            >
              Sign up
            </NavLink>
          </>
        )}
      </nav>
    </header>
  )
}

export default Nav
