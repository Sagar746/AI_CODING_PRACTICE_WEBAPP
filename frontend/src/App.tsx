import BasicsPage from './features/basics/BasicsPage'
import ConditionsPage from './features/conditions/ConditionsPage'
import LoopsPage from './features/loops/LoopsPage'
import FunctionsPage from './features/functions/FunctionsPage'
import StringsPage from './features/strings/StringsPage'
import ListsPage from './features/lists/ListsPage'
import TuplesPage from './features/tuples/TuplesPage'
import SetsPage from './features/sets/SetsPage'

import PyPathHome from './pages/PyPathHome'
import Dashboard from './pages/Dashboard'
import PracticePage from './pages/PracticePage'
import Account from './pages/Account'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyEmail from './pages/VerifyEmail'

import { Route, Routes } from 'react-router-dom'
import DatabaseStatus from './components/DatabaseStatus'
import Footer from './components/Footer'
import LearnerLayout from './layouts/LearnerLayout'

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

          <Route path="/learn/basics" element={<BasicsPage />} />
          <Route path="/learn/conditions" element={<ConditionsPage />} />
          <Route path="/learn/loops" element={<LoopsPage />} />
          <Route path="/learn/functions" element={<FunctionsPage />} />
          <Route path="/learn/strings" element={<StringsPage />} />
          <Route path="/learn/lists" element={<ListsPage />} />
          <Route path="/learn/tuples" element={<TuplesPage />} />
          <Route path="/learn/sets" element={<SetsPage />} />

          <Route
            path="*"
            element={<p className="text-muted">This page is coming soon.</p>}
          />
        </Route>
      </Routes>

      <Footer />
      <DatabaseStatus />
    </>
  )
}

export default App