type Props = { value: number; label: string }

export default function ProgressBar({ value, label }: Props) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <div
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className="h-2 w-full rounded bg-line"
    >
      <div className="h-2 rounded bg-brand" style={{ width: `${v}%` }} />
    </div>
  )
}
