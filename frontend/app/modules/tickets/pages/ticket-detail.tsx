import { Link, useNavigate } from 'react-router'
import { api } from '../../../shared/api'
import { CommentSection } from '../../comments/components/comment-section'
import type { Comment } from '../../comments/types'
import type { User } from '../../users/types'
import { EditTicketForm } from '../components/edit-ticket-form'
import type { Ticket } from '../types'
import type { Route } from './+types/ticket-detail'
import { clearAuthSession, getCurrentUser } from '../../../shared/auth'
import { useEffect } from 'react'

function formatDate(isoString: string): string {
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return isoString.slice(0, 10)

    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date)
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const [ticket, comments, users] = await Promise.all([api<Ticket>(`/tickets/${params.id}`), api<Comment[]>(`/tickets/${params.id}/comments`), api<User[]>('/users')])
  return { ticket, comments, users }
}

export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const { intent, ...data } = await request.json()

  try {
    if (intent === 'update') {
      const ticket = await api<Ticket>(`/tickets/${params.id}`, 'PUT', data.ticket)
      return { ticket, error: null }
    }
    await api(`/tickets/${params.id}/comments`, 'POST', data)
    return { ticket: null, error: null }
  } catch (error) {
    return { ticket: null, error: (error as Error).message }
  }
}

export default function TicketDetail({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate()
  const currentUser = getCurrentUser()
  const { ticket, comments, users } = loaderData

  useEffect(() => {
    if (!currentUser) {
      clearAuthSession()
      navigate('/login', { replace: true })
    }
  }, [currentUser, navigate])
  
  if (!currentUser) {
    return <p className='p-4 text-sm text-gray-600'>Mengalihkan ke halaman login...</p>
  }

  return (
    <div className='mx-auto max-w-2xl'>
      <Link to='/'>← Kembali ke papan</Link>
      <p className='meta'>
        Tiket #{ticket.id} · Dibuat {formatDate(ticket.createdAt)} · Diperbarui {formatDate(ticket.updatedAt)}
      </p>

      <EditTicketForm key={ticket.id} initialTicket={ticket} users={users} />

      <CommentSection ticketId={ticket.id} comments={comments} users={users} />
    </div>
  )
}
