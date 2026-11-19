import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import Navbar from '../components/Navbar'

export default function LearnerLayout() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <p className="p-10 text-muted">Loading...</p>
  // Logged-out visitors go to the login page.
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />

  return (
    <div className="min-h-screen bg-page">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  )
}
