import { useId, type ChangeEvent, type InputHTMLAttributes } from 'react'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
  label: string
  error?: string
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
}

export default function Field({ label, error, ...input }: Props) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`rounded-xl border bg-white px-4 py-3 text-base placeholder:text-muted focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-600 focus:ring-red-600/30'
            : 'border-line focus:border-brand focus:ring-brand/30'
        }`}
        {...input}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
