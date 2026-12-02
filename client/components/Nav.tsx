import { Link, NavLink } from 'react-router'
import NotificationNavLink from './NotificationNavLink'

interface Props {
  isLoggedIn: boolean
  onLogout: () => void
}

const itemStyles =
  'rounded-full px-4 py-2 text-base font-bold tracking-wide text-slate-900 transition-all duration-150 ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2'

function navLinkClass({ isActive }: { isActive: boolean }) {
  return `${itemStyles} ${
    isActive
      ? 'bg-amber-300 text-slate-950 shadow-sm'
      : 'text-slate-900 hover:bg-amber-200/70'
  }`
}

function Nav({ isLoggedIn, onLogout }: Props) {
  return (
    <header className="sticky top-0 z-40 px-4 pt-4">
      <div className="relative mx-auto w-fit max-w-[95vw]">
        {/* Ambient glow matching BrowseCard */}
        <div
          aria-hidden="true"
          className="pet-card-glow pointer-events-none absolute -inset-1.5 rounded-full bg-amber-300/25 blur-xl"
        />

        <nav
          aria-label="Main"
          className="relative flex flex-wrap items-center justify-center gap-2 rounded-full border-2 border-amber-300/80 bg-amber-50/95 px-5 py-2.5 shadow-2xl shadow-black/40 ring-1 ring-amber-200/60 backdrop-blur-md"
        >
          <Link
            to="/"
            className="mr-2 flex shrink-0 items-center rounded-full px-1 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
          >
            <img
              src="/images/waggle.png"
              alt="Waggle"
              className="h-14 w-auto shrink-0 object-contain sm:h-16"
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
                className={`${itemStyles} cursor-pointer hover:bg-amber-200/70`}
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
      </div>
    </header>
  )
}

export default Nav
