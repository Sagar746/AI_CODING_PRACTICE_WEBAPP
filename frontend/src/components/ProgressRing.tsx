type Props = { value: number; caption?: string; display?: string; size?: number }

export default function ProgressRing({ value, caption, display, size = 150 }: Props) {
  const stroke = 12
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const v = Math.max(0, Math.min(100, value))
  const text = display ?? `${v}%`

  return (
    <div
      role="img"
      aria-label={caption ? `${text} ${caption}` : text}
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-line)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-brand)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - v / 100)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold text-ink">{text}</span>
        {caption && <span className="px-3 text-xs text-muted">{caption}</span>}
      </div>
    </div>
  )
}
