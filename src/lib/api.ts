/** Base de la API. Vacío = mismo origen (proxy de Vite en dev, reverse proxy en prod). */
const API_URL = import.meta.env.VITE_API_URL ?? ''

/** ProblemDetails / ValidationProblemDetails (application/problem+json). */
interface ProblemBody {
  title?: string | null
  detail?: string | null
  errors?: Record<string, string[]>
}

export class ApiError extends Error {
  readonly status: number
  /** Errores por campo (400 de validación), con la clave en camelCase (p. ej. `categoryId`). */
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, message: string, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  token?: string | null
  signal?: AbortSignal
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, signal } = options

  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, 'No se pudo conectar con el servidor. Intenta de nuevo.')
  }

  if (!response.ok) {
    const problem: ProblemBody = await response.json().catch(() => ({}))
    const fieldErrors = Object.fromEntries(
      Object.entries(problem.errors ?? {}).map(([key, messages]) => [key.charAt(0).toLowerCase() + key.slice(1), messages]),
    )
    throw new ApiError(
      response.status,
      problem.detail ?? problem.title ?? 'Ocurrió un error inesperado.',
      fieldErrors,
    )
  }

  // 204 No Content (p. ej. DELETE): no hay cuerpo que leer.
  if (response.status === 204) return undefined as T

  return (await response.json()) as T
}
