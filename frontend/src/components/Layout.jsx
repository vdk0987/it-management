import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'

const links = [
  { to: '/', label: 'Dashboard', end: true, icon: 'dashboard' },
  { to: '/employees', label: 'Employees', icon: 'employees' },
  { to: '/assets', label: 'Assets', icon: 'assets' },
  { to: '/subscriptions', label: 'Subscriptions', icon: 'subscriptions' },
]

function NavIcon({ name }) {
  const paths = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    employees: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.2a3 3 0 0 1 0 5.6M18 14c1.9.9 3 2.9 3 5" />
      </>
    ),
    assets: (
      <>
        <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
        <path d="m3.5 7.7 8.5 4.4 8.5-4.4M12 12v8.5" />
      </>
    ),
    subscriptions: (
      <>
        <rect x="3" y="5" width="18" height="15" rx="2" />
        <path d="M7 3v4m10-4v4M3 10h18" />
      </>
    ),
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

export default function Layout() {
  const { pathname } = useLocation()
  const [theme, setTheme] = useState(
    () => window.localStorage.getItem('payassured-theme') === 'dark'
      ? 'dark'
      : 'light',
  )
  const currentPage = links.find(({ to, end }) =>
    end ? pathname === to : pathname.startsWith(to),
  )

  useEffect(() => {
    window.localStorage.setItem('payassured-theme', theme)
  }, [theme])

  return (
    <div className="app-backdrop" data-theme={theme}>
      <div className="app-shell">
        <aside className="app-sidebar">
          <Link className="app-brand" to="/">
            <span className="brand-mark">PA</span>
            <span>
              <strong>PayAssured</strong>
              <small>IT MANAGEMENT</small>
            </span>
          </Link>
          <p className="sidebar-caption">WORKSPACE</p>
          <nav className="sidebar-nav" aria-label="Main navigation">
            {links.map(({ to, label, end, icon }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `sidebar-link${isActive ? ' active' : ''}`
                }
              >
                <NavIcon name={icon} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="sidebar-footer">
            <span className="sidebar-footer-mark">IT</span>
            <span>
              <strong>Asset operations</strong>
              <small>People · devices · services</small>
            </span>
          </div>
        </aside>
        <div className="app-main">
          <header className="app-topbar">
            <div>
              <span className="topbar-eyebrow">PAYASSURED / WORKSPACE</span>
              <p className="topbar-title">{currentPage?.label || 'Workspace'}</p>
            </div>
            <div className="topbar-actions">
              <span className="topbar-tag">
                <span className="topbar-dot" />
                IT asset management
              </span>
              <button
                type="button"
                className="theme-toggle"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                aria-pressed={theme === 'dark'}
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              >
                <span aria-hidden="true">{theme === 'dark' ? '☼' : '☾'}</span>
                <span className="theme-toggle-label">
                  {theme === 'dark' ? 'Light' : 'Dark'}
                </span>
              </button>
            </div>
          </header>
          <main className="app-content">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
