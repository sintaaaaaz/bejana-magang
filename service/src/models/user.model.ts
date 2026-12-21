import type { User } from '../types.ts'
import { readDb, writeDb } from './db.ts'

export function findUserByEmail(email: string): User | undefined {
  const db = readDb()
  return db.users.find(
    (user) => user.email.toLocaleLowerCase() === email.toLocaleLowerCase()
  )
}

export function findUserById(id: number): User | undefined {
  const db = readDb()
  return db.users.find((user) => user.id === id)
}

export function createUser(newUser: User): User {
  const db = readDb()
  db.users.push(newUser)
  writeDb(db)
  return newUser
}

export const findAllUsers = () => readDb().users

export const userExists = (id: number) => readDb().users.some((u) => u.id === id)
