import { execFile } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { exportProject } from '../src/core/export.js'
import { playwrightPaths } from '../src/core/run.js'
import { serveDemo } from './helpers/serve-demo.js'

const DEMO = fileURLToPath(new URL('../demo/allgreen/', import.meta.url))
const REPO = fileURLToPath(new URL('../', import.meta.url))
const OUT = join(REPO, 'test-results', 'export-run')
const run = promisify(execFile) // async: the demo server lives in this process
const PASSWORD = 'allgreen-demo'
const posix = (p: string) => p.replaceAll('\\', '/')

let server: Awaited<ReturnType<typeof serveDemo>>
let dir: string
beforeAll(async () => {
  server = await serveDemo()
  dir = await mkdtemp(join(tmpdir(), 'allgreen-export-'))
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (src) => !src.endsWith('secrets.local.json'),
  }) // a git-ignored local file must not leak in
  const file = join(dir, 'allgreen', 'project.json')
  await writeFile(
    file,
    JSON.stringify({ ...JSON.parse(await readFile(file, 'utf8')), baseUrl: server.url }),
  )
  // An exported screenshot step must run as is in plain Playwright.
  const cart = join(dir, 'allgreen', 'plans', 'add-to-cart.json')
  const plan = JSON.parse(await readFile(cart, 'utf8'))
  plan.steps.push({ action: 'screenshot', name: 'Cart' })
  await writeFile(cart, JSON.stringify(plan))
  // An exported upload finds its file beside the tests, even with a # in its name and Playwright started elsewhere.
  await mkdir(join(dir, 'allgreen', 'files'))
  await writeFile(join(dir, 'allgreen', 'files', 'photo #1.txt'), 'me')
  await writeFile(
    join(dir, 'allgreen', 'plans', 'apply.json'),
    JSON.stringify({
      version: 1,
      name: 'Apply',
      steps: [
        { action: 'goto', path: '/playground.html' },
        { action: 'upload', target: { by: 'label', text: 'CV' }, files: ['photo #1.txt'] },
        { action: 'expectVisible', target: { by: 'text', text: 'Received photo #1.txt' } },
      ],
    }),
  )
  await rm(OUT, { recursive: true, force: true })
})
afterAll(async () => {
  await server.close()
  await rm(dir, { recursive: true, force: true })
})

test('exports standard Playwright tests that pass in CI conditions', async () => {
  const files = await exportProject(dir, OUT)
  expect(files.map((f) => posix(f.slice(OUT.length + 1))).sort()).toEqual([
    '.gitignore',
    'README.md',
    'files/photo #1.txt',
    'playwright.config.ts',
    'tests/add-to-cart.spec.ts',
    'tests/apply.spec.ts',
    'tests/checkout.spec.ts',
    'tests/login.spec.ts',
  ])
  for (const f of files) {
    const text = await readFile(f, 'utf8')
    expect(text, f).not.toContain(PASSWORD)
    expect(text, f).not.toContain(dir)
  }
  const readme = await readFile(join(OUT, 'README.md'), 'utf8')
  expect(readme).toContain('ALLGREEN_PASSWORD')
  expect(readme).toContain('npm i -D @playwright/test@1.65.1')
  expect(await readFile(join(OUT, '.gitignore'), 'utf8')).toBe('test-results/\n')

  // Node + Playwright's cli.js directly: a shell-less spawn of an npx/.cmd shim fails on Windows.
  await run(
    process.execPath,
    [
      playwrightPaths().cli,
      'test',
      '-c',
      join(OUT, 'playwright.config.ts'),
      '--project',
      'chromium__desktop',
    ],
    {
      cwd: REPO,
      env: { ...process.env, ALLGREEN_PASSWORD: PASSWORD },
    },
  )
}, 120_000)

test('refuses a non-empty output directory', async () => {
  await expect(exportProject(dir, OUT)).rejects.toThrow(/not empty/)
})

test('exports only the requested plans plus the login plan', async () => {
  const out = join(OUT, '..', 'export-subset')
  await rm(out, { recursive: true, force: true })
  await mkdir(out, { recursive: true })
  const files = await exportProject(dir, out, { plans: ['checkout'] })
  expect(
    files
      .map((f) => posix(f.slice(out.length + 1)))
      .filter((f) => f.endsWith('.spec.ts'))
      .sort(),
  ).toEqual(['tests/checkout.spec.ts', 'tests/login.spec.ts'])
  await rm(out, { recursive: true, force: true })
})
