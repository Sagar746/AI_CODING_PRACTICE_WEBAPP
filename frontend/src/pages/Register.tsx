import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import Field from '../components/Field'

type Errors = { name?: string; email?: string; password?: string; confirm?: string }

const submitButton =
  'rounded-lg bg-brand px-4 py-4 text-lg font-semibold text-white hover:bg-brand-dark'
const linkButton =
  'rounded-lg border border-line bg-white px-3 py-2 font-medium text-ink hover:bg-gray-50'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState<Errors>({})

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

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length === 0) {
      // TODO: send the form to the backend with axios to create the account.
      navigate('/login')
    }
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
        <button type="submit" className={submitButton}>
          Register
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
