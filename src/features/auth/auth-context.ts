import { createContext } from 'react'
import type { CurrentUser } from './api'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface AuthContextValue {
  status: AuthStatus
  user: CurrentUser | null
  token: string | null
  /** Lanza ApiError si las credenciales son inválidas. */
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
