import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";

type Errors = { name?: string; email?: string; password?: string; confirm?: string };

type FieldProps = {
  label: string;
  name: string;
  type?: string;
  value: string;
  error?: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
};

function Field({ label, name, type = "text", value, error, onChange }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-medium">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        className="rounded-lg border border-gray-300 px-3 py-2"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate(): Errors {
    const e: Errors = {};
    if (!form.name.trim()) e.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address.";
    if (form.password.length < 8) e.password = "Password must be at least 8 characters.";
    if (form.confirm !== form.password) e.confirm = "Passwords do not match.";
    return e;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length === 0) {
      // Later: send the form to the backend with axios here
      setDone(true);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full max-w-md flex-col gap-4 rounded-xl bg-white p-8 shadow"
      >
        <h1 className="text-2xl font-bold">Create your account</h1>
        <Field label="Full name" name="name" value={form.name} error={errors.name} onChange={handleChange} />
        <Field label="Email" name="email" type="email" value={form.email} error={errors.email} onChange={handleChange} />
        <Field label="Password" name="password" type="password" value={form.password} error={errors.password} onChange={handleChange} />
        <Field label="Confirm password" name="confirm" type="password" value={form.confirm} error={errors.confirm} onChange={handleChange} />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700"
        >
          Create account
        </button>
        {done && (
          <p className="rounded-lg bg-green-50 p-3 text-green-800">
            Account created. You can log in now.
          </p>
        )}
        <p className="text-sm text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 underline">Log in</Link>
        </p>
      </form>
    </main>
  );
}
