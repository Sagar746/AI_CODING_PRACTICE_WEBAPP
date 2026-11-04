import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

type Status = 'checking' | 'connected' | 'offline'

const labels: Record<Status, string> = {
  checking: 'Checking database connection...',
  connected: 'SQLite database connected',
  offline: 'Backend database unavailable',
}

const dotColors: Record<Status, string> = {
  checking: 'text-gray-400',
  connected: 'text-green-500',
  offline: 'text-red-500',
}

export default function DatabaseStatus() {
  const [status, setStatus] = useState<Status>('checking')

  useEffect(() => {
    let isMounted = true

    fetch(`${API_URL}/health`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Health check failed with status ${response.status}`)
        }
        return response.json()
      })
      .then((health: { database?: string }) => {
        if (isMounted) {
          setStatus(health.database === 'connected' ? 'connected' : 'offline')
        }
      })
      .catch(() => {
        if (isMounted) {
          setStatus('offline')
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <p
      role="status"
      className="fixed bottom-3 right-3 rounded-lg bg-white px-3 py-2 text-sm text-gray-600 shadow"
    >
      <span aria-hidden="true" className={dotColors[status]}>●</span> {labels[status]}
    </p>
  )
}
