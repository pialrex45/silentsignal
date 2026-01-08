import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/useAuth'
import { useSafeMode } from '../lib/useSafeMode'
import { SafeModeToggle } from './SafeModeToggle'
import { DemoModeButton } from './DemoModeButton'

function TopNavLink({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          'rounded-full px-3 py-1.5 text-sm font-medium transition',
          isActive
            ? 'bg-white/10 text-white'
            : 'text-white/70 hover:bg-white/5 hover:text-white',
        ].join(' ')
      }
    >
      {children}
    </NavLink>
  )
}

export function AppShell({ children }) {
  const navigate = useNavigate()
  const { user, loading, logout } = useAuth()
  const { text } = useSafeMode()

  async function onLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-full bg-slate-950 text-slate-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="absolute -bottom-24 right-0 h-[460px] w-[460px] rounded-full bg-fuchsia-500/15 blur-3xl" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5">
        <Link to="/" className="group inline-flex items-center gap-2">
          <div className="h-9 w-9 overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/15">
            {!loading && user?.avatar_url ? (
              <img src={user.avatar_url} alt="avatar" className="h-full w-full object-cover" />
            ) : null}
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-wide">{text.appName}</div>
            <div className="text-xs text-white/60">Wordless Communication</div>
          </div>
        </Link>

        <nav className="flex items-center gap-1 rounded-full bg-white/5 p-1 ring-1 ring-white/10">
          <TopNavLink to="/">Home</TopNavLink>
          {!loading && !user ? (
            <>
              <TopNavLink to="/login">Login</TopNavLink>
              <TopNavLink to="/signup">Signup</TopNavLink>
            </>
          ) : null}
          {!loading && user ? (
            <>
              <TopNavLink to="/dashboard">{text.dashboard}</TopNavLink>
              <TopNavLink to="/inbox">{text.signals}</TopNavLink>
              <TopNavLink to="/resources">{text.resources}</TopNavLink>
              {user.account_type === 'USER' && <TopNavLink to="/games">Games</TopNavLink>}
            </>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          {!loading && user && <SafeModeToggle />}
          {!loading && user && <DemoModeButton />}
          {loading ? (
            <div className="text-xs text-white/50">Checking session…</div>
          ) : user ? (
            <>
              <div className="hidden sm:block text-xs text-white/70">
                {user.display_name || user.email}
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/15 transition hover:bg-white/15"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
            >
              Get started
            </Link>
          )}
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-16">
        {children}
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-10 text-xs text-white/45">
        SilentSignal • Wordless Communication Platform
      </footer>
    </div>
  )
}
