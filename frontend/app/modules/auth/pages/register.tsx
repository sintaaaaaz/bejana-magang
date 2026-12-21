import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../../../shared/api'
import { saveAuthSession, type LoggedInUser } from '../../../shared/auth'

type AuthResponse = {
  token: string
  user: LoggedInUser
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await api('/auth/register', 'POST', {
        name,
        email,
        password
      })
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mendaftar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className='mx-auto mt-16 max-w-sm rounded border p-6'>
      <h1 className='mb-4 text-xl font-bold'>Daftar Akun</h1>

      <form className='grid gap-3' onSubmit={handleSubmit}>
        <label className='grid gap-1'>
          Nama
          <input
            type='text'
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className='rounded border px-3 py-2'
          />
        </label>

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
          {loading ? 'Memproses...' : 'Daftar'}
        </button>
      </form>

      <p className='mt-4 text-sm'>
        Sudah punya akun?{' '}
        <Link to='/login' className='text-blue-600 underline'>
          Login di sini
        </Link>
      </p>
    </main>
  )
}