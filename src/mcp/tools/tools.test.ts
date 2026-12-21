import { existsSync } from 'node:fs'
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  realpath,
  rm,
  symlink,
  unlink,
  writeFile,
} from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeEach, expect, test } from 'vitest'
import { planVersion } from '../../core/project-write.js'
import type { RunResult } from '../../core/results.js'
import { callTool } from '../protocol.js'
import { mcpProject, mcpTools } from './index.js'
import { agentPath } from './context.js'

const DEMO = fileURLToPath(new URL('../../../demo/allgreen/', import.meta.url))
const RUN = '2026-11-27T10-00-00-000Z'
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex')

const dirs: string[] = []
const links: string[] = []
afterAll(async () => {
  for (const l of links) await unlink(l) // the link only, never a delete through it
  await Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })))
})

const tmp = async () => {
  const d = await realpath(await mkdtemp(join(tmpdir(), 'allgreen-mcp-')))
  dirs.push(d)
  return d
}

let dir: string
let tools: ReturnType<typeof mcpTools>
beforeEach(async () => {
  dir = await tmp()
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (s) => !s.endsWith('secrets.local.json'),
  })
  await writeFile(join(dir, 'allgreen', 'secrets.local.json'), '{"PASSWORD":"allgreen-demo"}')
  tools = mcpTools([mcpProject(dir)])
})

/** Calls a tool as a client would (arguments checked first); the text parsed as JSON. */
async function call(name: string, args: Record<string, unknown>) {
  const r = await callTool(tools, name, args)
  const first = r.content[0]
  return {
    isError: r.isError ?? false,
    body: first?.type === 'text' ? (JSON.parse(first.text) as Record<string, unknown>) : undefined,
    content: r.content,
  }
}

/** A finished run on disk: a capture, a failure with a video, and a signed-in session that must stay private. */
async function fakeRun() {
  const runDir = join(dir, '.allgreen', 'runs', RUN)
  await mkdir(join(runDir, 'artifacts', 'cell'), { recursive: true })
  await mkdir(join(runDir, 'auth'), { recursive: true })
  await writeFile(join(runDir, 'artifacts', 'cell', 'shot.png'), PNG)
  await writeFile(join(runDir, 'artifacts', 'cell', 'video.webm'), 'webm')
  await writeFile(join(runDir, 'auth', 'chromium__desktop.json'), '{"cookies":[]}')
  const result: RunResult = {
    version: 1,
    id: RUN,
    startedAt: '2026-11-27T10:00:00.000Z',
    finishedAt: '2026-11-27T10:00:05.000Z',
    projectName: 'Demo shop',
    cells: [
      {
        plan: 'login',
        browser: 'chromium',
        device: 'Desktop',
        status: 'failed',
        durationMs: 10,
        failure: {
          stepIndex: 1,
          stepPhrase: 'Click the button "Sign in"',
          code: 'notFound',
          params: {},
          raw: `Error at ${dir}`,
          video: 'artifacts/cell/video.webm',
        },
        captures: [{ stepIndex: 0, name: 'Home', path: 'artifacts/cell/shot.png' }],
        // a filmed run: every cell keeps its videos
        videos: ['artifacts/cell/video.webm'],
        // a run that recorded the network
        har: 'artifacts/cell/network.har',
      },
    ],
    summary: { passed: 0, failed: 1, flaky: 0, notRun: 0, notApplicable: 0, ok: false },
  }
  await writeFile(join(runDir, 'result.json'), JSON.stringify(result))
}

const PLAN = { version: 1, name: 'New', steps: [{ action: 'goto', path: '/' }] }

test('save_plan returns field issues', async () => {
  const r = await call('save_plan', { slug: 'new', plan: { ...PLAN, steps: [] } })
  expect(r.isError).toBe(true)
  expect(r.body).toMatchObject({
    error: 'invalid',
    issues: [{ path: 'plan.steps', message: expect.any(String) }],
  })
  expect(existsSync(join(dir, 'allgreen', 'plans', 'new.json'))).toBe(false)
})

test('save_plan creates a plan and read_plan reads it back with its phrases', async () => {
  const saved = await call('save_plan', { slug: 'new', plan: PLAN })
  expect(saved).toMatchObject({
    isError: false,
    body: { slug: 'new', version: expect.any(String) },
  })
  const read = await call('read_plan', { slug: 'new' })
  expect(read.body).toEqual({ plan: PLAN, version: saved.body?.version, phrases: ['Go to /'] })
})

test('read_plan masks secret values in its phrases', async () => {
  const { body } = await call('read_plan', { slug: 'login' })
  expect(body?.phrases).toContainEqual(expect.stringMatching(/^Fill .*Password.* with ••••$/))
  expect(JSON.stringify(body)).not.toContain('allgreen-demo')
})

