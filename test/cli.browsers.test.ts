import { execFile, spawn } from 'node:child_process'
import { cp, mkdtemp, readdir, readFile, rm, writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { alive, descendants } from './helpers/processes.js'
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
  // retries: Windows keeps a folder locked for a moment after a process that used it exits
  await Promise.all(
    dirs.map((d) => rm(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })),
  )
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

// shortcut: Node cannot deliver a catchable SIGINT to a child on Windows (kill() terminates it), so the Ctrl-C
// tests run on POSIX only; a real console Ctrl-C does reach process.on('SIGINT'). Upgrade if a Windows way appears.
const posixOnly = test.skipIf(process.platform === 'win32')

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

test('report writes the latest run as a web page in --out; with no finished run it exits 1', async () => {
  const dir = await demoCopy()
  const none = await allgreen(dir, ['report'])
  expect(none.status).toBe(1)
  expect(none.stderr).toMatch(/no finished run/i)
  expect((await allgreen(dir, ['run'])).status).toBe(0)
  const out = join(dir, 'out')
  const r = await allgreen(dir, ['report', '--out', out])
  expect(r.status, r.stdout + r.stderr).toBe(0)
  const file = r.stdout.trim()
  expect(file.startsWith(out)).toBe(true)
  expect(file).toMatch(/\.html$/)
  expect(await readFile(file, 'utf8')).toContain('<html')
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

test('run --film films every plan; never with --every-step', async () => {
  const dir = await demoCopy()
  expect((await allgreen(dir, ['run', '--film', '--every-step'])).status).toBe(2)
  const r = await allgreen(dir, ['run', '--film', '--no-pointer', 'login'])
  expect(r.status, r.stdout + r.stderr).toBe(0)
  const runs = join(dir, '.allgreen', 'runs')
  const [id] = await readdir(runs)
  const result = JSON.parse(await readFile(join(runs, id!, 'result.json'), 'utf8')) as {
    cells: { videos?: string[] }[]
  }
  expect(result.cells.every((c) => c.videos?.length === 1)).toBe(true)
  expect(r.stderr).not.toContain('will not show the animations')

  // a project that reduces animations: said first
  const file = join(dir, 'allgreen', 'project.json')
  const project = JSON.parse(await readFile(file, 'utf8')) as object
  await writeFile(file, JSON.stringify({ ...project, conditions: { reducedMotion: true } }))
  const reduced = await allgreen(dir, ['run', '--film', 'login'])
  expect(reduced.stderr).toContain('will not show the animations')
})

test('run --har records the network of every plan, with --film too', async () => {
  const dir = await demoCopy()
  const r = await allgreen(dir, ['run', '--har', '--film', '--no-pointer', 'login'])
  expect(r.status, r.stdout + r.stderr).toBe(0)
  const runs = join(dir, '.allgreen', 'runs')
  const [id] = await readdir(runs)
  const result = JSON.parse(await readFile(join(runs, id!, 'result.json'), 'utf8')) as {
    cells: { har?: string; videos?: string[] }[]
  }
  expect(result.cells.every((c) => c.har?.endsWith('network.har') && c.videos?.length)).toBe(true)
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

posixOnly('allgreen with no command serves the UI until Ctrl-C', async () => {
  const child = spawn(process.execPath, [CLI, '--no-open', '--port', '0'], {
    cwd: await demoCopy(),
  })
  try {
    const url = await new Promise<string>((resolve, reject) => {
      let out = ''
      child.stdout.on('data', (d: Buffer) => {
        out += d.toString()
        const m = /Allgreen is running at (\S+)/.exec(out)
        if (m?.[1]) resolve(m[1])
      })
      child.on('exit', () => reject(new Error(`exited early: ${out}`)))
    })
    const token = new URL(url).searchParams.get('token') ?? ''
    const api = await fetch(new URL('/api/project', url), {
      headers: { 'x-allgreen-token': token },
    })
    expect(api.status).toBe(200)
    expect((await fetch(url)).status).toBe(200)
  } finally {
    child.kill('SIGINT')
  }
  const code = await new Promise((resolve) => child.on('exit', (c) => resolve(c)))
  expect(code).toBe(0)
})

test('allgreen app --data-dir prints one JSON line on stdout and nothing else', async () => {
  const dataDir = join(await tmp(), 'data')
  const child = spawn(
    process.execPath,
    [CLI, 'app', '--dev-keyring', '--data-dir', dataDir, '--port', '0'],
    {
      cwd: await tmp(),
    },
  )
  let out = ''
  let err = ''
  child.stderr.on('data', (d: Buffer) => (err += d.toString()))
  const exited = new Promise((resolve) => child.on('exit', (c) => resolve(c)))
  try {
    const line = await new Promise<string>((resolve, reject) => {
      child.stdout.on('data', (d: Buffer) => {
        out += d.toString()
        if (out.includes('\n')) resolve(out.split('\n')[0] ?? '')
      })
      child.on('exit', () => reject(new Error(`exited early: ${out}${err}`)))
    })
    const { url, token } = JSON.parse(line) as { url: string; token: string }
    expect(Object.keys(JSON.parse(line))).toEqual(['url', 'token'])
    const res = await fetch(new URL('/api/app', url), { headers: { 'x-allgreen-token': token } })
    expect(await res.json()).toEqual({ open: null })
    expect(err).toContain('development keyring: secrets are stored in a file')
  } finally {
    child.kill('SIGINT')
  }
  const code = await exited
  if (process.platform !== 'win32') expect(code).toBe(0) // Windows has no SIGINT: kill() ends it outright
  expect(out.split('\n')).toHaveLength(2) // one line, then nothing
  expect(out.endsWith('\n')).toBe(true)
  const help = await allgreen(await tmp(), ['--help'])
  expect(help.stdout).not.toMatch(/^\s+app\b/m)
})

/** Starts `allgreen app` on `dataDir` with stdin piped; `post` calls its API with the token. */
async function startApp(dataDir: string) {
  const child = spawn(
    process.execPath,
    [CLI, 'app', '--dev-keyring', '--data-dir', dataDir, '--port', '0'],
    { cwd: await tmp() },
  )
  const exited = new Promise<number | null>((resolve) => child.on('exit', (c) => resolve(c)))
  const line = await new Promise<string>((resolve, reject) => {
    let out = ''
    child.stdout.on('data', (d: Buffer) => {
      out += d.toString()
      if (out.includes('\n')) resolve(out.split('\n')[0] ?? '')
    })
    child.on('exit', () => reject(new Error(`exited early: ${out}`)))
  })
  const { url, token } = JSON.parse(line) as { url: string; token: string }
  const call = async (method: string, path: string, body?: unknown, project?: string) => {
    const res = await fetch(new URL(path, url), {
      method,
      headers: {
        'x-allgreen-token': token,
        ...(body !== undefined && { 'content-type': 'application/json' }),
        ...(project !== undefined && { 'x-allgreen-project': encodeURIComponent(project) }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    expect(res.ok, `${method} ${path}: ${res.status}`).toBe(true)
    return res.status === 204 ? undefined : ((await res.json()) as unknown)
  }
  return { child, exited, url, call }
}

test('app exits when stdin closes, stopping the run', async () => {
  const app = await startApp(join(await tmp(), 'data'))
  try {
    // the server's own (real) path: the temp dir is a symlink on macOS, and the header must match the open project
    const { open } = (await app.call('POST', '/api/app/open', { dir: await demoCopy() })) as {
      open: { dir: string }
    }
    const dir = open.dir
    await app.call('PUT', '/api/secrets/PASSWORD', { value: 'allgreen-demo' }, dir)
    const { id } = (await app.call('POST', '/api/runs', { locale: 'en' }, dir)) as { id: string }
    expect(id).toBeTruthy()
    // a browser is up (Windows and macOS: where leftovers are checked), else just give the run a moment
    let tree: { pid: number; cmd: string }[] = []
    const check = process.platform !== 'linux'
    for (
      let i = 0;
      i < 100 && check && !tree.some((p) => /chrom|headless_shell/i.test(p.cmd));
      i++
    ) {
      await new Promise((r) => setTimeout(r, 100))
      tree = await descendants(app.child.pid)
    }
    app.child.stdin.end()
    const started = Date.now()
    expect(await app.exited).toBe(0)
    expect(Date.now() - started).toBeLessThan(15_000)
    await expect(fetch(app.url)).rejects.toThrow()
    if (check) {
      const deadline = Date.now() + 5000
      while (tree.some((p) => alive(p.pid)) && Date.now() < deadline)
        await new Promise((r) => setTimeout(r, 100))
      expect(tree.filter((p) => alive(p.pid))).toEqual([])
    }
  } finally {
    app.child.kill('SIGKILL')
  }
})

test('app runs from a data dir with spaces and accents', async () => {
  const root = await tmp()
  const app = await startApp(join(root, 'Zoé Martin', 'données'))
  try {
    const dir = join(root, 'Mes sites', 'boutique é')
    await app.call('POST', '/api/app/projects', {
      dir,
      create: { name: 'Boutique', baseUrl: 'http://localhost:3000' },
    })
    const list = (await app.call('GET', '/api/app/projects')) as { name?: string; dir: string }[]
    expect(list.map((p) => p.name)).toEqual(['Boutique'])
    expect(list[0]?.dir).toMatch(/boutique é$/)
  } finally {
    app.child.stdin.end()
    await app.exited
  }
})

test('ui rejects a bad port as a usage error', async () => {
  expect((await allgreen(await tmp(), ['ui', '--port', 'abc', '--no-open'])).status).toBe(2)
})

posixOnly(
  'demo serves a temporary demo project against its own site, and removes it on Ctrl-C',
  async () => {
    const child = spawn(process.execPath, [CLI, 'demo', '--no-open'], { cwd: await tmp() })
    let out = ''
    const url = await new Promise<string>((resolve, reject) => {
      child.stdout.on('data', (d: Buffer) => {
        out += d.toString()
        const m = /(http:\/\/127\.0\.0\.1:\d+\/\?token=\S+)/.exec(out)
        if (m?.[1] && /demo site/i.test(out)) resolve(m[1])
      })
      child.on('exit', () => reject(new Error(`exited early: ${out}`)))
    })
    const token = new URL(url).searchParams.get('token') ?? ''
    const res = await fetch(new URL('/api/project', url), {
      headers: { 'x-allgreen-token': token },
    })
    expect(res.status).toBe(200)
    const { project } = (await res.json()) as { project: { name: string; baseUrl: string } }
    expect(project.name).toBe('Demo shop')
    expect((await fetch(project.baseUrl)).status).toBe(200)
    expect((await fetch(`${project.baseUrl}/..%2f..%2fpackage.json`)).status).toBe(404)
    const copy = /in (\/[^;\s]*allgreen-demo-[^;\s]+);/.exec(out)?.[1]
    expect(copy && existsSync(copy)).toBe(true)
    child.kill('SIGINT')
    expect(await new Promise((resolve) => child.on('exit', (c) => resolve(c)))).toBe(0)
    expect(existsSync(copy ?? '')).toBe(false)
  },
)

test('demo removes its temp folder and exits 2 when startup fails', async () => {
  const tmpRoot = await tmp()
  const preload = join(tmpRoot, 'fail-listen.mjs')
  // A real failure: the first listen() (the demo site) throws, after the temp folder exists.
  await writeFile(
    preload,
    "import net from 'node:net'; net.Server.prototype.listen = () => { throw new Error('boom') }",
  )
  const r = await allgreen(await tmp(), ['demo', '--no-open'], {
    ...{ TMPDIR: tmpRoot, TEMP: tmpRoot, TMP: tmpRoot }, // os.tmpdir() reads TEMP / TMP on Windows
    NODE_OPTIONS: `--import ${pathToFileURL(preload).href}`, // --import wants a URL for a Windows path
  })
  expect(r.status).toBe(2)
  expect(
    existsSync(tmpRoot) && (await readdir(tmpRoot)).filter((n) => n.startsWith('allgreen-demo-')),
  ).toEqual([])
})

posixOnly('demo ignores a second Ctrl-C while it cleans up', async () => {
  const child = spawn(process.execPath, [CLI, 'demo', '--no-open'], { cwd: await tmp() })
  let out = ''
  await new Promise<void>((resolve, reject) => {
    child.stdout.on('data', (d: Buffer) => {
      out += d.toString()
      if (/deleted when you stop/.test(out)) resolve()
    })
    child.on('exit', () => reject(new Error(`exited early: ${out}`)))
  })
  const copy = /in (\/[^;\s]*allgreen-demo-[^;\s]+);/.exec(out)?.[1] ?? ''
  const exited = new Promise((resolve) => child.on('exit', (c) => resolve(c)))
  child.kill('SIGINT')
  child.kill('SIGINT')
  expect(await exited).toBe(0)
  expect(existsSync(copy)).toBe(false)
})
