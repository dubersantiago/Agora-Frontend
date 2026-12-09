import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ApiError } from '../../lib/api'
import { getCurrentUser, login, type CurrentUser } from './api'
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context'
import { clearSession, loadSession, saveSession } from './session'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => loadSession()?.accessToken ?? null)
  const [user, setUser] = useState<CurrentUser | null>(null)
  // Con token guardado hay que validarlo contra /me antes de dar la sesión por buena.
  const [status, setStatus] = useState<AuthStatus>(() => (token ? 'loading' : 'unauthenticated'))

  const signOut = useCallback(() => {
    clearSession()
    setToken(null)
    setUser(null)
    setStatus('unauthenticated')
  }, [])

  useEffect(() => {
    if (!token || user) return
    const controller = new AbortController()

    getCurrentUser(token, controller.signal)
      .then((currentUser) => {
        setUser(currentUser)
        setStatus('authenticated')
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        // Solo una respuesta 401 invalida el token; un fallo de red no cierra la sesión.
        if (error instanceof ApiError && error.status === 401) signOut()
        else setStatus('unauthenticated')
      })

    return () => controller.abort()
  }, [token, user, signOut])

  const signIn = useCallback(async (email: string, password: string) => {
    const { accessToken, expiresAt } = await login({ email, password })
    saveSession({ accessToken, expiresAt })
    let currentUser: CurrentUser
    try {
      currentUser = await getCurrentUser(accessToken)
    } catch (error) {
      clearSession()
      throw error
    }
    setToken(accessToken)
    setUser(currentUser)
    setStatus('authenticated')
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, token, signIn, signOut }),
    [status, user, token, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
