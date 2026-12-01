// Run control for real (Chromium, Desktop): repeat, step by step through an HTTP gate, a stop while a step waits,
// patience.
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import { runProject } from '../src/core/run.js'
import { runRegistry } from '../src/core/run-registry.js'
import type { Step } from '../src/core/schema.js'
import { stepGate } from '../src/core/step-gate.js'
import { fileStore } from '../src/core/store.js'
import { serveDemo } from './helpers/serve-demo.js'

const DEMO = fileURLToPath(new URL('../demo/allgreen/', import.meta.url))
let site: Awaited<ReturnType<typeof serveDemo>>
const dirs: string[] = []
beforeAll(async () => {
  site = await serveDemo()
})
afterAll(async () => {
  await site.close()
  await Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })))
})

const STEPS: Step[] = [
  { action: 'goto', path: '/playground.html' },
  { action: 'expectVisible', target: { by: 'text', text: 'Playground', exact: true } },
]
async function project(run?: object, steps = STEPS) {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-control-'))
  dirs.push(dir)
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (s) => !s.endsWith('secrets.local.json'),
  })
  const file = join(dir, 'allgreen', 'project.json')
  const p = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>
  delete p.loginPlan
  await writeFile(
    file,
    JSON.stringify({
      ...p,
      baseUrl: site.url,
      browsers: ['chromium'],
      devices: ['Desktop'],
      ...(run && { run }),
    }),
  )
  await writeFile(
    join(dir, 'allgreen', 'plans', 'p.json'),
    JSON.stringify({ version: 1, name: 'P', steps }),
  )
  return dir
}

/** A stand-in for Allgreen's server: answers a step's "may I go?" from `gate`. */
async function gateServer(gate: { next: (s: never) => Promise<unknown> }) {
  const server: Server = createServer(async (req, res) => {
    let body = ''
    for await (const c of req) body += c
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(JSON.stringify(await gate.next(JSON.parse(body) as never)))
  })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  return {
    base: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () => server.close(),
  }
}
const watch = {
  browser: 'chromium' as const,
  device: 'Desktop',
  stepByStep: true as const,
  headless: true as const,
}

test('a repeated run counts its passes in one cell', async () => {
  const r = await runProject(fileStore(await project()), { plans: ['p'], repeat: 3 })
  expect(r.cells).toHaveLength(1)
  expect(r.cells[0]).toMatchObject({ status: 'passed', repeats: { passed: 3, total: 3 } })
}, 120_000)

test('step by step: each step waits until it is let go', async () => {
  const gate = stepGate()
  const server = await gateServer(gate)
  const running = runProject(fileStore(await project()), {
    plans: ['p'],
    watch,
    gate: { base: server.base, token: 't', project: 'p' },
  })
  await vi.waitFor(
    () =>
      expect(gate.waiting()).toMatchObject({
        index: 0,
        total: 2,
        phrase: 'Go to /playground.html',
      }),
    { timeout: 60_000 },
  )
  gate.go({ step: { plan: 'P', index: 0 } })
  await vi.waitFor(() => expect(gate.waiting()).toMatchObject({ index: 1 }), { timeout: 30_000 })
  gate.go({ all: true })
  expect((await running).cells[0]?.status).toBe('passed')
  server.close()
}, 120_000)

test('a stop while a step waits ends the run, interrupted', async () => {
  const dir = await project()
  const runs = runRegistry(fileStore(dir), async () => ({}))
  const server = await gateServer({ next: (s) => runs.next(id, s) })
  const id = await runs.start({
    plans: ['p'],
    locale: 'en',
    watch,
    gate: { base: server.base, token: 't', project: 'p' },
  })
  await vi.waitFor(
    async () => expect((await runs.status(id)) as object).toMatchObject({ waiting: { index: 0 } }),
    { timeout: 60_000 },
  )
  await runs.abort()
  expect((await runs.status(id)).status).toBe('interrupted')
  server.close()
}, 120_000)

test('patience: a step that cannot pass fails after the seconds set', async () => {
  const dir = await project({ patience: 1, retries: 0 }, [
    { action: 'goto', path: '/playground.html' },
    { action: 'expectVisible', target: { by: 'text', text: 'Nowhere' } },
  ])
  const r = await runProject(fileStore(dir), { plans: ['p'] })
  expect(r.cells[0]?.status).toBe('failed')
  expect(r.cells[0]?.durationMs).toBeLessThan(5000)
}, 120_000)
