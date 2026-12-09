import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider } from './features/auth/AuthProvider'
import { LoginPage } from './features/auth/LoginPage'
import { useAuth } from './features/auth/useAuth'
import { AppLayout } from './layout/AppLayout'
import { NAV_ITEMS } from './layout/navigation'
import { PlaceholderPage } from './layout/PlaceholderPage'
import { RequireRole } from './layout/RequireRole'

function Root() {
  const { status } = useAuth()

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted" role="status">
        Cargando…
      </div>
    )
  }

  // Sin sesión se muestra el login en cualquier URL; al entrar se conserva la ruta pedida.
  if (status === 'unauthenticated') return <LoginPage />

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/venta" replace />} />
        {NAV_ITEMS.map(({ path, label, description, roles, element }) => (
          <Route
            key={path}
            path={path}
            element={
              <RequireRole roles={roles}>
                {element ?? <PlaceholderPage title={label} description={description} />}
              </RequireRole>
            }
          />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Root />
      </AuthProvider>
    </BrowserRouter>
  )
}
