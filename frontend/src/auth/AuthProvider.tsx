import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getMe, loginUser, type User } from '../api/auth'
import { TOKEN_KEY } from '../api/client'
import { AuthContext } from './context'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(() => !!localStorage.getItem(TOKEN_KEY))

  // When the page loads, use the saved token to find out who is logged in.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return
    getMe()
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false))
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await loginUser(email, password)
    localStorage.setItem(TOKEN_KEY, result.access_token)
    setUser(result.user)
  }, [])

  const signOut = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, signIn, signOut }),
    [user, loading, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
