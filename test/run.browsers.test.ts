import {
  cp,
  mkdtemp,
  readdir,
  readFile,
  realpath,
  rm,
  rmdir,
  stat,
  symlink,
  unlink,
  writeFile,
} from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { createServer } from 'node:net'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { afterAll, beforeAll, expect, test } from 'vitest'
import {
  BrowsersMissingError,
  MissingSecretsError,
  newRunId,
  RunAbortedError,
  runProject,
  type LiveUpdate,
} from '../src/core/run.js'
import { runRegistry } from '../src/core/run-registry.js'
import type { Project } from '../src/core/schema.js'
import { appStore, fileStore, projectKey, type Keyring } from '../src/core/store.js'
import { alive, descendants } from './helpers/processes.js'
import { FLAKY_PATH, serveDemo } from './helpers/serve-demo.js'

const DEMO = fileURLToPath(new URL('../demo/allgreen/', import.meta.url))
const PASSWORD = 'allgreen-demo'
const CHROMIUM_DESKTOP = { browsers: ['chromium'], devices: ['Desktop'] } satisfies Partial<Project>

let server: Awaited<ReturnType<typeof serveDemo>>
const dirs: string[] = []
beforeAll(async () => {
  server = await serveDemo()
})
afterAll(async () => {
  await server.close()
  await Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })))
})

/** Copies the demo project to a temp dir outside the repo (so @playwright/test cannot resolve from it by chance). */
async function demoCopy(
  opts: {
    project?: Partial<Project>
    secrets?: Record<string, string> | null
    plans?: Record<string, unknown>
  } = {},
) {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-run-'))
  dirs.push(dir)
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (src) => !src.endsWith('secrets.local.json'),
  }) // a git-ignored local file must not leak in
  const file = join(dir, 'allgreen', 'project.json')
  const project = {
    ...JSON.parse(await readFile(file, 'utf8')),
    baseUrl: server.url,
    ...opts.project,
  }
  await writeFile(file, JSON.stringify(project))
  if (opts.secrets !== null)
    await writeFile(
      join(dir, 'allgreen', 'secrets.local.json'),
      JSON.stringify(opts.secrets ?? { PASSWORD }),
    )
  for (const [slug, plan] of Object.entries(opts.plans ?? {}))
    await writeFile(
      join(dir, 'allgreen', 'plans', `${slug}.json`),
      JSON.stringify({ version: 1, name: slug, ...(plan as object) }),
    )
  return dir
}

const cell = (
  r: Awaited<ReturnType<typeof runProject>>,
  plan: string,
  browser = 'chromium',
  device = 'Desktop',
) => r.cells.find((c) => c.plan === plan && c.browser === browser && c.device === device)

async function closedPort(): Promise<number> {
  const s = createServer()
  await new Promise<void>((resolve) => s.listen(0, '127.0.0.1', resolve))
  const { port } = s.address() as { port: number }
  await new Promise((resolve) => s.close(resolve))
  return port
}

test('the demo project passes on every supported pair', async () => {
  const dir = await demoCopy()
  const r = await runProject(fileStore(dir))
  expect(
    r.cells.filter((c) => c.status !== 'passed' && c.status !== 'notApplicable'),
    JSON.stringify(r.cells, null, 2),
  ).toEqual([])
  expect(r.summary.ok).toBe(true)
  for (const plan of ['add-to-cart', 'checkout', 'login']) {
    expect(cell(r, plan, 'firefox', 'iPhone 15')?.status).toBe('notApplicable')
    expect(r.cells.filter((c) => c.plan === plan && c.status === 'passed')).toHaveLength(5)
  }
  expect(
    JSON.parse(await readFile(join(dir, '.allgreen', 'runs', r.id, 'result.json'), 'utf8')),
  ).toEqual(r)
})

