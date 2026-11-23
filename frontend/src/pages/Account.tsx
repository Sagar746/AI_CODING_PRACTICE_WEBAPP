import { isAxiosError } from 'axios'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { deleteAccount } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../auth/useAuth'

export default function Account() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  async function handleDelete() {
    setDeleting(true)
    setError('')
    try {
      await deleteAccount()
      signOut()
      navigate('/login')
    } catch (err) {
      const status = isAxiosError(err) ? err.response?.status : undefined
      setError(
        status === 404 || status === 405
          ? 'The server does not support deleting accounts yet. Ask the backend team to add DELETE /auth/me.'
          : getErrorMessage(err),
      )
      setDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-5xl font-bold text-ink">Account</h1>
        <p className="mt-3 text-xl text-muted">Manage your account.</p>
      </div>

      <section className="rounded-xl border border-line bg-white p-8">
        <h2 className="text-xl font-semibold text-ink">Profile</h2>
        <p className="mt-5 text-lg text-muted">
          {user?.username || 'Student'} · {user?.email}
        </p>
      </section>

      <section className="rounded-xl border border-red-700 bg-white p-8">
        <h2 className="text-xl font-semibold text-ink">Delete account</h2>
        <p className="mt-3 text-lg text-muted">
          Permanently remove your account, progress and activity. This cannot be undone.
        </p>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-red-800">
            {error}
          </p>
        )}

        {confirming ? (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="font-medium text-ink">Are you sure?</span>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800 disabled:opacity-60"
            >
              {deleting ? 'Deleting...' : 'Yes, delete my account'}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={deleting}
              className="rounded-lg border border-line bg-white px-5 py-3 font-medium text-ink hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="mt-5 rounded-lg border border-red-700 bg-white px-5 py-3 text-lg font-medium text-red-700 hover:bg-red-50"
          >
            Delete account
          </button>
        )}
      </section>
    </div>
  )
}
