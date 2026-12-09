import type { ComponentType, ReactNode } from 'react'
import { BoxIcon, CartIcon, GridIcon, LockIcon } from '../components/icons'
import { ROLES } from '../features/auth/roles'
import { ProductsPage } from '../features/products/ProductsPage'

export interface NavItem {
  path: string
  label: string
  icon: ComponentType<{ size?: number }>
  /** Roles con acceso. Sin definir: cualquier usuario autenticado. */
  roles?: readonly string[]
  /** Texto de la pantalla provisional hasta que exista la real. */
  description: string
  /** Pantalla real; si falta se muestra la provisional. */
  element?: ReactNode
}

/**
 * Única fuente de verdad del menú y de las rutas protegidas. Para cambiar quién ve qué,
 * basta con editar `roles` aquí. La API es la que aplica los permisos de verdad: esto solo
 * evita mostrar opciones que el usuario no puede usar.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { path: '/venta', label: 'Venta', icon: CartIcon, description: 'Registro de ventas y cobro.' },
  {
    path: '/productos',
    label: 'Productos',
    icon: BoxIcon,
    description: 'Catálogo de productos.',
    element: <ProductsPage />,
  },
  {
    path: '/inventario',
    label: 'Inventario',
    icon: GridIcon,
    roles: [ROLES.Admin],
    description: 'Existencias y movimientos de inventario.',
  },
  {
    path: '/caja',
    label: 'Caja',
    icon: LockIcon,
    roles: [ROLES.Admin],
    description: 'Apertura y cierre de caja.',
  },
]
