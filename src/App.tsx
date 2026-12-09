import { AuthProvider } from './features/auth/AuthProvider'
import { LoginPage } from './features/auth/LoginPage'
import { useAuth } from './features/auth/useAuth'

function Root() {
  const { status, user, signOut } = useAuth()

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted" role="status">
        Cargando…
      </div>
    )
  }

  if (status === 'unauthenticated') return <LoginPage />

  // Marcador temporal: aquí irá la pantalla de Venta.
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="m-0 text-2xl font-bold">Sesión iniciada</h1>
      <p className="m-0 text-muted">{user?.email}</p>
      <button
        type="button"
        onClick={signOut}
        className="h-11 cursor-pointer rounded-lg border border-line bg-white px-5 font-semibold hover:bg-surface"
      >
        Cerrar sesión
      </button>
    </main>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Root />
    </AuthProvider>
  )
}
