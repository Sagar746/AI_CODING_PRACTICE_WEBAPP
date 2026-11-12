import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'

export default function LearnerLayout() {
  return (
    <div className="min-h-screen bg-page">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  )
}
