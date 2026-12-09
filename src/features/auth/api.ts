import { request } from '../../lib/api'

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  /** ISO 8601 */
  expiresAt: string
}

export interface CurrentUser {
  id: string
  email: string
}

export const login = (credentials: LoginRequest, signal?: AbortSignal) =>
  request<LoginResponse>('/api/auth/login', { method: 'POST', body: credentials, signal })

export const getCurrentUser = (token: string, signal?: AbortSignal) =>
  request<CurrentUser>('/api/auth/me', { token, signal })
