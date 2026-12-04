import { cp, mkdir, mkdtemp, readdir, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { request } from 'node:http'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import type { BrowserTools } from '../src/core/browsers.js'
import { projectKey, type Keyring } from '../src/core/store.js'
import { startServer } from '../src/server/server.js'
import { serveDemo } from './helpers/serve-demo.js'

const DEMO = fileURLToPath(new URL('../demo/allgreen/', import.meta.url))
const PASSWORD = 'allgreen-demo'

let site: Awaited<ReturnType<typeof serveDemo>>
let uiDir: string
const dirs: string[] = []
const closers: (() => Promise<void>)[] = []
/** Every response body, to check that no secret value ever leaves the server. */
const bodies: string[] = []

beforeAll(async () => {
  site = await serveDemo()
  uiDir = await mkdtemp(join(tmpdir(), 'allgreen-ui-'))
  dirs.push(uiDir)
  await writeFile(join(uiDir, 'index.html'), '<!doctype html><title>Allgreen UI</title>')
})
afterAll(async () => {
  await Promise.all(closers.map((c) => c()))
  await site.close()
  await Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })))
  for (const b of bodies) expect(b).not.toContain(PASSWORD)
})

/** Temp copy of the demo project (chromium Desktop only), pointing at the demo site. */
async function demoCopy(opts: { secrets?: boolean; plans?: Record<string, unknown> } = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-server-'))
  dirs.push(dir)
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (src) => !src.endsWith('secrets.local.json'),
  }) // a git-ignored local file must not leak in
  const file = join(dir, 'allgreen', 'project.json')
  const project = {
    ...JSON.parse(await readFile(file, 'utf8')),
    baseUrl: site.url,
    browsers: ['chromium'],
    devices: ['Desktop'],
  }
  await writeFile(file, JSON.stringify(project))
  if (opts.secrets !== false)
    await writeFile(join(dir, 'allgreen', 'secrets.local.json'), JSON.stringify({ PASSWORD }))
  for (const [slug, plan] of Object.entries(opts.plans ?? {}))
    await writeFile(
      join(dir, 'allgreen', 'plans', `${slug}.json`),
      JSON.stringify({ version: 1, name: slug, ...(plan as object) }),
    )
  return dir
}

type Res = { status: number; headers: Record<string, string | string[] | undefined>; body: any } // eslint-disable-line @typescript-eslint/no-explicit-any -- test responses are checked field by field

/** Starts a server on a free port; `call` sends a raw request (no client-side URL normalisation, any Host). */
async function serve(
  dir: string | { app: { dataDir: string; keyring: Keyring; browsers?: BrowserTools } },
  port = 0,
) {
  const s = await startServer({
    ...(typeof dir === 'string' ? { dir } : { app: { ...dir.app, latest: async () => undefined } }),
    port,
    uiDir,
    recorder: { headless: true },
  })
  closers.push(s.close)
  const { port: bound } = new URL(s.url)
  const call = (
    method: string,
    path: string,
    opts: { body?: unknown; raw?: string; headers?: Record<string, string>; token?: boolean } = {},
  ) =>
    new Promise<Res>((resolve, reject) => {
      const payload = opts.raw ?? (opts.body === undefined ? undefined : JSON.stringify(opts.body))
      const req = request(
        {
          host: '127.0.0.1',
          port: bound,
          method,
          path,
          headers: {
            ...(opts.token === false ? {} : { 'x-allgreen-token': s.token }),
            ...(payload ? { 'content-type': 'application/json' } : {}),
            ...opts.headers,
          },
        },
        (res) => {
          const chunks: Buffer[] = []
          res.on('data', (c: Buffer) => chunks.push(c))
          res.on('end', () => {
            const raw = Buffer.concat(chunks)
            bodies.push(raw.toString('latin1'))
            const json = String(res.headers['content-type']).startsWith('application/json')
            resolve({
              status: res.statusCode ?? 0,
              headers: res.headers,
              body: json && raw.length ? JSON.parse(raw.toString()) : raw,
            })
          })
        },
      )
      req.on('error', reject)
      req.end(payload)
    })
  return { ...s, port: Number(bound), call }
}

