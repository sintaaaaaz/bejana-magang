import { clearAuthSession, getAuthToken,  } from './auth'

// Semua akses data ke service lewat fungsi ini.
export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = getAuthToken()
  const headers: Record<string, string> = {}

  if(body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if(token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`/api${path}`, {
    method,
    headers: Object.keys(headers).length > 0 ? headers : undefined,
    body: body === undefined ? undefined : JSON.stringify(body)
  })

  if(response.status === 401) {
    clearAuthSession()
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
      window.location.href = '/login'
    }
    throw new Error('Password yang anda masukkan salah')
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(error?.message ?? 'Tidak dapat menghubungi service')
  }

  return response.status === 204 ? (undefined as T) : response.json()
}
