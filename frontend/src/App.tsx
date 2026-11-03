import { Navigate, Route, Routes } from 'react-router-dom'
import Register from './pages/Register'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/register" replace />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<p className="p-6">Login page coming soon.</p>} />
    </Routes>
  )
}

export default App
