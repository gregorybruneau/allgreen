import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { createServer } from 'node:net'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { BrowsersMissingError, MissingSecretsError, runProject } from '../src/core/run.js'
import type { Project } from '../src/core/schema.js'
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
  const r = await runProject(dir)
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
  const r = await runProject(dir, { plans: ['ambiguous'] })
  const c = cell(r, 'ambiguous')
  expect(c?.status).toBe('failed')
  expect(c?.failure).toMatchObject({ code: 'ambiguous', params: { count: 3 }, stepIndex: 1 })
  expect(c?.failure?.screenshot).toBeDefined()
  expect(existsSync(join(dir, '.allgreen', 'runs', r.id, c?.failure?.screenshot ?? ''))).toBe(true)
  expect(existsSync(join(dir, '.allgreen', 'runs', r.id, c?.failure?.trace ?? ''))).toBe(true)
  expect(r.summary.ok).toBe(false)
})

test('unreachable site yields siteUnreachable', async () => {
  const baseUrl = `http://127.0.0.1:${await closedPort()}`
  const r = await runProject(
    await demoCopy({
      project: { browsers: ['chromium', 'webkit'], devices: ['Desktop'], baseUrl },
    }),
  )
  for (const browser of ['chromium', 'webkit']) {
    expect(cell(r, 'login', browser)?.status).toBe('failed')
    expect(cell(r, 'login', browser)?.failure).toMatchObject({
      code: 'siteUnreachable',
      params: { url: `${baseUrl}/login.html` },
      stepIndex: 0,
    })
  }
})

test('a failing login plan leaves the other plans notRun', async () => {
  const r = await runProject(
    await demoCopy({ project: CHROMIUM_DESKTOP, secrets: { PASSWORD: 'wrong' } }),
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
  const r = await runProject(dir, { plans: ['flaky'] })
  expect(cell(r, 'flaky')?.status).toBe('flaky')
  expect(r.summary).toMatchObject({ flaky: 1, ok: true })
})

test('a missing secret throws before anything is generated', async () => {
  const dir = await demoCopy({ secrets: null })
  await expect(runProject(dir)).rejects.toThrow(MissingSecretsError)
  await expect(runProject(dir)).rejects.toMatchObject({ names: ['PASSWORD'] })
  expect(existsSync(join(dir, '.allgreen'))).toBe(false)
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
  const r = await runProject(dir, { plans: ['leak'] })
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
  const r = await runProject(await demoCopy({ project: CHROMIUM_DESKTOP }), { plans: ['checkout'] })
  expect(cell(r, 'login')?.status).toBe('passed')
  expect(cell(r, 'checkout')?.status).toBe('passed')
  expect(cell(r, 'add-to-cart')).toBeUndefined()
})

test('missing browser executables throw BrowsersMissingError naming the browser', async () => {
  const empty = await mkdtemp(join(tmpdir(), 'allgreen-nobrowsers-'))
  dirs.push(empty)
  const dir = await demoCopy({ project: { browsers: ['firefox'], devices: ['Desktop'] } })
  const saved = process.env.PLAYWRIGHT_BROWSERS_PATH
  process.env.PLAYWRIGHT_BROWSERS_PATH = empty
  try {
    await expect(runProject(dir)).rejects.toMatchObject({
      name: 'BrowsersMissingError',
      browsers: ['firefox'],
    })
    await expect(runProject(dir)).rejects.toThrow(BrowsersMissingError)
  } finally {
    if (saved === undefined) delete process.env.PLAYWRIGHT_BROWSERS_PATH
    else process.env.PLAYWRIGHT_BROWSERS_PATH = saved
  }
})