test('ambiguous target yields readable failure', async () => {
  const dir = await demoCopy({
    project: CHROMIUM_DESKTOP,
    plans: {
      ambiguous: {
        steps: [
          { action: 'goto', path: '/shop.html' },
          { action: 'click', target: { by: 'role', role: 'button', name: 'Add to cart' } },
        ],
      },
    },
  })
  const live: LiveUpdate[] = []
  const r = await runProject(fileStore(dir), { plans: ['ambiguous'], onLive: (u) => live.push(u) })
  const c = cell(r, 'ambiguous')
  // told as it went: each step started, then how it ended, every result counted
  const all = live.flatMap((u) => (u.line?.plan === 'ambiguous' ? [u.line] : []))
  // each step comes twice: when it starts, then with how long it took
  expect(all.filter((l) => l.kind === 'step' && l.ms !== undefined)).toHaveLength(4) // two steps, tried twice: the failing one ends too
  const mine = all.filter((l) => l.kind !== 'step' || l.ms === undefined)
  // one more try after the first failure (the default), then the end
  expect(mine.map((l) => (l.kind === 'step' ? l.step : l.kind))).toEqual([
    0,
    1,
    'retry',
    0,
    1,
    'failed',
  ])
  expect(mine[1]).toMatchObject({ kind: 'step', steps: 2, browser: 'chromium', device: 'Desktop' })
  expect(mine.at(-1)?.kind).toBe('failed')
  expect(mine.at(-1)).toMatchObject({ ms: expect.any(Number) })
  expect(live.at(-1)?.progress).toEqual({ done: 2, total: 2 }) // the login plan, then this one
  expect(c?.status).toBe('failed')
  expect(c?.failure).toMatchObject({ code: 'ambiguous', params: { count: 3 }, stepIndex: 1 })
  expect(c?.failure?.screenshot).toBeDefined()
  expect(existsSync(join(dir, '.allgreen', 'runs', r.id, c?.failure?.screenshot ?? ''))).toBe(true)
  expect(existsSync(join(dir, '.allgreen', 'runs', r.id, c?.failure?.trace ?? ''))).toBe(true)
  expect(r.summary.ok).toBe(false)
})

const ADD_TO_CART = JSON.parse(await readFile(join(DEMO, 'plans', 'add-to-cart.json'), 'utf8')) as {
  steps: unknown[]
}

test('a screenshot step adds a capture to the passed cell', async () => {
  const dir = await demoCopy({
    project: CHROMIUM_DESKTOP,
    plans: { cart: { steps: [...ADD_TO_CART.steps, { action: 'screenshot', name: 'Cart' }] } },
  })
  const r = await runProject(fileStore(dir), { plans: ['cart'] })
  const c = cell(r, 'cart')
  expect(c?.status, JSON.stringify(c)).toBe('passed')
  expect(c?.captures).toEqual([{ stepIndex: 4, name: 'Cart', path: expect.any(String) }])
  const shot = await readFile(join(dir, '.allgreen', 'runs', r.id, c?.captures?.[0]?.path ?? ''))
  expect(shot.subarray(8, 12).toString()).toBe('WEBP')
})

test('everyStep keeps a screenshot after each step', async () => {
  const dir = await demoCopy({
    project: CHROMIUM_DESKTOP,
    plans: { cart: { steps: ADD_TO_CART.steps } },
  })
  const r = await runProject(fileStore(dir), { plans: ['cart'], everyStep: true })
  const c = cell(r, 'cart')
  expect(c?.status, JSON.stringify(c)).toBe('passed')
  expect(c?.captures?.map((x) => [x.stepIndex, x.kind])).toEqual(
    ADD_TO_CART.steps.map((_, i) => [i, 'step']),
  )
  for (const x of c?.captures ?? [])
    expect(existsSync(join(dir, '.allgreen', 'runs', r.id, x.path))).toBe(true)
})

test('captures taken before a failure are kept', async () => {
  const dir = await demoCopy({
    project: CHROMIUM_DESKTOP,
    plans: {
      shot: {
        steps: [
          { action: 'goto', path: '/shop.html' },
          { action: 'screenshot', name: 'Shop' },
          { action: 'click', target: { by: 'role', role: 'button', name: 'Add to cart' } },
          { action: 'screenshot', name: 'Never' },
        ],
      },
    },
  })
  const r = await runProject(fileStore(dir), { plans: ['shot'] })
  const c = cell(r, 'shot')
  expect(c?.status).toBe('failed')
  expect(c?.failure?.stepIndex).toBe(2)
  expect(c?.captures?.map((x) => x.name)).toEqual(['Shop'])
  expect(c?.failure?.video).toMatch(/\.webm$/)
  expect(
    (await stat(join(dir, '.allgreen', 'runs', r.id, c?.failure?.video ?? ''))).size,
  ).toBeGreaterThan(0)
})