/** Polls a run until it is no longer running. */
async function settle(call: Awaited<ReturnType<typeof serve>>['call'], id: string) {
  for (;;) {
    const r = await call('GET', `/api/runs/${id}`)
    if (r.body.status !== 'running') return r
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
}

test('rejects requests without token, foreign Host or foreign Origin', async () => {
  const dir = await demoCopy()
  const { call, port, url } = await serve(dir)
  expect(url).toMatch(new RegExp(`^http://127\\.0\\.0\\.1:${port}/\\?token=[0-9a-f]{64}$`))
  const plan = join(dir, 'allgreen', 'plans', 'login.json')
  const before = await readFile(plan, 'utf8')
  const write = { body: { plan: { version: 1, name: 'x', steps: [] }, version: 'x' } }
  const refused: Parameters<typeof call>[2][] = [
    { ...write, token: false },
    { ...write, headers: { 'x-allgreen-token': '0'.repeat(64) } },
    { ...write, headers: { host: `evil.example:${port}` } },
    { ...write, headers: { origin: 'http://evil.example' } },
  ]
  for (const opts of refused) {
    const r = await call('PUT', '/api/plans/login', opts)
    expect(r.status).toBe(403)
    expect(r.body.error).toBe('forbidden')
  }
  expect((await call('PUT', '/api/plans/x', { ...write, token: false })).status).toBe(403)
  expect(existsSync(join(dir, 'allgreen', 'plans', 'x.json'))).toBe(false)
  expect(await readFile(plan, 'utf8')).toBe(before)
  expect((await call('GET', '/', { headers: { host: `evil.example:${port}` } })).status).toBe(403)
  // A cross-site form post cannot send JSON.
  expect(
    (
      await call('POST', '/api/plans', {
        headers: { 'content-type': 'text/plain' },
        body: { name: 'x' },
      })
    ).status,
  ).toBe(415)
  const big = await call('POST', '/api/plans', { raw: JSON.stringify({ name: 'x'.repeat(3e6) }) })
  expect(big.status).toBe(413)
  expect((await call('GET', '/api/project', { token: false })).headers['cache-control']).toBe(
    'no-store',
  )
  for (const method of ['HEAD', 'OPTIONS']) {
    expect((await call(method, '/api/project', { token: false })).status, method).toBe(403)
    const foreign = { headers: { origin: 'http://evil.example' } }
    expect((await call(method, '/api/project', foreign)).status, method).toBe(403)
  }
  const home = await call('GET', '/', { token: false })
  expect(home.status).toBe(200)
  expect(home.headers['content-security-policy']).toContain("default-src 'self'")
  expect(home.headers['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(home.headers['access-control-allow-origin']).toBeUndefined()
  expect((await call('GET', '/plans/login', { token: false })).body.toString()).toContain(
    'Allgreen UI',
  ) // UI routes fall back to index.html
  expect((await call('GET', '/missing.js', { token: false })).status).toBe(404)
  const outside = await call('GET', '/..%2F..%2F..%2F..%2F..%2Fetc%2Fpasswd', { token: false })
  expect(outside.status).toBe(404)
})

test('falls back to a free port', async () => {
  const blocker = createServer()
  await new Promise<void>((resolve) => {
    blocker.once('error', () => resolve()) // 4747 already taken on this machine: fine too
    blocker.listen(4747, '127.0.0.1', resolve)
  })
  try {
    const { port, call } = await serve(await demoCopy(), 4747)
    expect(port).not.toBe(4747)
    expect((await call('GET', '/api/devices')).status).toBe(200)
  } finally {
    await new Promise((resolve) => blocker.close(resolve))
  }
})

test('GET /api/project names a broken file relative to the project', async () => {
  const dir = await demoCopy()
  await writeFile(join(dir, 'allgreen', 'plans', 'broken.json'), '{')
  const { call } = await serve(dir)
  const { body } = await call('GET', '/api/project')
  expect(body.plans.find((p: { slug: string }) => p.slug === 'broken').error.file).toBe(
    'allgreen/plans/broken.json',
  )
})

test('API round trip: project, plans, secrets, devices', async () => {
  const { call } = await serve(await demoCopy())
  const project = await call('GET', '/api/project')
  expect(project.status).toBe(200)
  expect(project.headers['cache-control']).toBe('no-store')
  expect(project.body.project.name).toBeDefined()
  expect(project.body.plans.map((p: { slug: string }) => p.slug)).toContain('login')

  const created = await call('POST', '/api/plans', { body: { name: 'My plan' } })
  expect(created.status).toBe(200)
  expect(created.body.slug).toBe('my-plan')
  const read = await call('GET', '/api/plans/my-plan')
  expect(read.body).toEqual({
    plan: expect.objectContaining({ name: 'My plan' }),
    version: created.body.version,
  })
  const plan = { ...read.body.plan, name: 'Renamed' }
  const saved = await call('PUT', '/api/plans/my-plan', {
    body: { plan, version: read.body.version },
  })
  expect(saved.status).toBe(200)
  expect(saved.body.version).not.toBe(read.body.version)
  const stale = await call('PUT', '/api/plans/my-plan', {
    body: { plan, version: read.body.version },
  })
  expect(stale.status).toBe(409)
  expect(stale.body.error).toBe('conflict')
  const invalid = await call('PUT', '/api/plans/my-plan', {
    body: { plan: { version: 1, steps: [] }, version: saved.body.version },
  })
  expect(invalid.status).toBe(422)
  expect(invalid.body).toMatchObject({ error: 'invalid', issues: expect.any(Array) })
  expect(invalid.body.file).toBe('allgreen/plans/my-plan.json')
  expect((await call('DELETE', '/api/plans/my-plan')).status).toBe(204)
  expect((await call('GET', '/api/plans/my-plan')).status).toBe(404)
  expect((await call('DELETE', '/api/plans/my-plan')).body.error).toBe('notFound')

  const p = project.body
  const savedProject = await call('PUT', '/api/project', {
    body: { project: { ...p.project, name: 'Renamed' }, version: p.projectVersion },
  })
  expect(savedProject.status).toBe(200)
  expect(
    (await call('PUT', '/api/project', { body: { project: p.project, version: p.projectVersion } }))
      .body.error,
  ).toBe('conflict')

  expect((await call('GET', '/api/secrets')).body).toEqual([{ name: 'PASSWORD', set: true }])
  expect((await call('PUT', '/api/secrets/TOKEN', { body: { value: 'abc' } })).status).toBe(204)
  expect((await call('PUT', '/api/secrets/bad-name', { body: { value: 'x' } })).status).toBe(422)
  expect((await call('GET', '/api/secrets')).body).toContainEqual({ name: 'TOKEN', set: true })
  // A malformed body must not be echoed back (it may hold a secret value).
  const malformed = await call('PUT', '/api/secrets/TOKEN', { raw: `{"value": "${PASSWORD}` })
  expect(malformed.status).toBe(400)

  const devices = (await call('GET', '/api/devices')).body
  expect(devices[0]).toEqual({ name: 'Desktop', mobile: false })
  expect(devices).toContainEqual({ name: 'iPhone 15', mobile: true })
  expect((await call('GET', '/api/nope')).status).toBe(404)
})

test('a secret value with a control character is refused and never echoed', async () => {
  const dir = await demoCopy()
  const { call } = await serve(dir)
  const file = join(dir, 'allgreen', 'secrets.local.json')
  const before = await readFile(file, 'utf8')
  const put = await call('PUT', '/api/secrets/PASSWORD', { body: { value: 'hun\u0000ter2' } })
  expect(put.status).toBe(422)
  expect(put.body.issues).toEqual([{ path: 'value', message: expect.any(String) }])
  expect(await readFile(file, 'utf8')).toBe(before)
  // written by hand: refused as unreadable before any run starts, with no value or path in the answer
  await writeFile(file, JSON.stringify({ PASSWORD: `${'x'.repeat(200)}\u0000ter2` }))
  for (const r of [
    await call('POST', '/api/runs', { body: { locale: 'en' } }),
    await call('GET', '/api/secrets'),
  ]) {
    expect(r.status).toBe(422)
    expect(r.body).toEqual({ error: 'secretsUnreadable', message: expect.any(String) })
    expect(JSON.stringify(r.body)).not.toMatch(/xxx|ter2|secrets\.local/)
  }
  await writeFile(file, '{ not json')
  expect((await call('GET', '/api/secrets')).body.error).toBe('secretsUnreadable')
})

test('init creates a project in an empty folder', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-server-'))
  dirs.push(dir)
  const { call } = await serve(dir)
  expect((await call('GET', '/api/project')).body).toEqual({ project: null, plans: [] })
  const bad = await call('POST', '/api/project/init', { body: { name: 'Shop', baseUrl: 'foo' } })
  expect(bad.status).toBe(422)
  const body = { name: 'Shop', baseUrl: 'http://localhost:9' }
  expect((await call('POST', '/api/project/init', { body })).status).toBe(204)
  expect((await call('GET', '/api/project')).body.project.name).toBe('Shop')
  expect((await call('POST', '/api/project/init', { body })).body.error).toBe('exists')
})

test('init writes a secrets file outside the app, none in app mode', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-server-'))
  dirs.push(dir)
  const body = { name: 'Shop', baseUrl: 'http://localhost:9' }
  await (await serve(dir)).call('POST', '/api/project/init', { body })
  expect(existsSync(join(dir, 'allgreen', 'secrets.local.json'))).toBe(true)

  const { call } = await serveApp()
  const created = await mkdtemp(join(tmpdir(), 'allgreen-server-'))
  dirs.push(created)
  await call('POST', '/api/app/projects', { body: { dir: created, create: body } })
  await rm(join(created, 'allgreen'), { recursive: true }) // project.json lost: the page offers to create it again
  expect((await call('POST', '/api/project/init', { body })).status).toBe(204)
  expect(existsSync(join(created, 'allgreen', 'project.json'))).toBe(true)
  expect(existsSync(join(created, 'allgreen', 'secrets.local.json'))).toBe(false)
  expect(existsSync(join(created, 'allgreen', '.gitignore'))).toBe(false)
})

test('run errors are typed', async () => {
  const missing = await serve(await demoCopy({ secrets: false }))
  const r = await missing.call('POST', '/api/runs', { body: { locale: 'en' } })
  expect(r.status).toBe(422)
  expect(r.body).toMatchObject({ error: 'missingSecrets', names: ['PASSWORD'] })
  expect(
    (await missing.call('POST', '/api/runs', { body: { locale: 'en', plans: ['nope'] } })).status,
  ).toBe(404)

  const empty = await mkdtemp(join(tmpdir(), 'allgreen-nobrowsers-'))
  dirs.push(empty)
  const { call } = await serve(await demoCopy())
  const saved = process.env.PLAYWRIGHT_BROWSERS_PATH
  process.env.PLAYWRIGHT_BROWSERS_PATH = empty
  try {
    const started = await call('POST', '/api/runs', { body: { locale: 'en' } })
    expect(started.status).toBe(200)
    const second = await call('POST', '/api/runs', { body: { locale: 'en' } })
    expect(second.status).toBe(409)
    expect(second.body).toMatchObject({ error: 'runInProgress', runId: started.body.id })
    const listed = (await call('GET', '/api/runs')).body
    expect(listed[0]).toMatchObject({ id: started.body.id, status: 'running' })
    const done = await settle(call, started.body.id)
    expect(done.body).toMatchObject({
      status: 'failedToStart',
      error: { error: 'browsersMissing', browsers: ['chromium'] },
    })
  } finally {
    if (saved === undefined) delete process.env.PLAYWRIGHT_BROWSERS_PATH
    else process.env.PLAYWRIGHT_BROWSERS_PATH = saved
  }
})

test('a full run goes from running to done, and serves failure screenshots', async () => {
  const dir = await demoCopy({
    plans: {
      ambiguous: {
        steps: [
          { action: 'goto', path: '/shop.html' },
          { action: 'click', target: { by: 'role', role: 'button', name: 'Add to cart' } },
        ],
      },
    },
  })
  const { call, token } = await serve(dir)
  const good = await call('POST', '/api/runs', {
    body: { locale: 'en', plans: ['add-to-cart', 'checkout'] },
  })
  // the plans running are named, the sign-in plan first when the project has one
  expect((await call('GET', `/api/runs/${good.body.id}`)).body).toMatchObject({
    status: 'running',
    plans: expect.arrayContaining(['add-to-cart', 'checkout']),
  })
  const done = (await settle(call, good.body.id)).body
  expect(done).toMatchObject({ status: 'done', id: good.body.id, summary: { ok: true } })
  expect((await call('GET', '/api/runs')).body[0]).toMatchObject({
    id: good.body.id,
    status: 'done',
  })

  const bad = await call('POST', '/api/runs', { body: { locale: 'fr', plans: ['ambiguous'] } })
  const failed = (await settle(call, bad.body.id)).body
  const { screenshot: shot, trace } = failed.cells.find(
    (c: { plan: string }) => c.plan === 'ambiguous',
  ).failure
  const files = `/api/runs/${bad.body.id}/files`
  const png = await call('GET', `${files}/${shot}`)
  expect(png.status).toBe(200)
  expect(png.headers['content-type']).toBe('image/png')
  expect((await call('GET', `${files}/${trace}`)).headers['content-type']).toBe('application/zip')
  expect((await call('GET', `${files}/${shot}?token=${token}`, { token: false })).status).toBe(200)
  const other = (await serve(dir)).token
  expect((await call('GET', `${files}/${shot}?token=${other}`, { token: false })).status).toBe(403)
  // only the screenshots and traces the report names: never the signed-in session state or other run files
  const auth = await readdir(join(dir, '.allgreen', 'runs', bad.body.id, 'auth'))
  expect(auth.length).toBeGreaterThan(0)
  for (const path of [`auth/${auth[0]}`, 'result.json'])
    expect((await call('GET', `${files}/${path}`)).status, path).toBe(404)
  for (const path of [
    `${files}/../../secrets.local.json`,
    `${files}/..%2F..%2F..%2Fallgreen%2Fsecrets.local.json`,
    `${files}/%2e%2e/%2e%2e/%2e%2e/allgreen/secrets.local.json`,
    `${files}/%E0%A4%A`,
    `${files}/a%00b`,
    `/api/runs/nope/files/result.json`,
  ]) {
    const r = await call('GET', path)
    expect(r.status, path).toBe(404)
  }
  expect((await call('GET', '/api/runs/2020-01-01T00-00-00-000Z')).status).toBe(404)
  await mkdir(join(dir, '.allgreen', 'runs', '2020-01-01T00-00-00-000Z'))
  expect((await call('GET', '/api/runs/2020-01-01T00-00-00-000Z')).body).toEqual({
    status: 'interrupted',
  })
})

test('serves captures and videos named by the report only', async () => {
  const dir = await demoCopy({
    plans: {
      shot: {
        steps: [
          { action: 'goto', path: '/shop.html' },
          { action: 'screenshot', name: 'Shop' },
          { action: 'click', target: { by: 'role', role: 'button', name: 'Add to cart' } },
        ],
      },
    },
  })
  const { call } = await serve(dir)
  const good = await call('POST', '/api/runs', { body: { locale: 'en', plans: ['add-to-cart'] } })
  await settle(call, good.body.id)
  const bad = await call('POST', '/api/runs', { body: { locale: 'en', plans: ['shot'] } })
  const failed = (await settle(call, bad.body.id)).body
  const cell = failed.cells.find((c: { plan: string }) => c.plan === 'shot')
  const capture: string = cell.captures[0].path
  const video: string = cell.failure.video
  const files = `/api/runs/${bad.body.id}/files`
  const png = await call('GET', `${files}/${capture}`)
  expect(png.status).toBe(200)
  expect(png.headers['content-type']).toBe('image/webp')
  const webm = await call('GET', `${files}/${video}`)
  expect(webm.status).toBe(200)
  expect(webm.headers['content-type']).toBe('video/webm')
  expect(webm.headers['accept-ranges']).toBe('bytes')
  // players (Safari) fetch videos by byte range
  const part = await call('GET', `${files}/${video}`, { headers: { range: 'bytes=0-99' } })
  expect(part.status).toBe(206)
  expect(part.headers).toMatchObject({
    'content-range': expect.stringMatching(/^bytes 0-99\/\d+$/),
    'content-length': '100',
    'content-type': 'video/webm',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  const auth = await readdir(join(dir, '.allgreen', 'runs', bad.body.id, 'auth'))
  for (const path of [
    `${files}/auth/${auth[0]}`,
    `${files}/${capture.replace(/[^/]+$/, 'other.png')}`, // a file the report does not name
    `${files}/../${bad.body.id}/${capture}`,
    `${files}/${capture.split('/')[0]}/../../${bad.body.id}/${capture}`,
    `/api/runs/${good.body.id}/files/${capture}`, // named by another run's report only
  ])
    expect((await call('GET', path)).status, path).toBe(404)
})

test('a finished recording is kept for its plan until that plan acknowledges it', async () => {
  const dir = await demoCopy()
  const { call, recordingPage } = await serve(dir)
  const start = await call('POST', '/api/recording', { body: { path: '/', plan: 'checkout' } })
  expect(start.body).toMatchObject({ status: 'recording', plan: 'checkout' })
  expect((await call('POST', '/api/recording', { body: { path: '/', plan: 'x' } })).status).toBe(
    409,
  )
  expect((await call('GET', '/api/recording')).body.plan).toBe('checkout')
  await recordingPage()?.getByRole('link', { name: 'Shop' }).click()
  await expect.poll(async () => (await call('GET', '/api/recording')).body.steps?.length).toBe(2)
  const first = await call('POST', '/api/recording/finish')
  expect(first.body).toMatchObject({
    plan: 'checkout',
    steps: [{ action: 'goto' }, { action: 'click' }],
  })
  // the answer may never reach the editor: the result waits, and a second finish gets it again
  expect((await call('GET', '/api/recording')).body).toEqual({
    status: 'finished',
    plan: 'checkout',
  })
  expect((await call('POST', '/api/recording/finish')).body).toEqual(first.body)
  expect((await call('POST', '/api/recording/ack', { body: { plan: 'other' } })).status).toBe(204)
  expect((await call('GET', '/api/recording')).body.status).toBe('finished')
  await call('POST', '/api/recording/ack', { body: { plan: 'checkout' } })
  expect((await call('GET', '/api/recording')).body).toEqual({ status: 'idle' })
  expect((await call('POST', '/api/recording/finish')).body.error).toBe('noRecording')
})

test('deleting a plan drops its recording, so another plan can record', async () => {
  const dir = await demoCopy()
  const { call } = await serve(dir)
  await call('POST', '/api/recording', { body: { path: '/', plan: 'add-to-cart' } })
  expect((await call('POST', '/api/recording/finish')).body.plan).toBe('add-to-cart')
  expect((await call('DELETE', '/api/plans/add-to-cart')).status).toBe(204)
  expect((await call('GET', '/api/recording')).body).toEqual({ status: 'idle' })
  // a session still open for a deleted plan is closed too
  await call('POST', '/api/recording', { body: { path: '/', plan: 'checkout' } })
  expect((await call('DELETE', '/api/plans/checkout')).status).toBe(204)
  expect((await call('GET', '/api/recording')).body).toEqual({ status: 'idle' })
  const next = await call('POST', '/api/recording', { body: { path: '/', plan: 'login' } })
  expect(next.body).toMatchObject({ status: 'recording', plan: 'login' })
})

/** A server in app mode on a temp data folder, with a keyring in memory. */
async function serveApp(keyring?: Keyring, browsers?: BrowserTools) {
  const dataDir = await mkdtemp(join(tmpdir(), 'allgreen-data-'))
  dirs.push(dataDir)
  const entries = new Map<string, string>()
  keyring ??= {
    get: async (a) => entries.get(a),
    set: async (a, v) => void entries.set(a, v),
    delete: async (a) => void entries.delete(a),
  }
  const s = await serve({ app: { dataDir, keyring, browsers } })
  // a page that shows the project last opened through `call`, as the UI does
  let shown: string | undefined
  const call: typeof s.call = async (method, path, opts = {}) => {
    const app = path.startsWith('/api/app')
    const header = !app &&
      shown !== undefined && { 'x-allgreen-project': encodeURIComponent(shown) }
    const r = await s.call(method, path, { ...opts, headers: { ...header, ...opts.headers } })
    if (app && r.body && typeof r.body === 'object' && 'open' in r.body) shown = r.body.open?.dir
    return r
  }
  return { ...s, call, dataDir }
}

test('app mode: add then open a project, without writing in its folder', async () => {
  const a = await realpath(await demoCopy({ secrets: false }))
  const { call } = await serveApp()
  expect((await call('GET', '/api/app')).body).toEqual({ open: null })
  const relative = await call('POST', '/api/app/projects', { body: { dir: 'shop' } })
  expect(relative.status).toBe(422)
  expect(relative.body).toMatchObject({ error: 'invalid', issues: [{ path: 'dir' }] })
  const empty = await mkdtemp(join(tmpdir(), 'allgreen-empty-'))
  dirs.push(empty)
  const refused = await call('POST', '/api/app/projects', { body: { dir: empty } })
  expect(refused.status).toBe(422)
  expect(refused.body).toMatchObject({ error: 'projectRefused' })
  expect(refused.body.message).toContain('not an Allgreen project')

  const added = await call('POST', '/api/app/projects', { body: { dir: a } })
  expect(added.status, JSON.stringify(added.body)).toBe(200)
  expect(added.body).toEqual({ open: { dir: a, name: 'Demo shop' } })
  expect((await call('GET', '/api/app')).body).toEqual({ open: { dir: a, name: 'Demo shop' } })
  expect((await call('GET', '/api/project')).body.project.name).toBe('Demo shop')
  expect((await call('GET', '/api/app/projects')).body).toMatchObject([{ dir: a, status: 'ok' }])
  expect((await call('PUT', '/api/secrets/PASSWORD', { body: { value: PASSWORD } })).status).toBe(
    204,
  )
  expect((await call('GET', '/api/secrets')).body).toMatchObject([{ name: 'PASSWORD', set: true }])

  const created = join(empty, 'new')
  const made = await call('POST', '/api/app/projects', {
    body: { dir: created, create: { name: 'New', baseUrl: site.url } },
  })
  expect(made.body).toEqual({ open: { dir: await realpath(created), name: 'New' } })
  expect((await call('POST', '/api/app/open', { body: { dir: a } })).body.open.dir).toBe(a)
  expect(existsSync(join(a, '.allgreen'))).toBe(false)
  expect(existsSync(join(a, 'allgreen', 'secrets.local.json'))).toBe(false)
})

test('app routes are not served outside app mode', async () => {
  const { call } = await serve(await demoCopy())
  expect((await call('GET', '/api/app')).status).toBe(404)
  expect((await call('POST', '/api/app/open', { body: { dir: '/x' } })).status).toBe(404)
})

test('without a project open, project routes answer 409 noProjectOpen', async () => {
  const { call } = await serveApp()
  for (const [method, path] of [
    ['GET', '/api/project'],
    ['POST', '/api/plans'],
    ['GET', '/api/runs'],
    ['GET', '/api/runs/x/files/a.png'],
  ] as const) {
    const r = await call(method, path, method === 'POST' ? { body: {} } : {})
    expect(r.status, path).toBe(409)
    expect(r.body.error, path).toBe('noProjectOpen')
  }
  expect((await call('GET', '/api/nope')).status).toBe(404)
})

test('open is refused while a run is going', async () => {
  const [a, b] = [await realpath(await demoCopy()), await realpath(await demoCopy())]
  const { call } = await serveApp()
  await call('POST', '/api/app/projects', { body: { dir: b } })
  await call('POST', '/api/app/projects', { body: { dir: a } })
  await call('PUT', '/api/secrets/PASSWORD', { body: { value: PASSWORD } })
  const run = await call('POST', '/api/runs', { body: { locale: 'en', plans: ['login'] } })
  expect(run.status, JSON.stringify(run.body)).toBe(200)
  for (const [path, body] of [
    ['/api/app/open', { dir: b }],
    ['/api/app/relocate', { from: a, to: b }],
    ['/api/app/remove', { dir: a, deleteData: false }],
  ] as const) {
    const r = await call('POST', path, { body })
    expect(r.status, path).toBe(409)
    expect(r.body, path).toMatchObject({ error: 'runInProgress', runId: run.body.id })
  }
  expect((await call('GET', '/api/app')).body.open.dir).toBe(a)
  expect((await settle(call, run.body.id)).body).toMatchObject({
    status: 'done',
    summary: { ok: true },
  })
  // removing the open project closes it
  expect(
    (await call('POST', '/api/app/remove', { body: { dir: a, deleteData: false } })).body,
  ).toEqual({ open: null })
  expect((await call('GET', '/api/project')).body.error).toBe('noProjectOpen')
})

test('stopping a run answers once it has ended, interrupted', async () => {
  const { call } = await serve(await demoCopy())
  const run = await call('POST', '/api/runs', { body: { locale: 'en' } })
  expect(run.status, JSON.stringify(run.body)).toBe(200)
  expect((await call('POST', `/api/runs/${run.body.id}/stop`)).status).toBe(204)
  expect((await call('GET', `/api/runs/${run.body.id}`)).body).toEqual({ status: 'interrupted' })
  // stopping a run that is not going does nothing
  expect((await call('POST', `/api/runs/${run.body.id}/stop`)).status).toBe(204)
})

test("a run's files are no longer served once another project is open", async () => {
  const plans = {
    ambiguous: {
      steps: [
        { action: 'goto', path: '/shop.html' },
        { action: 'click', target: { by: 'role', role: 'button', name: 'Add to cart' } },
      ],
    },
  }
  const [a, b] = [await demoCopy({ plans }), await demoCopy()]
  const { call } = await serveApp()
  await call('POST', '/api/app/projects', { body: { dir: a } })
  await call('PUT', '/api/secrets/PASSWORD', { body: { value: PASSWORD } })
  const bad = await call('POST', '/api/runs', { body: { locale: 'en', plans: ['ambiguous'] } })
  const failed = (await settle(call, bad.body.id)).body
  const shot = failed.cells.find((c: { plan: string }) => c.plan === 'ambiguous').failure.screenshot
  const file = `/api/runs/${bad.body.id}/files/${shot}`
  expect((await call('GET', file)).status).toBe(200)
  await call('POST', '/api/app/open', { body: { dir: b } })
  expect((await call('GET', file)).status).toBe(404)
  await call('POST', '/api/app/open', { body: { dir: a } })
  expect((await call('GET', file)).status).toBe(200)
})

test('trace route refuses paths outside the run and is app-only', async () => {
  const plans = {
    ambiguous: {
      steps: [
        { action: 'goto', path: '/shop.html' },
        { action: 'click', target: { by: 'role', role: 'button', name: 'Add to cart' } },
      ],
    },
  }
  const failedRun = async (call: Awaited<ReturnType<typeof serve>>['call']) => {
    const run = await call('POST', '/api/runs', { body: { locale: 'en', plans: ['ambiguous'] } })
    const done = (await settle(call, run.body.id)).body
    const { trace, screenshot } = done.cells.find(
      (c: { plan: string }) => c.plan === 'ambiguous',
    ).failure
    return { id: run.body.id as string, trace: trace as string, screenshot: screenshot as string }
  }
  // outside the app there is no such route, even for a file the report names
  const cli = await serve(await demoCopy({ plans }))
  const own = await failedRun(cli.call)
  const refusedHere = await cli.call('POST', `/api/runs/${own.id}/trace`, {
    body: { file: own.trace },
  })
  expect(refusedHere.status).toBe(404)

  const { call } = await serveApp()
  await call('POST', '/api/app/projects', { body: { dir: await demoCopy({ plans }) } })
  await call('PUT', '/api/secrets/PASSWORD', { body: { value: PASSWORD } })
  const run = await failedRun(call)
  const trace = (file: unknown, id = run.id) =>
    call('POST', `/api/runs/${id}/trace`, { body: { file } })
  for (const file of [
    run.screenshot, // named by the report, but not a trace
    'result.json',
    '../../allgreen/project.json',
    `../${run.id}/${run.trace}`,
    run.trace.replace(/[^/]+$/, 'other.zip'),
  ])
    expect((await trace(file)).status, file).toBe(404)
  expect((await trace(run.trace, 'nope')).status).toBe(404)
  expect((await trace(7)).status).toBe(400)
})

test('a run asked for just before a switch does not start in the closed project', async () => {
  const [a, b] = [await realpath(await demoCopy()), await realpath(await demoCopy())]
  const { call, port, token, dataDir } = await serveApp()
  await call('POST', '/api/app/projects', { body: { dir: a } })
  await call('PUT', '/api/secrets/PASSWORD', { body: { value: PASSWORD } })
  const payload = JSON.stringify({ locale: 'en', plans: ['login'] })
  // the run request's body arrives only after B is open
  const slow = new Promise<{ status: number; body: string }>((resolve, reject) => {
    const req = request(
      {
        host: '127.0.0.1',
        port,
        method: 'POST',
        path: '/api/runs',
        headers: {
          'x-allgreen-token': token,
          'x-allgreen-project': encodeURIComponent(a),
          'content-type': 'application/json',
          'content-length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        let body = ''
        res.on('data', (c: Buffer) => (body += c.toString()))
        res.on('end', () => resolve({ status: res.statusCode ?? 0, body }))
      },
    )
    req.on('error', reject)
    req.write(payload.slice(0, 5))
    void call('POST', '/api/app/open', { body: { dir: b } }).then(
      () => req.end(payload.slice(5)),
      reject,
    )
  })
  const r = await slow
  expect(r.status, r.body).toBe(409)
  expect(JSON.parse(r.body).error).toBe('projectChanged')
  expect((await call('GET', '/api/app')).body.open.dir).toBe(b)
  expect((await call('GET', '/api/runs')).body).toEqual([])
  await new Promise((resolve) => setTimeout(resolve, 500))
  expect(existsSync(join(dataDir, 'projects', projectKey(a), 'runs'))).toBe(false)
})

test('a page still showing a project switched away from in another tab acts on nothing', async () => {
  const [a, b] = [await realpath(await demoCopy()), await realpath(await demoCopy())]
  const { call } = await serveApp()
  await call('POST', '/api/app/projects', { body: { dir: b } })
  await call('POST', '/api/app/projects', { body: { dir: a } }) // the page shows A
  const other = await call('POST', '/api/app/open', { body: { dir: b } }) // another tab opens B
  expect(other.body.open.dir).toBe(b)
  const page = (dir: string) => ({ headers: { 'x-allgreen-project': encodeURIComponent(dir) } })
  for (const opts of [page(a), { headers: { 'x-allgreen-project': '' } }]) {
    const r = await call('DELETE', '/api/plans/add-to-cart', opts)
    expect(r.status).toBe(409)
    expect(r.body.error).toBe('projectChanged')
  }
  expect(existsSync(join(b, 'allgreen', 'plans', 'add-to-cart.json'))).toBe(true)
  expect((await call('GET', '/api/project', page(b))).status).toBe(200)
})

test('a failing keychain on relocate or remove never echoes its message', async () => {
  const SECRET = 'fake-keychain-value-123'
  const [a, c] = [await realpath(await demoCopy()), await realpath(await demoCopy())]
  const fail = async () => Promise.reject(new Error(`cannot store ${SECRET}`))
  const keyring: Keyring = {
    get: async (account) =>
      account === projectKey(a) ? JSON.stringify({ PASSWORD: SECRET }) : undefined,
    set: fail,
    delete: fail,
  }
  const errors = vi.spyOn(console, 'error')
  try {
    const { call } = await serveApp(keyring)
    await call('POST', '/api/app/projects', { body: { dir: a } })
    const moved = await call('POST', '/api/app/relocate', { body: { from: a, to: c } })
    expect(moved.status).toBe(422)
    expect(moved.body.error).toBe('keychainUnavailable')
    expect((await call('GET', '/api/app')).body.open.dir).toBe(a) // rolled back, still open
    const removed = await call('POST', '/api/app/remove', { body: { dir: a, deleteData: true } })
    expect(removed.status).toBe(422)
    expect(removed.body.error).toBe('keychainUnavailable')
    for (const res of [moved, removed]) expect(JSON.stringify(res.body)).not.toContain(SECRET)
    expect(JSON.stringify(errors.mock.calls)).not.toContain(SECRET)
  } finally {
    errors.mockRestore()
  }
})

test('app mode: browsers go missing, installing, ready, or failed with a cause', async () => {
  let installed = false
  let release!: (e?: Error) => void
  const fake: BrowserTools = {
    status: async () => [{ name: 'Chromium', dir: '/x', installed }],
    install: async ({ onProgress }) => {
      onProgress({ name: 'Chromium', percent: 40 })
      await new Promise<void>((resolve, reject) => (release = (e) => (e ? reject(e) : resolve())))
      installed = true
    },
  }
  const { call } = await serveApp(undefined, fake)
  expect((await call('GET', '/api/app/browsers')).body).toEqual({
    state: 'missing',
    missing: ['Chromium'],
  })
  expect((await call('POST', '/api/app/browsers/install')).status).toBe(202)
  expect((await call('POST', '/api/app/browsers/install')).body).toMatchObject({
    error: 'installInProgress',
  })
  expect((await call('POST', '/api/runs', { body: { locale: 'en' } })).body).toMatchObject({
    error: 'installInProgress',
  })
  expect((await call('GET', '/api/app/browsers')).body).toMatchObject({
    state: 'installing',
    progress: { name: 'Chromium', percent: 40 },
  })
  const { BrowserInstallError } = await import('../src/core/browsers.js')
  release(new BrowserInstallError('disk', ['ENOSPC']))
  await vi.waitFor(async () =>
    expect((await call('GET', '/api/app/browsers')).body).toEqual({
      state: 'failed',
      missing: [],
      failure: { cause: 'disk', tail: ['ENOSPC'] },
    }),
  )
  await call('POST', '/api/app/browsers/install')
  release()
  await vi.waitFor(async () =>
    // ready also lists the browsers installed and Playwright's version
    expect((await call('GET', '/api/app/browsers')).body).toMatchObject({
      state: 'ready',
      missing: [],
    }),
  )
})

test('app mode: closing the server stops a browsers install and its workers', async () => {
  const { browserStatus, installBrowsers } = await import('../src/core/browsers.js')
  const cli = fileURLToPath(new URL('fixtures/fake-install.mjs', import.meta.url))
  const pidFile = join(await mkdtemp(join(tmpdir(), 'allgreen-install-')), 'pids')
  dirs.push(dirname(pidFile))
  const env = {
    ...process.env,
    PLAYWRIGHT_BROWSERS_PATH: dirname(pidFile),
    FAKE_INSTALL_HANG: pidFile,
  }
  const s = await serveApp(undefined, {
    status: browserStatus,
    install: (o) => installBrowsers({ ...o, cli, env }),
  })
  expect((await s.call('POST', '/api/app/browsers/install')).status).toBe(202)
  const pids = await vi.waitFor(
    async () => {
      const read = (await readFile(pidFile, 'utf8')).split(' ').map(Number)
      expect(read).toHaveLength(2)
      return read
    },
    { timeout: 10_000 },
  )
  const alive = (pid: number) => {
    try {
      process.kill(pid, 0)
      return true
    } catch {
      return false
    }
  }
  expect(pids.map(alive)).toEqual([true, true])
  closers.splice(closers.indexOf(s.close), 1)
  await s.close()
  await vi.waitFor(() => expect(pids.map(alive)).toEqual([false, false]), { timeout: 10_000 })
})

test('the default browsers cache is fully installed', async () => {
  const { browserStatus } = await import('../src/core/browsers.js')
  const status = await browserStatus()
  expect(status.every((p) => p.installed)).toBe(true)
})
