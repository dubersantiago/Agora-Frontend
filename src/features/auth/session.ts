const STORAGE_KEY = 'agora.session'

export interface StoredSession {
  accessToken: string
  expiresAt: string
}

export function loadSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as StoredSession
    if (!session.accessToken || Date.parse(session.expiresAt) <= Date.now()) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

export const saveSession = (session: StoredSession) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))

export const clearSession = () => localStorage.removeItem(STORAGE_KEY)