test('capture names are data, not code or paths', async () => {
  const name = '../x "hi" `${process.exit(1)}` à l\'œil'
  const dir = await demoCopy({
    project: CHROMIUM_DESKTOP,
    plans: {
      names: {
        steps: [
          { action: 'goto', path: '/' },
          { action: 'screenshot', name },
          { action: 'screenshot', name },
        ],
      },
    },
  })
  const r = await runProject(fileStore(dir), { plans: ['names'] })
  const c = cell(r, 'names')
  expect(c?.status, JSON.stringify(c)).toBe('passed')
  expect(c?.captures?.map((x) => [x.stepIndex, x.name])).toEqual([
    [1, name],
    [2, name],
  ])
  const artifacts = join(dir, '.allgreen', 'runs', r.id, 'artifacts')
  for (const x of c?.captures ?? []) {
    const file = resolve(dir, '.allgreen', 'runs', r.id, x.path)
    expect(file.startsWith(artifacts)).toBe(true)
    expect(existsSync(file)).toBe(true)
  }
  const pngs = (await readdir(dir, { recursive: true, withFileTypes: true }))
    .filter((e) => e.isFile() && /\.(png|webp)$/.test(e.name))
    .map((e) => join(e.parentPath, e.name))
  expect(
    pngs.every((f) => f.startsWith(artifacts)),
    pngs.join('\n'),
  ).toBe(true)
})

test('a capture name never reaches a file name, and its secrets are redacted', async () => {
  const dir = await demoCopy({
    project: CHROMIUM_DESKTOP,
    secrets: { PASSWORD, TOKEN: 's3cret' },
    plans: {
      secret: {
        steps: [
          { action: 'goto', path: '/' },
          { action: 'screenshot', name: 'x s3cret' },
        ],
      },
    },
  })
  const r = await runProject(fileStore(dir), { plans: ['secret'] })
  const c = cell(r, 'secret')
  expect(c?.status, JSON.stringify(c)).toBe('passed')
  expect(c?.captures).toEqual([{ stepIndex: 1, name: 'x ••••', path: expect.any(String) }])
  expect(basename(c?.captures?.[0]?.path ?? '')).not.toMatch(/x|s3cret/)
  expect(JSON.stringify(c)).not.toContain('s3cret')
  const runDir = join(dir, '.allgreen', 'runs', r.id)
  const pngs = (await readdir(runDir, { recursive: true, withFileTypes: true })).filter(
    (e) => e.isFile() && e.name.endsWith('.webp'),
  )
  expect(pngs.map((e) => e.name)).toEqual([basename(c?.captures?.[0]?.path ?? '')]) // one file per capture
})

test('unreachable site yields siteUnreachable, with a video in every browser', async () => {
  const baseUrl = `http://127.0.0.1:${await closedPort()}`
  const r = await runProject(
    fileStore(
      await demoCopy({
        project: { browsers: ['chromium', 'firefox', 'webkit'], devices: ['Desktop'], baseUrl },
      }),
    ),
  )
  for (const browser of ['chromium', 'firefox', 'webkit']) {
    expect(cell(r, 'login', browser)?.status).toBe('failed')
    expect(cell(r, 'login', browser)?.failure).toMatchObject({
      code: 'siteUnreachable',
      params: { url: `${baseUrl}/login.html` },
      stepIndex: 0,
      video: expect.stringMatching(/\.webm$/), // every browser records its failed try
    })
  }
})

test('a failing login plan leaves the other plans notRun', async () => {
  const r = await runProject(
    fileStore(await demoCopy({ project: CHROMIUM_DESKTOP, secrets: { PASSWORD: 'wrong' } })),
  )
  expect(cell(r, 'login')?.status).toBe('failed')
  expect(cell(r, 'add-to-cart')?.status).toBe('notRun')
  expect(cell(r, 'checkout')?.status).toBe('notRun')
  expect(r.summary).toMatchObject({ failed: 1, notRun: 2, ok: false })
})

test('a step that passes on retry is flaky and keeps the run ok', async () => {
  const dir = await demoCopy({
    project: CHROMIUM_DESKTOP,
    plans: {
      flaky: {
        steps: [
          { action: 'goto', path: `${FLAKY_PATH}?key=${randomUUID()}` },
          { action: 'expectVisible', target: { by: 'role', role: 'button', name: 'Continue' } },
        ],
      },
    },
  })
  const project = JSON.parse(await readFile(join(dir, 'allgreen', 'project.json'), 'utf8'))
  delete project.loginPlan
  await writeFile(join(dir, 'allgreen', 'project.json'), JSON.stringify(project))
  const kinds: string[] = []
  const r = await runProject(fileStore(dir), {
    plans: ['flaky'],
    onLive: ({ line }) => line && line.kind !== 'step' && kinds.push(line.kind),
  })
  expect(kinds).toEqual(['retry', 'passed'])
  expect(cell(r, 'flaky')?.status).toBe('flaky')
  expect(r.summary).toMatchObject({ flaky: 1, ok: true })
})

