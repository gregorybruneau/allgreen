import { execFile } from 'node:child_process'
import { cp, mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { serveDemo } from './helpers/serve-demo.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const CLI = join(ROOT, 'dist', 'cli', 'main.js')
const DEMO = join(ROOT, 'demo', 'allgreen')

let server: Awaited<ReturnType<typeof serveDemo>>
const dirs: string[] = []
beforeAll(async () => {
  // The CLI is exercised as shipped, from dist/ (CI builds before this suite).
  if (!existsSync(CLI)) throw new Error(`${CLI} is missing: run \`pnpm build\` first`)
  server = await serveDemo()
})
afterAll(async () => {
  await server.close()
  await Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })))
})

const tmp = async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-cli-'))
  dirs.push(dir)
  return dir
}

/** Temp copy of the demo (chromium Desktop only, for speed) pointing at `baseUrl`. */
async function demoCopy(opts: { baseUrl?: string; secrets?: boolean } = {}) {
  const dir = await tmp()
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (src) => !src.endsWith('secrets.local.json'),
  }) // a git-ignored local file must not leak in
  const file = join(dir, 'allgreen', 'project.json')
  const project = {
    ...JSON.parse(await readFile(file, 'utf8')),
    baseUrl: opts.baseUrl ?? server.url,
    browsers: ['chromium'],
    devices: ['Desktop'],
  }
  await writeFile(file, JSON.stringify(project))
  if (opts.secrets !== false)
    await writeFile(join(dir, 'allgreen', 'secrets.local.json'), '{"PASSWORD":"allgreen-demo"}')
  return dir
}

/** Async on purpose: the demo server lives in this process, so a blocking spawn would starve it. */
const allgreen = (cwd: string, args: string[], env: Record<string, string> = {}) =>
  new Promise<{ status: number | null; stdout: string; stderr: string }>((resolve) =>
    execFile(
      process.execPath,
      [CLI, ...args],
      { cwd, env: { ...process.env, NO_COLOR: '1', ...env } },
      (error, stdout, stderr) =>
        resolve({ status: error ? ((error.code as number | undefined) ?? 1) : 0, stdout, stderr }),
    ),
  )

test('run on the demo project prints the grid and exits 0', async () => {
  const r = await allgreen(await demoCopy(), ['run'])
  expect(r.status, r.stdout + r.stderr).toBe(0)
  expect(r.stdout).toMatch(/login\s+✓/)
  expect(r.stdout).toContain('3 passed')
})

test('a failing run exits 1 with a readable failure in the chosen language', async () => {
  const r = await allgreen(await demoCopy({ baseUrl: 'http://127.0.0.1:1' }), [
    'run',
    'add-to-cart',
    '--lang',
    'fr',
  ])
  expect(r.status, r.stdout + r.stderr).toBe(1)
  expect(r.stdout).toContain('✗')
  expect(r.stdout).toContain('injoignable')
})

test('missing secrets exit 2 and name the secret and the file', async () => {
  const r = await allgreen(await demoCopy({ secrets: false }), ['run'])
  expect(r.status).toBe(2)
  expect(r.stderr).toContain('PASSWORD')
  expect(r.stderr).toContain('allgreen/secrets.local.json')
})

test('missing browsers point to install-browsers', async () => {
  const r = await allgreen(await demoCopy(), ['run'], { PLAYWRIGHT_BROWSERS_PATH: await tmp() })
  expect(r.status, r.stdout + r.stderr).toBe(2)
  expect(r.stderr).toContain('allgreen install-browsers')
})

test('invalid project files exit 2 listing file and field', async () => {
  const dir = await demoCopy()
  await writeFile(
    join(dir, 'allgreen', 'plans', 'bad.json'),
    '{"version":1,"name":"Bad","steps":[{"action":"nope"}]}',
  )
  const r = await allgreen(dir, ['run'])
  expect(r.status).toBe(2)
  expect(r.stderr).toContain('bad.json')
  expect(r.stderr).toContain('steps')
})

test('an unknown plan exits 2 with one line and no stack', async () => {
  const r = await allgreen(await demoCopy(), ['run', 'nope'])
  expect(r.status).toBe(2)
  expect(r.stderr.trim().split('\n')).toHaveLength(1)
  expect(r.stderr).not.toContain('    at ')
})

test('init creates the project, then refuses to overwrite it; export writes Playwright tests', async () => {
  const dir = await tmp()
  const first = await allgreen(dir, ['init', '--name', 'Shop', '--url', 'http://localhost:9'])
  expect(first.status, first.stderr).toBe(0)
  expect(JSON.parse(await readFile(join(dir, 'allgreen', 'project.json'), 'utf8'))).toMatchObject({
    name: 'Shop',
    baseUrl: 'http://localhost:9',
  })
  expect((await allgreen(dir, ['init'])).status).toBe(2)
  const bad = await tmp()
  expect((await allgreen(bad, ['init', '--url', 'foo'])).status).toBe(2)
  expect(existsSync(join(bad, 'allgreen'))).toBe(false)
  const out = join(dir, 'out')
  const exported = await allgreen(dir, ['export', out])
  expect(exported.status, exported.stderr).toBe(0)
  expect(existsSync(join(out, 'playwright.config.ts'))).toBe(true)
  await mkdir(join(out, 'again'), { recursive: true })
  expect((await allgreen(dir, ['export', out])).status).toBe(2)
})

test('usage errors exit 2, help exits 0', async () => {
  const dir = await tmp()
  expect((await allgreen(dir, ['run', '--lang', 'de'])).status).toBe(2)
  expect((await allgreen(dir, ['bogus'])).status).toBe(2)
  expect((await allgreen(dir, ['--help'])).status).toBe(0)
})

test('a failed browser download exits 2', async () => {
  // Empty browsers dir and an unreachable host: nothing can land in the real cache.
  const r = await allgreen(await tmp(), ['install-browsers'], {
    PLAYWRIGHT_BROWSERS_PATH: await tmp(),
    PLAYWRIGHT_DOWNLOAD_HOST: 'http://127.0.0.1:1',
  })
  expect(r.status).toBe(2)
}, 120_000)
