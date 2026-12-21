export interface LoggedInUser {
  id: number
  name: string
  email: string
}

const TOKEN_KEY = 'bejana_auth_token'
const USER_KEY = 'bejana_auth_user'

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(TOKEN_KEY)
}

export function getCurrentUser(): LoggedInUser | null {
  if (typeof window === 'undefined') return null
  const raw = window.localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as LoggedInUser
  } catch {
    return null
  }
}

export function saveAuthSession(token: string, user: LoggedInUser) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(TOKEN_KEY, token)
  window.localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearAuthSession() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(USER_KEY)
}