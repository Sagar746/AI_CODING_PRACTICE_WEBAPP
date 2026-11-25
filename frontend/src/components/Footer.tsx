
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-6 sm:flex-row">
        <div>
          <h2 className="text-lg font-bold text-green-700">
            PyPath
          </h2>
          <p className="text-sm text-gray-500">
            Learn Python, one step at a time.
          </p>
        </div>

        <nav className="flex flex-wrap justify-center gap-5 text-sm text-gray-600">
          <Link to="/" className="hover:text-green-700">
            Home
          </Link>
          <Link to="/login" className="hover:text-green-700">
            Login
          </Link>
          <Link to="/register" className="hover:text-green-700">
            Register
          </Link>
        </nav>

        <p className="text-xs text-gray-500">
          © 2026 PyPath. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
