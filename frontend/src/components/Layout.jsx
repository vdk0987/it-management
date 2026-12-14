import { Link, NavLink, Outlet } from 'react-router-dom'

const links = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/employees', label: 'Employees' },
  { to: '/assets', label: 'Assets' },
  { to: '/subscriptions', label: 'Subscriptions' },
]

export default function Layout() {
  return (
    <>
      <header className="bg-white border-bottom">
        <div className="container py-3 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-2">
          <Link className="navbar-brand fw-semibold text-dark" to="/">
            PayAssured IT
          </Link>
          <nav aria-label="Main navigation" className="nav flex-wrap">
            {links.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active fw-semibold' : 'text-secondary'}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="container py-4">
        <Outlet />
      </main>
    </>
  )
}
