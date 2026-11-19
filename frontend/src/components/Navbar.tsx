import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

const links = [
  { to: '/dashboard', label: 'My path' },
  { to: '/practice', label: 'Practice' },
  { to: '/account', label: 'Account' },
]

export default function Navbar() {
  const { signOut } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    signOut()
    navigate('/login')
  }

  return (
    <header className="bg-dark">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
        <Link to="/dashboard" className="flex items-center gap-3 text-2xl font-bold text-white">
          <span
            aria-hidden="true"
            className="grid h-10 w-10 place-items-center rounded-lg bg-brand text-sm"
          >
            &gt;_
          </span>
          <span>
            Py <span className="text-brand-light">Path</span>
          </span>
        </Link>
        <nav className="flex flex-wrap items-center gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-lg px-4 py-2 ${
                  isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg px-4 py-2 text-slate-300 hover:text-white"
          >
            Log out
          </button>
        </nav>
      </div>
    </header>
  )
}
