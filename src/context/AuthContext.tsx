import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setToken, setUnauthorizedHandler } from '@/lib/api/client'
import { authApi } from '@/lib/api/endpoints'
import { UserRole, type AuthResponse } from '@/lib/api/types'

const USER_KEY = 'helpdesk.user'

interface AuthContextValue {
  user: AuthResponse | null
  isAuthenticated: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthResponse | null>(() => {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AuthResponse) : null
  })

  function persist(response: AuthResponse) {
    setToken(response.token)
    localStorage.setItem(USER_KEY, JSON.stringify(response))
    setUser(response)
  }

  function logout() {
    setToken(null)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  // Log the user out automatically if the API rejects a token as invalid/expired.
  useEffect(() => {
    setUnauthorizedHandler(() => logout())
    return () => setUnauthorizedHandler(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isAdmin: user?.role === UserRole.Admin,
      login: async (email, password) => persist(await authApi.login({ email, password })),
      register: async (name, email, password) =>
        persist(await authApi.register({ name, email, password })),
      logout,
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
