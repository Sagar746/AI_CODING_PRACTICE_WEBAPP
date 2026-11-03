import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";

type Errors = { email?: string; password?: string };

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

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate(): Errors {
    const e: Errors = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email address.";
    if (!form.password) e.password = "Enter your password.";
    return e;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length === 0) {
      // Later: send the form to the backend with axios, then save the token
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
        <h1 className="text-2xl font-bold">Log in</h1>
        <Field label="Email" name="email" type="email" value={form.email} error={errors.email} onChange={handleChange} />
        <Field label="Password" name="password" type="password" value={form.password} error={errors.password} onChange={handleChange} />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700"
        >
          Log in
        </button>
        {done && (
          <p className="rounded-lg bg-green-50 p-3 text-green-800">
            Login form is valid. Backend connection comes next.
          </p>
        )}
        <p className="text-sm text-gray-600">
          New here?{" "}
          <Link to="/register" className="text-blue-600 underline">Create an account</Link>
        </p>
      </form>
    </main>
  );
}
