import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { verifyEmail } from '../api/auth'
import { getErrorMessage } from '../api/client'
import AuthLayout from '../components/AuthLayout'

type Status = 'loading' | 'success' | 'error'

const titles: Record<Status, string> = {
  loading: 'Verifying your email',
  success: 'Email verified',
  error: 'Verification failed',
}

export default function VerifyEmail() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const [status, setStatus] = useState<Status>(token ? 'loading' : 'error')
  const [message, setMessage] = useState(token ? 'Please wait...' : 'This link has no token.')
  const started = useRef(false)

  useEffect(() => {
    // The token can only be used once, so make sure we only call the API once.
    if (!token || started.current) return
    started.current = true
    verifyEmail(token)
      .then((result) => {
        setStatus('success')
        setMessage(result.message)
      })
      .catch((error) => {
        setStatus('error')
        setMessage(getErrorMessage(error))
      })
  }, [token])

  return (
    <AuthLayout title={titles[status]} subtitle={message}>
      {status !== 'loading' && (
        <Link
          to="/login"
          className="block rounded-lg bg-brand px-4 py-4 text-center text-lg font-semibold text-white hover:bg-brand-dark"
        >
          {status === 'success' ? 'Log in' : 'Back to log in'}
        </Link>
      )}
    </AuthLayout>
  )
}
