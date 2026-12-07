import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { resendVerification, verifyCode } from '../api/auth'
import { getErrorMessage } from '../api/client'
import AuthLayout from '../components/AuthLayout'
import Field from '../components/Field'

type LocationState = { email?: string; devCode?: string | null; justSent?: boolean } | null

const RESEND_SECONDS = 60

const submitButton =
  'rounded-lg bg-brand px-4 py-4 text-center text-lg font-semibold text-white hover:bg-brand-dark disabled:opacity-60'
const linkButton =
  'rounded-lg border border-line bg-white px-3 py-2 font-medium text-ink hover:bg-gray-50 disabled:opacity-60'

export default function VerifyEmail() {
  const location = useLocation()
  const [params] = useSearchParams()
  const state = location.state as LocationState
  const knownEmail = (state?.email ?? params.get('email') ?? '').trim()

  const [email, setEmail] = useState(knownEmail)
  const [code, setCode] = useState('')
  const [devCode, setDevCode] = useState<string | null>(state?.devCode ?? null)
  const [cooldown, setCooldown] = useState(state?.justSent ? RESEND_SECONDS : 0)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [verified, setVerified] = useState(false)

  // Count down the seconds until a new code can be requested.
  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  function handleCodeChange(e: ChangeEvent<HTMLInputElement>) {
    setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setNotice('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter the email address you registered with.')
      return
    }
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit code from your email.')
      return
    }

    setSubmitting(true)
    try {
      await verifyCode(email.trim(), code)
      setVerified(true)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResend() {
    setError('')
    setNotice('')
    try {
      const result = await resendVerification(email.trim())
      setDevCode(result.verification_code)
      setCode('')
      setNotice('If your account is waiting for verification, a new code was sent.')
      setCooldown(RESEND_SECONDS)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  if (verified) {
    return (
      <AuthLayout title="Email verified" subtitle="Your account is ready. You can log in now.">
        <Link to="/login" className={`block ${submitButton}`}>
          Log in
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Check your email"
      subtitle={
        knownEmail
          ? `We sent a 6-digit code to ${knownEmail}. It expires in 10 minutes.`
          : 'Enter your email and the 6-digit code we sent you.'
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {!knownEmail && (
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        )}
        <Field
          label="Verification code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="123456"
          maxLength={6}
          value={code}
          onChange={handleCodeChange}
        />

        {devCode && (
          <div className="rounded-lg bg-chip p-4 text-brand-dark">
            <p className="font-medium">Development mode</p>
            <p className="mt-1 text-sm">
              Email sending is not set up, so your code is shown here:{' '}
              <span className="font-bold tracking-widest">{devCode}</span>
            </p>
          </div>
        )}
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-lg bg-chip p-3 text-brand-dark">
            {notice}
          </p>
        )}

        <button type="submit" disabled={submitting} className={submitButton}>
          {submitting ? 'Verifying...' : 'Verify email'}
        </button>
        <div className="flex flex-wrap items-center gap-3 text-muted">
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0 || !email.trim()}
            className={linkButton}
          >
            {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
          </button>
          <Link to="/login" className={linkButton}>
            Back to log in
          </Link>
        </div>
      </form>
    </AuthLayout>
  )
}
