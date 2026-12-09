/** Nombres de rol tal como los emite la API en el claim `role` y en `GET /api/auth/me`. */
export const ROLES = {
  Admin: 'Admin',
} as const

const ROLE_LABELS: Record<string, string> = {
  [ROLES.Admin]: 'Administrador',
}

/** Texto para mostrar el rol principal del usuario. */
export function roleLabel(roles: readonly string[]): string {
  const known = roles.find((role) => role in ROLE_LABELS)
  return known ? ROLE_LABELS[known] : 'Sin rol asignado'
}

/** Sin `allowed` (o vacío) cualquier usuario autenticado tiene acceso. */
export function canAccess(userRoles: readonly string[], allowed?: readonly string[]): boolean {
  if (!allowed || allowed.length === 0) return true
  return allowed.some((role) => userRoles.includes(role))
}
