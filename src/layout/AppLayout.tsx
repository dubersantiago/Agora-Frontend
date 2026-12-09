import { NavLink, Outlet } from 'react-router'
import { LogoMark, LogoutIcon } from '../components/icons'
import { roleLabel, canAccess } from '../features/auth/roles'
import { useAuth } from '../features/auth/useAuth'
import { NAV_ITEMS } from './navigation'

export function AppLayout() {
  const { user, signOut } = useAuth()
  const roles = user?.roles ?? []
  const items = NAV_ITEMS.filter((item) => canAccess(roles, item.roles))

  return (
    <div className="flex min-h-screen flex-col bg-surface lg:flex-row">
      <aside className="flex flex-col gap-1 border-b border-line bg-white px-3 py-5 lg:min-h-screen lg:w-[232px] lg:shrink-0 lg:border-r lg:border-b-0">
        <div className="flex items-center gap-2.5 px-2 pb-5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-brand text-white">
            <LogoMark />
          </div>
          <span className="text-lg font-bold">Agora</span>
        </div>

        <nav aria-label="Principal" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {items.map(({ path, label, icon: ItemIcon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-[15px] no-underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand ${
                  isActive
                    ? 'bg-brand-tint font-semibold text-brand-dark'
                    : 'font-medium text-stone-700 hover:bg-surface'
                }`
              }
            >
              <ItemIcon />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 flex flex-col gap-1 border-t border-line px-2 pt-4 lg:mt-auto">
          <span className="truncate text-sm font-semibold" title={user?.email}>
            {user?.email}
          </span>
          <span className="text-[13px] text-muted">{roleLabel(roles)}</span>
          <button
            type="button"
            onClick={signOut}
            className="mt-2 flex h-9 w-fit cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent p-0 text-sm text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <LogoutIcon size={18} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-6">
        <Outlet />
      </main>
    </div>
  )
}
