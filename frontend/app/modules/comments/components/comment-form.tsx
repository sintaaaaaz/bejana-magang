import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useFetcher } from 'react-router'
import type { clientAction } from '../../tickets/pages/ticket-detail'
import { getCurrentUser } from '../../../shared/auth'

export function CommentForm() {
  const fetcher = useFetcher<typeof clientAction>()
  const textRef = useRef<HTMLTextAreaElement>(null)
  const currentUser = getCurrentUser() // Fungsi ini harus mengembalikan user yang sedang login
  const [body, setBody] = useState('')

  useEffect(() => {
    if (fetcher.state === 'idle' && fetcher.data && !fetcher.data.error) setBody('')
  }, [fetcher.state, fetcher.data])

  function send(event: FormEvent) {
    event.preventDefault()
    if (!body.trim()) return textRef.current?.focus()
    fetcher.submit({ intent: 'comment', body }, { method: 'post', encType: 'application/json' })
  }

  return (
    <form className='grid gap-3' onSubmit={send}>
      <p className='text-sm text-gray-600'>
        Penulis komentar: <strong>{currentUser?.name ?? 'User yang login'}</strong>
      </p>
      <label>
        Komentar
        <textarea ref={textRef} rows={3} required value={body} onChange={(e) => setBody(e.target.value)} />
      </label>
      <button disabled={fetcher.state !== 'idle'}>Kirim komentar</button>
      {fetcher.data?.error && <p role='alert'>{fetcher.data.error}</p>}
    </form>
  )
}
