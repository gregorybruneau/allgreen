import { readFile, realpath, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, relative, sep } from 'node:path'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { PassThrough } from 'node:stream'
import { expect, test } from 'vitest'
import { appServer, demo, tmp } from '../../test/helpers/app-server.js'
import { startAppMcp } from './app-relay.js'
import { readConnection, removeConnection, writeConnection } from './connection.js'

/** A relay on `dataDir`, driven over its stdio as a client would; `raw` is everything it wrote. */
function relay(dataDir: string, timeoutMs?: number) {
  const input = new PassThrough()
  const output = new PassThrough()
  let raw = ''
  const waiting = new Map<number, (m: Record<string, unknown>) => void>()
  output.on('data', (d: Buffer) => {
    raw += d.toString()
    for (const line of d.toString().split('\n').filter(Boolean)) {
      const m = JSON.parse(line) as Record<string, unknown>
      waiting.get(m.id as number)?.(m)
    }
  })
  startAppMcp({ dataDir, input, output, ...(timeoutMs !== undefined && { timeoutMs }) })
  let id = 0
  const send = (method: string, params: Record<string, unknown> = {}) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- tests read any answer
    new Promise<Record<string, any>>((resolve) => {
      waiting.set(++id, resolve)
      input.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`)
    })
  const call = async (name: string, args: Record<string, unknown> = {}) => {
    const r = (await send('tools/call', { name, arguments: args })).result
    return { isError: r.isError ?? false, body: JSON.parse(r.content[0].text) }
  }
  return { send, call, raw: () => raw, close: () => input.end() }
}

const connect = (server: { url: string; aiToken: string }, dataDir: string) =>
  writeConnection(dataDir, { url: new URL(server.url).origin, token: server.aiToken })

test('the relay lists the app tools and passes calls to the open app', async () => {
  const { server, dataDir, api } = await appServer()
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  await connect(server, dataDir)
  const r = relay(dataDir)
  const listed = await r.send('tools/list')
  expect(listed.result.tools.map((t: { name: string }) => t.name)).toContain('show_in_app')
  expect(listed.result.tools).toHaveLength(13)
  expect((await r.call('list_projects')).body.projects).toEqual([
    // the home folder (the temp folder in tests) as ~: the user's name never reaches the AI
    expect.objectContaining({
      project: `~${sep}${relative(await realpath(tmpdir()), dir)}`,
      shownInApp: true,
    }),
  ])
  // stdout holds JSON-RPC only
  for (const line of r.raw().split('\n').filter(Boolean))
    expect(JSON.parse(line)).toMatchObject({ jsonrpc: '2.0' })
  r.close()
})

test('with no app open, a call says so and how to fix it', async () => {
  const r = relay(await tmp())
  expect(await r.call('list_projects')).toEqual({
    isError: true,
    body: {
      error: 'appNotRunning',
      message: 'The Allgreen app is not open',
      hint: 'Ask the user to open the Allgreen app, then try again.',
    },
  })
  r.close()
})

test('a relay keeps working when the app restarts with another address and token', async () => {
  const first = await appServer()
  await connect(first.server, first.dataDir)
  const r = relay(first.dataDir)
  expect((await r.call('list_projects')).isError).toBe(false)
  await first.server.close()
  expect((await r.call('list_projects')).body.error).toBe('appNotRunning')
  const second = await appServer()
  await connect(second.server, first.dataDir)
  expect((await r.call('list_projects')).isError).toBe(false)
  r.close()
})

test('a connection file left by a process that is gone is ignored, and only its writer removes it', async () => {
  const dataDir = await tmp()
  await writeFile(
    join(dataDir, 'mcp.json'),
    JSON.stringify({ url: 'http://127.0.0.1:1', token: 'x', pid: 2 ** 22 + 7 }),
  )
  expect(await readConnection(dataDir)).toBeUndefined()
  await removeConnection(dataDir)
  expect(await readFile(join(dataDir, 'mcp.json'), 'utf8')).toContain('"token":"x"')
  await writeConnection(dataDir, { url: 'http://127.0.0.1:1', token: 'y' })
  expect(await readConnection(dataDir)).toEqual({ url: 'http://127.0.0.1:1', token: 'y' })
  await removeConnection(dataDir)
  expect(await readConnection(dataDir)).toBeUndefined()
})

/** A stand-in for the app on a free port, answering every call with `answer` (or never). */
async function fakeApp(dataDir: string, answer?: { status: number; body: unknown }) {
  const server = createServer((_, res) => {
    if (!answer) return // never answers
    res.writeHead(answer.status, { 'content-type': 'application/json' })
    res.end(JSON.stringify(answer.body))
  })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  const { port } = server.address() as AddressInfo
  await writeConnection(dataDir, { url: `http://127.0.0.1:${port}`, token: 't' })
  return () => {
    server.closeAllConnections()
    server.close()
  }
}

test('an app that does not know the tool says it needs updating, not that it is closed', async () => {
  const dataDir = await tmp()
  const close = await fakeApp(dataDir, {
    status: 404,
    body: { error: 'notFound', message: 'No such tool' },
  })
  const r = relay(dataDir)
  expect(await r.call('list_projects')).toEqual({
    isError: true,
    body: {
      error: 'appOutdated',
      message: 'The Allgreen app does not know this tool',
      hint: 'Ask the user to update the Allgreen app.',
    },
  })
  r.close()
  close()
})

test('another refusal of the app is passed on as it is', async () => {
  const dataDir = await tmp()
  const close = await fakeApp(dataDir, {
    status: 400,
    body: { error: 'badRequest', message: '"name" must be a string' },
  })
  const r = relay(dataDir)
  expect(await r.call('list_projects')).toEqual({
    isError: true,
    body: { error: 'badRequest', message: '"name" must be a string' },
  })
  r.close()
  close()
})

test('an app that does not answer in time is reported, and the relay answers', async () => {
  const dataDir = await tmp()
  const close = await fakeApp(dataDir)
  const r = relay(dataDir, 100)
  expect(await r.call('list_projects')).toEqual({
    isError: true,
    body: {
      error: 'appNotResponding',
      message: 'The Allgreen app did not answer',
      hint: 'Ask the user whether the Allgreen app is still working, then try again.',
    },
  })
  r.close()
  close()
})
