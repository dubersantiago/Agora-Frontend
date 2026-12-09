import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { canAccess } from '../features/auth/roles'
import { useAuth } from '../features/auth/useAuth'

/** Redirige al inicio si el usuario no tiene el rol. La API valida los permisos de todas formas. */
export function RequireRole({ roles, children }: { roles?: readonly string[]; children: ReactNode }) {
  const { user } = useAuth()
  return canAccess(user?.roles ?? [], roles) ? children : <Navigate to="/" replace />
}
