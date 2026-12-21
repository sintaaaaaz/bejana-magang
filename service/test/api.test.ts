import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'

const dir = mkdtempSync(join(tmpdir(), 'tiket-'))
process.env.DB_FILE = join(dir, 'db.json')

let baseUrl: string
let close: () => void
let token: string

before(async () => {
  // Diimpor setelah DB_FILE diatur supaya tes tidak mengubah data lokal.
  const { app } = await import('../src/app.ts')
  const server = app.listen(0)
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`
  close = () => server.close()

  const authRes = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Tester',
      email: `tester-${Date.now()}@example.com`,
      password: 'password123',
    }),
  })
  const authBody = (await authRes.json()) as { data?: { token?: string }; token?: string }
  token = authBody.data?.token ?? authBody.token ?? ''
})

after(() => {
  close()
  rmSync(dir, { recursive: true, force: true })
})

const authHeaders = () => ({
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
})

const post = (path: string, body: object) =>
  fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(body),
  })

test('GET /tickets mengembalikan data seed', async () => {
  const res = await fetch(`${baseUrl}/tickets`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  assert.equal(res.status, 200)
  assert.equal(((await res.json()) as unknown[]).length, 15)
})

test('POST /tickets membuat tiket berstatus New', async () => {
  const res = await post('/tickets', { title: 'Keyboard rusak', description: '', priority: 'Medium' })
  assert.equal(res.status, 201)
  const ticket = (await res.json()) as { status: string; title: string }
  assert.equal(ticket.status, 'New')
  assert.equal(ticket.title, 'Keyboard rusak')
})

test('POST /tickets/:id/comments menolak komentar kosong', async () => {
  const res = await post('/tickets/1/comments', { body: '   ' })
  assert.equal(res.status, 400)
})