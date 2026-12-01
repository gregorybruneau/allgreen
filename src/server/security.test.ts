import { expect, test } from 'vitest'
import { isAllowed, newToken } from './security.js'

const PORT = 4747
const TOKEN = 'a'.repeat(64)
const req = (url: string, headers: Record<string, string> = {}, method = 'GET') => ({
  url,
  method,
  headers: { host: `127.0.0.1:${PORT}`, ...headers },
})
const ok = (r: ReturnType<typeof req>) => isAllowed(r, PORT, TOKEN)

test('API requests need the session token', () => {
  expect(ok(req('/api/project'))).toBe(false)
  expect(ok(req('/api/project', { 'x-allgreen-token': 'b'.repeat(64) }))).toBe(false)
  expect(ok(req('/api/project', { 'x-allgreen-token': 'short' }))).toBe(false)
  expect(ok(req('/api/project', { 'x-allgreen-token': 'é'.repeat(64) }))).toBe(false)
  expect(ok(req('/api/project', { 'x-allgreen-token': TOKEN }))).toBe(true)
})

test('the query token only works for run files', () => {
  expect(ok(req(`/api/project?token=${TOKEN}`))).toBe(false)
  expect(
    ok(req(`/api/runs/2026-01-01T00-00-00-000Z/files/artifacts/a/shot.png?token=${TOKEN}`)),
  ).toBe(true)
  const file = `/api/runs/2026-01-01T00-00-00-000Z/files/a.png?token=${TOKEN}`
  expect(ok(req(file, {}, 'HEAD'))).toBe(true)
  expect(ok(req(file, {}, 'POST'))).toBe(false)
  expect(ok(req(file, {}, 'DELETE'))).toBe(false)
})

test('a foreign Host is refused, even with the token or for static files', () => {
  expect(ok(req('/api/project', { host: `evil.example:${PORT}`, 'x-allgreen-token': TOKEN }))).toBe(
    false,
  )
  expect(ok(req('/', { host: `evil.example:${PORT}` }))).toBe(false)
  expect(ok(req('/', { host: '127.0.0.1:1234' }))).toBe(false)
  expect(ok(req('/'))).toBe(true)
})

test('a foreign Origin is refused', () => {
  const t = { 'x-allgreen-token': TOKEN }
  expect(ok(req('/api/project', { ...t, origin: 'http://evil.example' }))).toBe(false)
  expect(ok(req('/api/project', { ...t, origin: 'null' }))).toBe(false)
  expect(ok(req('/api/project', { ...t, origin: `http://localhost:${PORT}` }))).toBe(false) // must match Host
  expect(ok(req('/api/project', { ...t, origin: `http://127.0.0.1:${PORT}` }))).toBe(true)
})

test('localhost with the right token is accepted', () => {
  expect(
    ok(
      req('/api/plans', {
        host: `localhost:${PORT}`,
        origin: `http://localhost:${PORT}`,
        'x-allgreen-token': TOKEN,
      }),
    ),
  ).toBe(true)
})

test('tokens are 32 random bytes in hex', () => {
  expect(newToken()).toMatch(/^[0-9a-f]{64}$/)
  expect(newToken()).not.toBe(newToken())
})

test("the AI's own token opens the AI's route only, never the rest of the app", () => {
  const AI = 'c'.repeat(64)
  const as = (url: string, method = 'POST') =>
    isAllowed(req(url, { 'x-allgreen-token': AI }, method), PORT, TOKEN, AI)
  expect(as('/api/app/mcp')).toBe(true)
  for (const url of ['/api/app', '/api/project', '/api/runs', '/api/secrets', '/api/app/mcp/x'])
    expect(as(url, 'GET'), url).toBe(false)
  expect(as('/api/runs/r1/files/trace.zip?token=' + AI, 'GET')).toBe(false)
  // the window's own token still opens everything
  expect(isAllowed(req('/api/project', { 'x-allgreen-token': TOKEN }), PORT, TOKEN, AI)).toBe(true)
})