test('save_plan refuses a stale or blind overwrite', async () => {
  const file = join(dir, 'allgreen', 'plans', 'login.json')
  const current = planVersion(await readFile(file, 'utf8'))
  const blind = await call('save_plan', { slug: 'login', plan: PLAN })
  expect(blind).toMatchObject({
    isError: true,
    body: { error: 'conflict', currentVersion: current },
  })
  expect(blind.body?.message).toContain(current)
  const stale = await call('save_plan', { slug: 'login', plan: PLAN, version: '0000000000000000' })
  expect(stale).toMatchObject({
    isError: true,
    body: { error: 'conflict', currentVersion: current },
  })
  expect(stale.body?.message).toContain(current)
  expect(planVersion(await readFile(file, 'utf8'))).toBe(current)
  const ok = await call('save_plan', { slug: 'login', plan: PLAN, version: current })
  expect(ok).toMatchObject({ isError: false, body: { slug: 'login' } })
  expect(JSON.parse(await readFile(file, 'utf8'))).toEqual(PLAN)
})

test('tools never leave the allowed projects', async () => {
  const other = await tmp()
  await cp(join(dir, 'allgreen'), join(other, 'allgreen'), { recursive: true })
  const out = join(dir, 'out')
  await symlink(other, out, 'junction')
  links.push(out)
  for (const project of [other, out, join(dir, 'allgreen', '..', '..'), 'nowhere']) {
    const r = await call('list_plans', { project })
    expect(r).toMatchObject({ isError: true, body: { error: 'unknownProject' } })
    expect(JSON.stringify(r.body)).not.toContain(other)
    expect(JSON.stringify(r.body)).not.toContain(dir)
  }
  expect((await call('list_plans', { project: join(dir, 'allgreen', '..') })).isError).toBe(false)
  expect(await call('list_projects', { project: out })).toMatchObject({
    isError: true,
    body: { error: 'unknownProject' },
  })

  await fakeRun()
  const image = await callTool(tools, 'get_image', { runId: RUN, path: 'artifacts/cell/shot.png' })
  expect(image).toEqual({
    content: [{ type: 'image', data: PNG.toString('base64'), mimeType: 'image/png' }],
  })
  for (const path of [
    '../result.json',
    'result.json',
    'auth/chromium__desktop.json',
    'artifacts/cell/video.webm',
    'artifacts/cell/../cell/shot.png',
  ]) {
    const r = await call('get_image', { runId: RUN, path })
    expect(r, path).toMatchObject({ isError: true, body: { error: 'notFound' } })
  }
  const r = await call('get_image', { runId: '../../..', path: 'artifacts/cell/shot.png' })
  expect(r).toMatchObject({ isError: true, body: { error: 'notFound' } })
})

test('list_plans shows names and set status of secrets, never values, and broken plans by relative file', async () => {
  await writeFile(
    join(dir, 'allgreen', 'plans', 'broken.json'),
    '{"version":1,"name":"B","steps":[]}',
  )
  const { isError, body } = await call('list_plans', {})
  expect(isError).toBe(false)
  const text = JSON.stringify(body)
  expect(text).not.toContain('allgreen-demo')
  expect(text).not.toContain(dir)
  expect(body).toMatchObject({
    project: { name: 'Demo shop', loginPlan: 'login', browsers: ['chromium', 'firefox', 'webkit'] },
    secrets: [{ name: 'PASSWORD', set: true }],
  })
  const plans = body?.plans as Record<string, unknown>[]
  expect(plans).toContainEqual({
    slug: 'login',
    name: 'Sign in',
    steps: 4,
    version: expect.any(String),
  })
  expect(plans).toContainEqual({
    slug: 'broken',
    version: expect.any(String),
    error: {
      file: 'allgreen/plans/broken.json',
      issues: [expect.objectContaining({ path: 'steps' })],
    },
  })
})

test('list_projects names each allowed folder', async () => {
  const { body } = await call('list_projects', {})
  expect(body).toEqual({
    projects: [
      { project: agentPath(dir, homedir()), name: 'Demo shop', baseUrl: expect.any(String) },
    ],
  })
})

test('get_run reports a finished run without raw errors; list_runs lists it', async () => {
  await fakeRun()
  const { body } = await call('get_run', { runId: RUN })
  expect(body).toMatchObject({
    status: 'done',
    ok: false,
    runDir: `.allgreen/runs/${RUN}`,
    cells: [
      {
        plan: 'login',
        status: 'failed',
        captures: [{ name: 'Home', path: 'artifacts/cell/shot.png' }],
        videos: ['artifacts/cell/video.webm'],
        har: 'artifacts/cell/network.har',
        failure: {
          stepIndex: 1,
          step: 'Click the button "Sign in"',
          message: expect.any(String),
          video: 'artifacts/cell/video.webm',
        },
      },
    ],
  })
  expect(JSON.stringify(body)).not.toContain(dir)
  expect((await call('list_runs', {})).body).toMatchObject({
    runs: [{ id: RUN, status: 'done', ok: false }],
  })
  expect(await call('get_run', { runId: 'nope' })).toMatchObject({
    isError: true,
    body: { error: 'notFound' },
  })
})

