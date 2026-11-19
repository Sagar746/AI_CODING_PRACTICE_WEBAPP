import { isAxiosError } from 'axios'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { resendVerification } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../auth/useAuth'
import AuthLayout from '../components/AuthLayout'
import Field from '../components/Field'

type Errors = { email?: string; password?: string }

const submitButton =
  'rounded-lg bg-brand px-4 py-4 text-lg font-semibold text-white hover:bg-brand-dark'
const linkButton =
  'rounded-lg border border-line bg-white px-3 py-2 font-medium text-ink hover:bg-gray-50'

export default function Login() {
  const { user, signIn } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [needsVerification, setNeedsVerification] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Already logged in, or just logged in: go to the dashboard.
  if (user) return <Navigate to={from} replace />

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function validate(): Errors {
    const found: Errors = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Enter a valid email address.'
    if (!form.password) found.password = 'Enter your password.'
    return found
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    setFormError('')
    setNotice('')
    setNeedsVerification(false)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      await signIn(form.email.trim(), form.password)
    } catch (error) {
      setFormError(getErrorMessage(error))
      setNeedsVerification(isAxiosError(error) && error.response?.status === 403)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResend() {
    try {
      const result = await resendVerification(form.email.trim())
      setNotice(result.message)
    } catch (error) {
      setFormError(getErrorMessage(error))
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Practice Python from the first print() to generators and classes."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          error={errors.email}
          onChange={handleChange}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          error={errors.password}
          onChange={handleChange}
        />
        {formError && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
            {formError}
          </p>
        )}
        {needsVerification && (
          <button type="button" onClick={handleResend} className={`self-start ${linkButton}`}>
            Resend verification email
          </button>
        )}
        {notice && (
          <p role="status" className="rounded-lg bg-chip p-3 text-brand-dark">
            {notice}
          </p>
        )}
        <button type="submit" disabled={submitting} className={`${submitButton} disabled:opacity-60`}>
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
        <p className="flex flex-wrap items-center gap-2 text-muted">
          New here?
          <Link to="/register" className={linkButton}>
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
