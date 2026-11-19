import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Props = { title: string; subtitle: string; children: ReactNode }

export default function AuthLayout({ title, subtitle, children }: Props) {
  return (
    <div className="flex min-h-screen flex-col bg-page">
      <header className="bg-dark">
        <div className="mx-auto flex max-w-6xl items-center px-6 py-4">
          <Link to="/" className="flex items-center gap-3 text-2xl font-bold text-white">
            <span
              aria-hidden="true"
              className="grid h-10 w-10 place-items-center rounded-lg bg-brand text-sm"
            >
              &gt;_
            </span>
            <span>
              Py <span className="text-brand-light">Path</span>
            </span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        {/* Card width: max-w-md is narrower, max-w-lg is the default, max-w-xl is wider */}
        <section className="w-full max-w-lg rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">
            Python learning platform
          </p>
          <h1 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">{title}</h1>
          <p className="mt-2 text-base text-muted sm:text-lg">{subtitle}</p>
          <div className="mt-6 sm:mt-8">{children}</div>
        </section>
      </main>
    </div>
  )
}
