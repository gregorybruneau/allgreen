import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createServer, request, type Server } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { sendFile } from './static.js'

let dir: string
let server: Server
let port: number
beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'allgreen-static-'))
  await writeFile(join(dir, 'v.webm'), '0123456789')
  server = createServer((req, res) => {
    void sendFile(res, dir, req.url?.slice(1), { 'cache-control': 'no-store' }).then(
      (sent) => sent || res.writeHead(404).end(),
    )
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  port = (server.address() as { port: number }).port
})
afterAll(async () => {
  await new Promise((resolve) => server.close(resolve))
  await rm(dir, { recursive: true, force: true })
})

const get = (path: string, range?: string) =>
  new Promise<{ status?: number; headers: Record<string, unknown>; body: string }>(
    (resolve, reject) => {
      request({ host: '127.0.0.1', port, path, headers: range ? { range } : {} }, (res) => {
        let body = ''
        res.on('data', (c: Buffer) => (body += c.toString()))
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }))
      })
        .on('error', reject)
        .end()
    },
  )

test('a whole file says it accepts ranges', async () => {
  const r = await get('/v.webm')
  expect(r).toMatchObject({ status: 200, body: '0123456789' })
  expect(r.headers).toMatchObject({
    'accept-ranges': 'bytes',
    'content-type': 'video/webm',
    'cache-control': 'no-store',
  })
})

test.each([
  ['bytes=2-5', 'bytes 2-5/10', '2345'],
  ['bytes=7-', 'bytes 7-9/10', '789'],
  ['bytes=8-99', 'bytes 8-9/10', '89'],
  ['bytes=-3', 'bytes 7-9/10', '789'],
])('%s answers 206 with that part', async (range, contentRange, body) => {
  const r = await get('/v.webm', range)
  expect(r).toMatchObject({ status: 206, body })
  expect(r.headers).toMatchObject({
    'content-range': contentRange,
    'content-length': String(body.length),
    'accept-ranges': 'bytes',
    'content-type': 'video/webm',
    'cache-control': 'no-store',
  })
})

test.each(['bytes=10-', 'bytes=-0'])('%s is unsatisfiable', async (range) => {
  const r = await get('/v.webm', range)
  expect(r.status).toBe(416)
  expect(r.headers['content-range']).toBe('bytes */10')
})

test.each(['bytes=0-1,4-5', 'items=0-1', 'bytes=x-', 'bytes=5-2'])(
  '%s (not one valid byte range) gets the whole file',
  async (range) => {
    expect(await get('/v.webm', range)).toMatchObject({ status: 200, body: '0123456789' })
  },
)

test('a range never escapes the root', async () => {
  expect((await get('/../x', 'bytes=0-1')).status).toBe(404)
})
