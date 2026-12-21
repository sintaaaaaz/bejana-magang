import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../../../shared/api'
import { saveAuthSession, type LoggedInUser } from '../../../shared/auth'

type AuthResponse = {
  token: string
  user: LoggedInUser
}

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const raw = await api<AuthResponse | { data: AuthResponse }>('/auth/login', 'POST', {
        email,
        password
      })
      const data = 'data' in raw && raw.data ? raw.data : (raw as AuthResponse)
      saveAuthSession(data.token, data.user)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className='mx-auto mt-16 max-w-sm rounded border p-6'>
      <h1 className='mb-4 text-xl font-bold'>Login</h1>

      <form className='grid gap-3' onSubmit={handleSubmit}>
        <label className='grid gap-1'>
          Email
          <input
            type='email'
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className='rounded border px-3 py-2'
          />
        </label>

        <label className='grid gap-1'>
          Password
          <input
            type='password'
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className='rounded border px-3 py-2'
          />
        </label>

        {error && (
          <p role='alert' className='text-sm text-red-600'>
            {error}
          </p>
        )}

        <button
          disabled={loading}
          className='rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50'
        >
          {loading ? 'Memproses...' : 'Masuk'}
        </button>
      </form>

      <p className='mt-4 text-sm'>
        Belum punya akun?{' '}
        <Link to='/register' className='text-blue-600 underline'>
          Daftar di sini
        </Link>
      </p>
    </main>
  )
}