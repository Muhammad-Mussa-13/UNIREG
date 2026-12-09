import { NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppState.jsx'

const NAV = {
  student: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/schedule', label: 'Schedule' },
    { to: '/my-schedule', label: 'My Schedule' },
  ],
  instructor: [{ to: '/my-sections', label: 'My Sections' }],
  registrar: [
    { to: '/sections', label: 'Sections' },
    { to: '/courses', label: 'Courses' },
    { to: '/terms', label: 'Terms' },
    { to: '/holds', label: 'Holds' },
  ],
}

const ROLE_LABEL = {
  student: 'Student',
  instructor: 'Instructor',
  registrar: 'Registrar',
}

function linkClass(isActive, mobile) {
  if (mobile) {
    return `flex flex-1 flex-col items-center gap-0.5 px-1 py-2 text-[11px] font-semibold ${
      isActive ? 'text-brand' : 'text-slate-500'
    }`
  }
  return `block rounded-lg px-3 py-2 text-sm font-semibold ${
    isActive ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
  }`
}

export default function Layout({ children }) {
  const { session, signOut, resetDemo } = useApp()
  const navigate = useNavigate()
  const items = NAV[session.role]

  function handleSignOut() {
    signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen md:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-ink text-white md:flex">
        <div className="border-b border-white/10 px-5 py-5">
          <p className="font-serif text-2xl">UniReg</p>
          <p className="text-xs text-slate-400">University course registration</p>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main">
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => linkClass(isActive, false)}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <p className="px-5 pb-5 text-xs leading-relaxed text-slate-400">
          Demo data lives in this browser tab only. Refreshing the page resets it.
        </p>
      </aside>

      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <p className="font-serif text-lg text-ink md:hidden">UniReg</p>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{session.name}</p>
          <p className="truncate text-xs text-slate-500">
            {ROLE_LABEL[session.role]} · {session.email}
          </p>
        </div>
        <button type="button" onClick={resetDemo} className="text-sm font-semibold text-slate-600 hover:text-ink">
          Reset demo data
        </button>
        <button type="button" onClick={handleSignOut} className="text-sm font-semibold text-brand hover:text-brand-dark">
          Sign out
        </button>
      </header>

      <main className="px-4 py-5 pb-24 md:px-8 md:pb-10">{children}</main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex border-t border-slate-200 bg-white md:hidden"
        aria-label="Main"
      >
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => linkClass(isActive, true)}>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