test('a missing secret throws before anything is generated', async () => {
  const dir = await demoCopy({ secrets: null })
  await expect(runProject(fileStore(dir))).rejects.toThrow(MissingSecretsError)
  await expect(runProject(fileStore(dir))).rejects.toMatchObject({ names: ['PASSWORD'] })
  expect(existsSync(join(dir, '.allgreen'))).toBe(false)
})

test('a run keeps the plans that ran, secrets hidden', async () => {
  const dir = await demoCopy({
    project: CHROMIUM_DESKTOP,
    secrets: { PASSWORD, TOKEN: 's3cret' },
    plans: {
      kept: {
        steps: [
          { action: 'goto', path: '/' },
          { action: 'screenshot', name: 'x s3cret {{PASSWORD}}' },
        ],
      },
    },
  })
  const r = await runProject(fileStore(dir), { plans: ['kept'] })
  expect(r.plans?.map((p) => p.slug)).toContain('kept')
  expect(r.plans?.find((p) => p.slug === 'kept')?.steps).toEqual([
    { action: 'goto', path: '/' },
    { action: 'screenshot', name: 'x •••• {{PASSWORD}}' },
  ])
  const onDisk = await readFile(join(dir, '.allgreen', 'runs', r.id, 'result.json'), 'utf8')
  expect(onDisk).not.toContain('s3cret')
  expect(onDisk).not.toContain(PASSWORD)
})

test('a failed fill with a secret keeps the secret value out of result.json', async () => {
  const dir = await demoCopy({
    project: CHROMIUM_DESKTOP,
    plans: {
      leak: {
        steps: [
          { action: 'goto', path: '/login.html' },
          {
            action: 'fill',
            target: { by: 'role', role: 'button', name: 'Sign in' },
            value: '{{PASSWORD}}',
          },
        ],
      },
    },
  })
  const r = await runProject(fileStore(dir), { plans: ['leak'] })
  expect(cell(r, 'leak')?.status).toBe('failed')
  expect(cell(r, 'leak')?.failure?.stepIndex).toBe(1)
  expect(cell(r, 'leak')?.failure?.raw).toContain('fill("••••")') // Playwright's call log prints the filled value
  expect(JSON.stringify(r)).not.toContain(PASSWORD)
  // Every file written outside Playwright's artifacts (traces keep typed values by design, see README).
  const runDir = join(dir, '.allgreen', 'runs', r.id)
  const files = (await readdir(runDir, { recursive: true, withFileTypes: true })).filter((e) =>
    e.isFile(),
  )
  const written = files
    .map((e) => join(e.parentPath, e.name))
    .filter((f) => !f.startsWith(join(runDir, 'artifacts')))
  expect(written).toContain(join(runDir, 'result.json'))
  for (const f of written) expect(await readFile(f, 'utf8'), f).not.toContain(PASSWORD)
})

test('selecting plans still runs the login plan first', async () => {
  const r = await runProject(fileStore(await demoCopy({ project: CHROMIUM_DESKTOP })), {
    plans: ['checkout'],
  })
  expect(cell(r, 'login')?.status).toBe('passed')
  expect(cell(r, 'checkout')?.status).toBe('passed')
  expect(cell(r, 'add-to-cart')).toBeUndefined()
})

test('a project reached through a symlink still maps its results (macOS temp dirs)', async () => {
  const real = await demoCopy({ project: CHROMIUM_DESKTOP })
  const link = `${real}-link`
  await symlink(real, link, 'junction')
  dirs.push(link)
  const r = await runProject(fileStore(link), { plans: ['login'] })
  expect(cell(r, 'login')?.status).toBe('passed')
})

test('missing browser executables throw BrowsersMissingError naming the browser', async () => {
  const empty = await mkdtemp(join(tmpdir(), 'allgreen-nobrowsers-'))
  dirs.push(empty)
  const dir = await demoCopy({ project: { browsers: ['firefox'], devices: ['Desktop'] } })
  const saved = process.env.PLAYWRIGHT_BROWSERS_PATH
  process.env.PLAYWRIGHT_BROWSERS_PATH = empty
  try {
    await expect(runProject(fileStore(dir))).rejects.toMatchObject({
      name: 'BrowsersMissingError',
      browsers: ['firefox'],
    })
    await expect(runProject(fileStore(dir))).rejects.toThrow(BrowsersMissingError)
  } finally {
    if (saved === undefined) delete process.env.PLAYWRIGHT_BROWSERS_PATH
    else process.env.PLAYWRIGHT_BROWSERS_PATH = saved
  }
})

