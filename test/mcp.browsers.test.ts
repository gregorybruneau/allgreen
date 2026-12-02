import type { ChildProcess } from 'node:child_process'
import { existsSync } from 'node:fs'
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { listRuns } from '../src/core/runs-history.js'
import { alive, descendants } from './helpers/processes.js'
import { serveDemo } from './helpers/serve-demo.js'
import { fileStore } from '../src/core/store.js'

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
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-mcp-'))
  dirs.push(dir)
  return dir
}

/** Temp copy of the demo (chromium Desktop only, for speed) on the demo site, its secret set. */
async function demoCopy() {
  const dir = await tmp()
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (src) => !src.endsWith('secrets.local.json'),
  }) // a git-ignored local file must not leak in
  const file = join(dir, 'allgreen', 'project.json')
  const project = {
    ...JSON.parse(await readFile(file, 'utf8')),
    baseUrl: server.url,
    browsers: ['chromium'],
    devices: ['Desktop'],
  }
  await writeFile(file, JSON.stringify(project))
  await writeFile(join(dir, 'allgreen', 'secrets.local.json'), '{"PASSWORD":"allgreen-demo"}')
  return dir
}

/** A client of `allgreen mcp --project <dir>`; `stdout` gets every byte the server writes there. */
async function connect(dir: string, env: Record<string, string> = {}) {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [CLI, 'mcp', '--project', dir],
    env: { ...(process.env as Record<string, string>), ...env },
    stderr: 'pipe',
  })
  const stdout: Buffer[] = []
  let child: ChildProcess | undefined
  const start = transport.start.bind(transport)
  transport.start = () => {
    const started = start()
    // hooked in the same tick as the spawn, before any data event: nothing the server writes is missed
    child = (transport as unknown as { _process: ChildProcess })._process
    child.stdout?.on('data', (c: Buffer) => stdout.push(c))
    return started
  }
  const client = new Client({ name: 'test', version: '1.0.0' })
  await client.connect(transport)
  const exited = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>((resolve) =>
    child?.once('exit', (code, signal) => resolve({ code, signal })),
  )
  return { client, child, stdout, exited, pid: transport.pid ?? 0 }
}

type Result = Awaited<ReturnType<Client['callTool']>>
const json = (r: Result) =>
  JSON.parse((r.content as { type: string; text: string }[])[0]?.text ?? '') as Record<
    string,
    unknown
  >
const call = async (client: Client, name: string, args: Record<string, unknown> = {}) =>
  client.callTool({ name, arguments: args })

async function finished(client: Client, runId: unknown) {
  for (;;) {
    const r = json(await call(client, 'get_run', { runId }))
    if (r.status !== 'running') return r
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
}

/** Each line of `stdout` is one JSON-RPC 2.0 message, and the output ends with a newline. */
function expectOnlyJsonRpc(stdout: Buffer[]) {
  const text = Buffer.concat(stdout).toString('utf8')
  expect(text.length).toBeGreaterThan(0)
  expect(text.endsWith('\n')).toBe(true)
  for (const line of text.slice(0, -1).split('\n')) {
    const m = JSON.parse(line) as Record<string, unknown>
    expect(m.jsonrpc, line).toBe('2.0')
    expect('result' in m || 'error' in m || 'method' in m, line).toBe(true)
  }
}

/** Writes a plan with a screenshot, runs it, and fetches the capture as an image. */
async function journey(client: Client) {
  const { tools } = await client.listTools()
  expect(tools.map((t) => t.name).sort()).toEqual([
    'export_report',
    'get_image',
    'get_run',
    'list_plans',
    'list_projects',
    'list_runs',
    'read_plan',
    'run_plans',
    'save_plan',
  ])
  const plan = {
    version: 1,
    name: 'Shop page',
    steps: [
      { action: 'goto', path: '/shop.html' },
      { action: 'screenshot', name: 'Shop' },
    ],
  }
  expect(json(await call(client, 'save_plan', { slug: 'shop', plan }))).toMatchObject({
    slug: 'shop',
  })
  const { runId } = json(await call(client, 'run_plans', { plans: ['shop'] }))
  expect(runId).toEqual(expect.any(String))
  const run = await finished(client, runId)
  expect(run, JSON.stringify(run)).toMatchObject({ status: 'done', ok: true })
  const cell = (run.cells as { plan: string; captures: { name: string; path: string }[] }[]).find(
    (c) => c.plan === 'shop',
  )
  expect(cell?.captures.map((c) => c.name)).toEqual(['Shop'])
  const image = await call(client, 'get_image', { runId, path: cell?.captures[0]?.path })
  const [content] = image.content as { type: string; data: string; mimeType: string }[]
  expect(content).toMatchObject({ type: 'image', mimeType: 'image/png' })
  expect(Buffer.from(content?.data ?? '', 'base64').subarray(0, 8)).toEqual(
    Buffer.from('89504e470d0a1a0a', 'hex'),
  )
}

test('an assistant writes a plan, runs it and sees its capture', async () => {
  const { client } = await connect(await demoCopy())
  try {
    await journey(client)
  } finally {
    await client.close()
  }
})

test('stdout carries only JSON-RPC', async () => {
  const dir = await demoCopy()
  const ok = await connect(dir)
  await journey(ok.client)
  await writeFile(join(dir, 'allgreen', 'plans', 'broken.json'), '{"version":1,"steps":[]}')
  const plans = json(await call(ok.client, 'list_plans'))
  expect(plans.plans).toContainEqual(expect.objectContaining({ slug: 'broken' }))

  expect(json(await call(ok.client, 'run_plans'))).toMatchObject({ error: 'invalid' })
  await rm(join(dir, 'allgreen', 'plans', 'broken.json'))
  await ok.client.close()
  expectOnlyJsonRpc(ok.stdout)

  const none = await connect(dir, { PLAYWRIGHT_BROWSERS_PATH: await tmp() })
  const { runId } = json(await call(none.client, 'run_plans', { plans: ['shop'] }))
  const run = await finished(none.client, runId)
  expect(run).toMatchObject({
    status: 'failedToStart',
    error: {
      error: 'browsersMissing',
      hint: expect.stringContaining('npx allgreen install-browsers'),
    },
  })
  await none.client.close()
  expectOnlyJsonRpc(none.stdout)
})

test('closing stdin stops a running run', async () => {
  const dir = await demoCopy()
  const { client, child, exited, pid } = await connect(dir)
  const { runId } = json(await call(client, 'run_plans'))
  expect(json(await call(client, 'run_plans'))).toMatchObject({ error: 'runInProgress', runId })
  let tree: { pid: number; cmd: string }[] = []
  // closed once a browser is up: Playwright, its workers and the browser all exist
  while (!tree.some((p) => /chrom|headless_shell/i.test(p.cmd))) {
    await new Promise((r) => setTimeout(r, 100))
    tree = await descendants(pid)
  }
  // stdin alone: the transport's close() would send SIGTERM after 2 s, which the server also handles
  child?.stdin?.end()
  expect(await exited).toEqual({ code: 0, signal: null })
  await client.close()
  const deadline = Date.now() + 5000
  while (tree.some((p) => alive(p.pid)) && Date.now() < deadline)
    await new Promise((r) => setTimeout(r, 100))
  expect(tree.filter((p) => alive(p.pid))).toEqual([])
  expect(await listRuns(fileStore(dir))).toContainEqual(
    expect.objectContaining({ id: runId, status: 'interrupted' }),
  )
})
