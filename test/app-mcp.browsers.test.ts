import { afterAll, beforeAll, expect, test } from 'vitest'
import { fileKeyring } from '../src/core/file-keyring.js'
import { listRuns } from '../src/core/runs-history.js'
import { appStore } from '../src/core/store.js'
import { appServer, demo } from './helpers/app-server.js'
import { serveDemo } from './helpers/serve-demo.js'

let site: Awaited<ReturnType<typeof serveDemo>>
beforeAll(async () => {
  site = await serveDemo()
})
afterAll(() => site.close())

const FAILING = {
  version: 1,
  name: 'Fails',
  steps: [
    { action: 'goto', path: '/' },
    { action: 'expectVisible', target: { by: 'text', text: 'Nowhere on this page' } },
  ],
}

/** The app with A open in the window and B (on the demo site, its secret set) in the background. */
async function setUp() {
  const app = await appServer()
  const a = await demo(site.url)
  const b = await demo(site.url)
  await app.api('POST', '/api/app/open', { dir: b })
  await app.api(
    'PUT',
    '/api/secrets/PASSWORD',
    { value: 'allgreen-demo' },
    {
      'x-allgreen-project': encodeURIComponent(b),
    },
  )
  await app.api('POST', '/api/app/open', { dir: a })
  const call = async (name: string, args: Record<string, unknown> = {}) => {
    const r = await app.api('POST', '/api/app/mcp', { name, arguments: args })
    return { isError: r.body.isError ?? false, body: JSON.parse(r.body.content[0].text) }
  }
  const finished = async (runId: string) => {
    for (;;) {
      const r = await call('get_run', { project: b, runId })
      if (r.body.status !== 'running') return r
      await new Promise((resolve) => setTimeout(resolve, 200))
    }
  }
  return { ...app, a, b, call, finished }
}

test('a background run uses the window language, blocks removing its project and tells the window when it ends', async () => {
  const { api, b, call, finished } = await setUp()
  await api('GET', '/api/app/events?locale=fr')
  await call('save_plan', { project: b, slug: 'fails', plan: FAILING })
  const started = await call('run_plans', { project: b, plans: ['fails', 'login'] })
  expect(started.isError).toBe(false)
  const { runId } = started.body
  expect((await api('POST', '/api/app/remove', { dir: b, deleteData: false })).body).toMatchObject({
    error: 'runInProgress',
  })
  expect(
    (await api('POST', '/api/app/relocate', { from: b, to: `${b}-moved` })).body,
  ).toMatchObject({ error: 'runInProgress' })
  const done = await finished(runId)
  const failed = done.body.cells.find((c: { plan: string }) => c.plan === 'fails')
  expect(failed.failure.step).toMatch(/^Vérifier/)
  expect(JSON.stringify(done.body)).not.toContain('allgreen-demo')
  const events = (await api('GET', '/api/app/events?since=0')).body.events
  expect(events.filter((e: { type: string; dir?: string }) => e.dir === b)).toContainEqual({
    type: 'changed',
    dir: b,
  })
}, 120_000)

test('the window sees the background run once it opens that project, and stop_run stops it', async () => {
  const { api, b, call, finished } = await setUp()
  const { runId } = (await call('run_plans', { project: b })).body
  await api('POST', '/api/app/open', { dir: b })
  const runs = await api('GET', '/api/runs', undefined, {
    'x-allgreen-project': encodeURIComponent(b),
  })
  expect(runs.body[0]).toMatchObject({ id: runId, status: 'running' })
  expect(await call('stop_run', { project: b, runId })).toMatchObject({
    body: { stopped: true },
  })
  expect((await finished(runId)).body.status).toBe('interrupted')
}, 120_000)

test('closing the app interrupts a background run', async () => {
  const { server, dataDir, b, call } = await setUp()
  const { runId } = (await call('run_plans', { project: b })).body
  await server.close()
  const runs = await listRuns(appStore(b, dataDir, fileKeyring(dataDir)))
  expect(runs.find((r) => r.id === runId)?.status).toBe('interrupted')
}, 120_000)

test('a run of some plans says it runs the login plan too', async () => {
  const { api, b, call } = await setUp()
  const { runId } = (await call('run_plans', { project: b, plans: ['add-to-cart'] })).body
  await api('POST', '/api/app/open', { dir: b })
  const status = await api('GET', `/api/runs/${runId}`, undefined, {
    'x-allgreen-project': encodeURIComponent(b),
  })
  expect(status.body).toEqual({ status: 'running', plans: ['login', 'add-to-cart'] })
  await call('stop_run', { project: b, runId })
}, 120_000)
