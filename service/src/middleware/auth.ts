import type { NextFunction, Request, Response } from 'express'
import { failure } from '../views/response.ts'

export interface AuthUser {
  id: number
  name: string
  email: string
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser
    }
  }
}

const sessions = new Map<string, AuthUser>()

export function createSession(token: string, user: AuthUser) {
  sessions.set(token, user)
}

export function deleteSession(token: string) {
  sessions.delete(token)
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return failure(res, 401, 'Silakan login terlebih dahulu')
  }

  const token = authHeader.slice('Bearer '.length).trim()
  const sessionUser = sessions.get(token)

  if (!sessionUser) {
    return failure(res, 401, 'Sesi login tidak valid atau sudah berakhir')
  }

  req.user = sessionUser
  next()
}