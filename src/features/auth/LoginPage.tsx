import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { ApiError } from '../../lib/api'
import { useAuth } from './useAuth'

const iconProps = {
  'aria-hidden': true,
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

function LogoMark({ size = 26 }: { size?: number }) {
  return (
    <svg {...iconProps} width={size} height={size}>
      <path d="M3 9 12 4l9 5" />
      <path d="M5 10v8M10 10v8M14 10v8M19 10v8" />
      <path d="M3 20h18" />
    </svg>
  )
}

interface FieldProps {
  label: string
  icon: ReactNode
  error?: string
  type: 'email' | 'password'
  value: string
  onChange: (value: string) => void
  autoComplete: string
  placeholder: string
  disabled: boolean
}

function Field({ label, icon, error, onChange, ...input }: FieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <div
        className={`flex h-12 items-center gap-2.5 rounded-lg border bg-white px-3.5 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-brand ${
          error ? 'border-danger' : 'border-line'
        }`}
      >
        <span className="text-muted">{icon}</span>
        <input
          id={id}
          {...input}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="min-w-0 flex-1 border-0 bg-transparent text-base text-ink outline-none placeholder:text-muted disabled:opacity-60"
        />
      </div>
      {error && (
        <p id={errorId} className="m-0 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export function LoginPage() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setFormError(null)
    setFieldErrors({})
    try {
      await signIn(email.trim(), password)
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.fieldErrors)
        // Los errores 400 ya se muestran junto a cada campo.
        if (Object.keys(error.fieldErrors).length === 0) setFormError(error.message)
      } else {
        setFormError('Ocurrió un error inesperado.')
      }
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-2">
      <section className="hidden flex-col justify-between gap-12 bg-brand p-14 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-[10px] bg-white/15">
            <LogoMark />
          </div>
          <span className="text-2xl font-bold tracking-tight">Agora</span>
        </div>
        <div className="flex max-w-[440px] flex-col gap-4">
          <h1 className="m-0 text-[44px] leading-[1.1] font-bold tracking-tight">Punto de venta</h1>
          <p className="m-0 text-lg leading-normal text-brand-tint">
            Ventas, inventario y caja en un solo lugar.
          </p>
        </div>
        <p className="m-0 text-sm text-brand-tint">[NOMBRE DEL NEGOCIO] · Caja 1</p>
      </section>

      <main className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-[400px] flex-col gap-6">
          <div className="flex items-center gap-2.5 text-brand lg:hidden">
            <LogoMark size={32} />
            <span className="text-2xl font-bold tracking-tight">Agora</span>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="m-0 text-[28px] font-bold tracking-tight lg:text-[28px]">Iniciar sesión</h2>
            <p className="m-0 text-[15px] text-muted">Ingresa con tu cuenta de cajero o administrador.</p>
          </div>

          {formError && (
            <div role="alert" className="rounded-lg border border-danger/30 bg-danger-tint px-3.5 py-3 text-sm text-danger">
              {formError}
            </div>
          )}

          <Field
            label="Correo electrónico"
            type="email"
            autoComplete="username"
            placeholder="correo@ejemplo.com"
            value={email}
            onChange={setEmail}
            error={fieldErrors.email?.[0]}
            disabled={submitting}
            icon={
              <svg {...iconProps}>
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            }
          />

          <Field
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            placeholder="Contraseña"
            value={password}
            onChange={setPassword}
            error={fieldErrors.password?.[0]}
            disabled={submitting}
            icon={
              <svg {...iconProps}>
                <rect width="18" height="11" x="3" y="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            }
          />

          <button
            type="submit"
            disabled={submitting}
            className="flex h-[52px] cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-brand text-base font-semibold text-white hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-70"
          >
            <svg {...iconProps}>
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" x2="3" y1="12" y2="12" />
            </svg>
            {submitting ? 'Ingresando…' : 'Ingresar'}
          </button>

          <p className="m-0 text-sm text-muted">
            ¿Olvidaste tu contraseña? Pídele al administrador que la restablezca.
          </p>
        </form>
      </main>
    </div>
  )
}