test('missing ffmpeg is reported like a missing browser', async () => {
  // Playwright's browsers folder with everything but ffmpeg (video needs it in every browser).
  const exe = chromium.executablePath().split(sep)
  const real = exe
    .slice(
      0,
      exe.findIndex((s) => s.startsWith('chromium')),
    )
    .join(sep)
  const partial = await mkdtemp(join(tmpdir(), 'allgreen-noffmpeg-'))
  const links: string[] = []
  const saved = process.env.PLAYWRIGHT_BROWSERS_PATH
  try {
    // junction: no admin on Windows, but it only points to a folder (the loose files are not needed)
    for (const e of await readdir(real, { withFileTypes: true }))
      if (e.isDirectory() && !e.name.startsWith('ffmpeg')) {
        const link = join(partial, e.name)
        await symlink(join(real, e.name), link, 'junction')
        links.push(link)
      }
    const dir = await demoCopy({ project: CHROMIUM_DESKTOP })
    process.env.PLAYWRIGHT_BROWSERS_PATH = partial
    await expect(runProject(fileStore(dir), { plans: ['login'] })).rejects.toMatchObject({
      name: 'BrowsersMissingError',
      browsers: ['chromium'],
    })
  } finally {
    if (saved === undefined) delete process.env.PLAYWRIGHT_BROWSERS_PATH
    else process.env.PLAYWRIGHT_BROWSERS_PATH = saved
    // the links only, never a recursive delete through them into the real browsers folder
    for (const link of links) await unlink(link)
    await rmdir(partial)
  }
})

test('runProject stops Playwright on abort', async () => {
  const dir = await demoCopy({ project: CHROMIUM_DESKTOP })
  const id = newRunId()
  const abort = new AbortController()
  const run = runProject(fileStore(dir), { id, signal: abort.signal })
  run.catch(() => {}) // awaited below; not an unhandled rejection meanwhile
  let tree: { pid: number; cmd: string }[] = []
  // aborted once a browser is up: Playwright, its workers and the browser all exist
  while (!tree.some((p) => /chrom|headless_shell/i.test(p.cmd))) {
    await new Promise((r) => setTimeout(r, 100))
    tree = await descendants()
  }
  abort.abort()
  await expect(run).rejects.toBeInstanceOf(RunAbortedError)
  const deadline = Date.now() + 5000
  while (tree.some((p) => alive(p.pid)) && Date.now() < deadline)
    await new Promise((r) => setTimeout(r, 100))
  expect(tree.filter((p) => alive(p.pid))).toEqual([])
  expect(existsSync(join(dir, '.allgreen', 'runs', id))).toBe(true)
  expect(existsSync(join(dir, '.allgreen', 'runs', id, 'result.json'))).toBe(false)
})

test('a run aborted through the registry reads as interrupted', async () => {
  const dir = await demoCopy({ project: CHROMIUM_DESKTOP })
  const runs = runRegistry(fileStore(dir), async (e) => e)
  const id = await runs.start({ locale: 'en' })
  while (!existsSync(join(dir, '.allgreen', 'runs', id, 'generated', 'playwright.config.ts')))
    await new Promise((r) => setTimeout(r, 50))
  runs.abort()
  while ((await runs.status(id)).status === 'running') await new Promise((r) => setTimeout(r, 50))
  expect(await runs.status(id)).toEqual({ status: 'interrupted' })
})

test('app store never writes .allgreen in the project', async () => {
  const dir = await realpath(await demoCopy({ project: CHROMIUM_DESKTOP, secrets: null }))
  const dataDir = await mkdtemp(join(tmpdir(), 'allgreen-data-'))
  dirs.push(dataDir)
  const entries = new Map([[projectKey(dir), JSON.stringify({ PASSWORD })]])
  const keyring: Keyring = {
    get: async (account) => entries.get(account),
    set: async (account, value) => void entries.set(account, value),
    delete: async (account) => void entries.delete(account),
  }
  const r = await runProject(appStore(dir, dataDir, keyring))
  expect(r.summary.ok).toBe(true)
  expect(cell(r, 'login')?.status).toBe('passed')
  expect(existsSync(join(dataDir, 'projects', projectKey(dir), 'runs', r.id, 'result.json'))).toBe(
    true,
  )
  expect(existsSync(join(dir, '.allgreen'))).toBe(false)
  expect(existsSync(join(dir, 'allgreen', 'secrets.local.json'))).toBe(false)
})
