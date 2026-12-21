import crypto from 'node:crypto'
import type { Request, Response } from 'express'
import { createSession, deleteSession, type AuthUser } from '../middleware/auth.ts'
import { createUser, findAllUsers, findUserByEmail } from '../models/user.model.ts'
import { isText } from '../validation.ts'
import { badRequest, created, failure, ok } from '../views/response.ts'

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, originalHash] = storedHash.split(':')
  if (!salt || !originalHash) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const original = Buffer.from(originalHash, 'hex')
  if (derived.length !== original.length) return false
  return crypto.timingSafeEqual(derived, original)
}

function toAuthUser(user: { id: number; name: string; email: string }): AuthUser {
  return { id: user.id, name: user.name, email: user.email }
}

export function register(req: Request, res: Response) {
  const { name, email, password } = req.body ?? {}

  if (!isText(name) || !isText(email) || !isText(password)) {
    return badRequest(res, 'Nama, email, dan password wajib diisi')
  }

  if (findUserByEmail(email)) {
    return badRequest(res, 'Email sudah terdaftar')
  }

  const users = findAllUsers()
  const nextId = users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1

  const newUser = createUser({
    id: nextId,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: hashPassword(password)
  } as Parameters<typeof createUser>[0])

  const safeUser = toAuthUser(newUser)
  const token = crypto.randomUUID()
  createSession(token, safeUser)

  created(res, { token, user: safeUser })
}

export function login(req: Request, res: Response) {
  const { email, password } = req.body ?? {}

  if (!isText(email) || !isText(password)) {
    return badRequest(res, 'Email dan password wajib diisi')
  }

  const user = findUserByEmail(email) as
    | { id: number; name: string; email: string; passwordHash?: string }
    | undefined

  if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
    return failure(res, 401, 'Email atau password salah')
  }

  const safeUser = toAuthUser(user)
  const token = crypto.randomUUID()
  createSession(token, safeUser)

  ok(res, { token, user: safeUser })
}

export function logout(req: Request, res: Response) {
  const authHeader = req.headers.authorization
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim()
    deleteSession(token)
  }
  ok(res, { message: 'Berhasil logout' })
}