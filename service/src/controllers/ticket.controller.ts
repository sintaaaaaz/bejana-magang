import type { Request, Response } from 'express'
import { createTicket, deleteTicket, findAllTickets, findTicket, updateTicket } from '../models/ticket.model.ts'
import { findAllUsers } from '../models/user.model.ts'
import { isPriority, isStatus, isText } from '../validation.ts'
import { badRequest, created, noContent, notFound, ok } from '../views/response.ts'

type Params = { id: string }

function pickLeastBusyUserId(): number | null {
  const users = findAllUsers()
  if (users.length === 0) return null

  const tickets = findAllTickets()
  let selectUserId = users[0].id
  let lowestCount = Infinity

  for (const user of users) {
    const activeTicketCount = tickets.filter(
      (ticket) => ticket.assigneeId === user.id && ticket.status !== 'Done'
    ).length
    if (activeTicketCount < lowestCount) {
      lowestCount = activeTicketCount
      selectUserId = user.id
    }
  }
  return selectUserId
}

export function listTickets(_req: Request, res: Response) {
  ok(res, findAllTickets())
}

export function showTicket(req: Request<Params>, res: Response) {
  const ticket = findTicket(Number(req.params.id))
  if (!ticket) return notFound(res)
  ok(res, ticket)
}

export function storeTicket(req: Request, res: Response) {
  const { title, description = '', priority, assigneeId = null } = req.body ?? {}
  if (!isText(title)) return badRequest(res, 'Judul wajib diisi')
  if (typeof description !== 'string') return badRequest(res, 'Deskripsi tidak valid')
  if (!isPriority(priority)) return badRequest(res, 'Priority tidak valid')

  const isAutoOrEmpty = assigneeId === '' || assigneeId === null || assigneeId === 'auto'
  const normalizedAssigneeId = isAutoOrEmpty ? pickLeastBusyUserId() : Number(assigneeId)
  created(res, createTicket({ title, description, priority, assigneeId: normalizedAssigneeId }))
}

export function replaceTicket(req: Request<Params>, res: Response) {
  const { title, description, status, priority, assigneeId } = req.body ?? {}
  if (!isText(title)) return badRequest(res, 'Judul wajib diisi')
  if (typeof description !== 'string') return badRequest(res, 'Deskripsi tidak valid')
  if (!isStatus(status)) return badRequest(res, 'Status tidak valid')
  if (!isPriority(priority)) return badRequest(res, 'Priority tidak valid')

  const normalizedAssigneeId = assigneeId === '' || assigneeId === null ? null : Number(assigneeId)
  const ticket = updateTicket(Number(req.params.id), { title, description, status, priority, assigneeId: normalizedAssigneeId })
  if (!ticket) return notFound(res)
  ok(res, ticket)
}

export function moveTicket(req: Request<Params>, res: Response) {
  const { status } = req.body ?? {}
  if (!isStatus(status)) return badRequest(res, 'Status tidak valid')

  const ticket = updateTicket(Number(req.params.id), { status })
  if (!ticket) return notFound(res)
  ok(res, ticket)
}

export function destroyTicket(req: Request<Params>, res: Response) {
  if (!deleteTicket(Number(req.params.id))) return notFound(res)
  noContent(res)
}