test('export_report writes the report in the run folder and returns its relative path', async () => {
  await fakeRun()
  const { body } = await call('export_report', { runId: RUN, format: 'html' })
  expect(body).toEqual({
    file: expect.stringMatching(new RegExp(`^\\.allgreen/runs/${RUN}/.+\\.html$`)),
  })
  expect(existsSync(join(dir, String(body?.file)))).toBe(true)
  // the AI cannot pick the place: no such input
  const { body: noTo } = await call('export_report', { runId: RUN, format: 'html', to: '/tmp' })
  expect(noTo?.file).toEqual(body?.file)
  expect(await call('export_report', { runId: 'nope', format: 'html' })).toMatchObject({
    isError: true,
    body: { error: 'notFound' },
  })
  expect(
    await call('export_report', { runId: '2026-11-28T10-00-00-000Z', format: 'html' }),
  ).toMatchObject({
    isError: true,
    body: { error: 'runNotDone' },
  })
})

test('get_run gives the first lines of an unexpected error, without the project path', async () => {
  await fakeRun()
  const file = join(dir, '.allgreen', 'runs', RUN, 'result.json')
  const result = JSON.parse(await readFile(file, 'utf8')) as RunResult
  const raw = `Error: boom in ${join(dir, 'x.js')}\n${['2', '3', '4', '5', '6', '7'].join('\n')}`
  result.cells[0]!.failure = { stepIndex: 1, code: 'unknown', params: {}, raw }
  await writeFile(file, JSON.stringify(result))
  const { body } = await call('get_run', { runId: RUN })
  expect(body).toMatchObject({
    cells: [{ failure: { detail: 'Error: boom in x.js\n2\n3\n4\n5' } }],
  })
  expect(JSON.stringify(body)).not.toContain(dir)
  result.cells[0]!.failure!.raw = `at ${join(homedir(), '.cache', 'ms-playwright')}\n${'x'.repeat(2000)}`
  await writeFile(file, JSON.stringify(result))
  const { body: capped } = await call('get_run', { runId: RUN })
  const detail = (capped as { cells: { failure: { detail: string } }[] }).cells[0]!.failure.detail
  expect(detail).toHaveLength(1000)
  expect(detail.startsWith(`at ${join('~', '.cache', 'ms-playwright')}`)).toBe(true)
  expect(detail).not.toContain(homedir())
})

test('get_run refuses an unknown run like a malformed id, naming no file', async () => {
  const noRun = {
    isError: true,
    body: { error: 'notFound', message: 'No such run: use a runId from run_plans or list_runs' },
  }
  expect(await call('get_run', { runId: RUN })).toMatchObject(noRun)
  expect(await call('get_run', { runId: 'nope' })).toMatchObject(noRun)
})

test('run_plans films or takes a screenshot at each step, not both', async () => {
  expect(await call('run_plans', { everyStep: true, film: { pointer: true } })).toMatchObject({
    isError: true,
    body: { error: 'badRequest', message: expect.stringContaining('not both') },
  })
})

test('run_plans can record the network, and get_run never reads the file', async () => {
  // a known field with the wrong kind of value: refused by name (an unknown field would be ignored)
  expect(JSON.stringify(await call('run_plans', { har: 'yes' }))).toContain('har')
  expect(tools.find((t) => t.name === 'get_run')!.description).toContain('network file')
})

test('run_plans refuses a missing secret by name', async () => {
  await writeFile(join(dir, 'allgreen', 'secrets.local.json'), '{}')
  expect(await call('run_plans', {})).toMatchObject({
    isError: true,
    body: { error: 'missingSecrets', names: ['PASSWORD'] },
  })
})

test('run_plans names the files a plan uploads that the project lacks', async () => {
  await writeFile(
    join(dir, 'allgreen', 'plans', 'apply.json'),
    JSON.stringify({
      version: 1,
      name: 'Apply',
      steps: [{ action: 'upload', target: { by: 'label', text: 'CV' }, files: ['cv.pdf'] }],
    }),
  )
  expect(await call('run_plans', { plans: ['apply'] })).toMatchObject({
    isError: true,
    body: {
      error: 'missingFiles',
      names: ['cv.pdf'],
      hint: expect.stringContaining('allgreen/files/'),
    },
  })
})
