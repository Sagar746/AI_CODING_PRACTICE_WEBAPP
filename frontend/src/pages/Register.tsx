import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { registerUser, type RegisterResponse } from '../api/auth'
import { getErrorMessage } from '../api/client'
import AuthLayout from '../components/AuthLayout'
import Field from '../components/Field'

type Errors = { name?: string; email?: string; password?: string; confirm?: string }

const submitButton =
  'rounded-lg bg-brand px-4 py-4 text-center text-lg font-semibold text-white hover:bg-brand-dark'
const linkButton =
  'rounded-lg border border-line bg-white px-3 py-2 font-medium text-ink hover:bg-gray-50'

function tokenFrom(url: string) {
  try {
    return new URL(url).searchParams.get('token')
  } catch {
    return null
  }
}

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<RegisterResponse | null>(null)

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function validate(): Errors {
    const found: Errors = {}
    if (!form.name.trim()) found.name = 'Enter your full name.'
    if (!/^[^\s@]+@gmail\.com$/i.test(form.email)) found.email = 'Enter a valid Gmail address.'
    if (form.password.length < 6) found.password = 'Password must be at least 6 characters.'
    if (form.confirm !== form.password) found.confirm = 'Passwords do not match.'
    return found
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    setFormError('')
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      const data = await registerUser({
        username: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        confirm_password: form.confirm,
      })
      setResult(data)
    } catch (error) {
      setFormError(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  if (result) {
    const token = result.verification_url ? tokenFrom(result.verification_url) : null
    return (
      <AuthLayout title="Check your email" subtitle={result.message}>
        <div className="flex flex-col gap-4">
          {token && (
            <div className="rounded-lg bg-chip p-4 text-brand-dark">
              <p className="font-medium">Development mode</p>
              <p className="mt-1 text-sm">
                Email sending is not set up, so use this button to verify your account.
              </p>
              <Link
                to={`/verify-email?token=${encodeURIComponent(token)}`}
                className={`mt-3 block ${submitButton}`}
              >
                Verify my account
              </Link>
            </div>
          )}
          <p className="flex flex-wrap items-center gap-2 text-muted">
            Already verified?
            <Link to="/login" className={linkButton}>
              Log in
            </Link>
          </p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Register with your Gmail address. Your dashboard tracks your own progress."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Field
          label="Full name"
          name="name"
          autoComplete="name"
          value={form.name}
          error={errors.name}
          onChange={handleChange}
        />
        <Field
          label="Gmail address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@gmail.com"
          value={form.email}
          error={errors.email}
          onChange={handleChange}
        />
        <Field
          label="Password (at least 6 characters)"
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          error={errors.password}
          onChange={handleChange}
        />
        <Field
          label="Confirm password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          error={errors.confirm}
          onChange={handleChange}
        />
        {formError && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
            {formError}
          </p>
        )}
        <button type="submit" disabled={submitting} className={`${submitButton} disabled:opacity-60`}>
          {submitting ? 'Creating account...' : 'Register'}
        </button>
        <p className="flex flex-wrap items-center gap-2 text-muted">
          Already have an account?
          <Link to="/login" className={linkButton}>
            Log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
