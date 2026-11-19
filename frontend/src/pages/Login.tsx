import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import Field from '../components/Field'

type Errors = { email?: string; password?: string }

const submitButton =
  'rounded-lg bg-brand px-4 py-4 text-lg font-semibold text-white hover:bg-brand-dark'
const linkButton =
  'rounded-lg border border-line bg-white px-3 py-2 font-medium text-ink hover:bg-gray-50'

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Errors>({})

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function validate(): Errors {
    const found: Errors = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Enter a valid email address.'
    if (!form.password) found.password = 'Enter your password.'
    return found
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length === 0) {
      // TODO: send the form to the backend with axios and save the login.
      // For now we go straight to the dashboard so the flow can be tested.
      navigate('/dashboard')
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
        <button type="submit" className={submitButton}>
          Log in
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
