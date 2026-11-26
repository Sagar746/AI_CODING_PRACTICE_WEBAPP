import StringsPage from './features/strings/StringsPage'
import ListsPage from './features/lists/ListsPage'
import TuplesPage from './features/tuples/TuplesPage'
import PyPathHome from './pages/PyPathHome'
import { Route, Routes } from 'react-router-dom'
import DatabaseStatus from './components/DatabaseStatus'
import LearnerLayout from './layouts/LearnerLayout'
import Dashboard from './pages/Dashboard'
import PracticePage from './pages/PracticePage'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyEmail from './pages/VerifyEmail'
import Account from './pages/Account'

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<PyPathHome />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route element={<LearnerLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/account" element={<Account />} />
          <Route path="/learn/strings" element={<StringsPage />} />
          <Route path="/learn/lists" element={<ListsPage />} />
          <Route path="/learn/tuples" element={<TuplesPage />} />
          <Route path="*" element={<p className="text-muted">This page is coming soon.</p>} />
        </Route>
      </Routes>
      <DatabaseStatus />
    </>
  )
}

export default App
