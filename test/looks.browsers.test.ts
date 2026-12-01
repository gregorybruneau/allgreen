// Look checks run for real on the demo site's playground (Chromium, Desktop).
import { existsSync } from 'node:fs'
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { failureText } from '../src/core/failures.js'
import { referencesDir } from '../src/core/files.js'
import { acceptLook } from '../src/core/looks.js'
import { runProject } from '../src/core/run.js'
import type { Step } from '../src/core/schema.js'
import { fileStore } from '../src/core/store.js'
import { serveDemo } from './helpers/serve-demo.js'

const DEMO = fileURLToPath(new URL('../demo/allgreen/', import.meta.url))
let server: Awaited<ReturnType<typeof serveDemo>>
const dirs: string[] = []
beforeAll(async () => {
  server = await serveDemo()
})
afterAll(async () => {
  await server.close()
  await Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })))
})

async function project() {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-looks-'))
  dirs.push(dir)
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (s) => !s.endsWith('secrets.local.json'),
  })
  const file = join(dir, 'allgreen', 'project.json')
  const p = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>
  delete p.loginPlan // nothing here needs to sign in
  await writeFile(
    file,
    JSON.stringify({ ...p, baseUrl: server.url, browsers: ['chromium'], devices: ['Desktop'] }),
  )
  return dir
}
const plan = (dir: string, steps: Step[]) =>
  writeFile(
    join(dir, 'allgreen', 'plans', 'looks.json'),
    JSON.stringify({ version: 1, name: 'Looks', steps }),
  )
const box = (path: string, mask: boolean): Step[] => [
  { action: 'goto', path },
  {
    action: 'expectLook',
    target: { by: 'role', role: 'region', name: 'Look' },
    name: 'Box',
    ...(mask ? { mask: [{ by: 'label', text: 'Clock' }] } : {}),
  },
]
const cellOf = (r: Awaited<ReturnType<typeof runProject>>) =>
  r.cells.find((c) => c.plan === 'looks')!
const where = { plan: 'looks', browser: 'chromium' as const, device: 'Desktop' }

test('first run saves the reference, a change fails with its images, accepting it passes again', async () => {
  const dir = await project()
  const store = fileStore(dir)
  await plan(dir, box('/playground.html', true))
  const first = cellOf(await runProject(store, { plans: ['looks'] }))
  expect(first).toMatchObject({ status: 'passed', newReferences: ['Box'] })
  const reference = join(
    referencesDir(dir),
    'looks.spec',
    `Box-chromium-desktop-${process.platform}.png`,
  )
  expect(existsSync(reference)).toBe(true)

  await plan(dir, box('/playground.html?v=2', true))
  const run = await runProject(store, { plans: ['looks'], locale: 'fr' })
  const changed = cellOf(run)
  expect(changed.status).toBe('failed')
  expect(changed.failure).toMatchObject({ code: 'lookChanged', look: { name: 'Box' } })
  for (const f of ['expected', 'actual', 'diff'] as const)
    expect(existsSync(join(store.runsDir, run.id, changed.failure!.look![f]!)), f).toBe(true)
  expect(failureText(changed.failure!, 'fr')).toMatch(
    /^L’apparence a changé : \d+(,\d)? % de la zone est différente\.$/,
  )

  await acceptLook(store, run.id, where, 'Box')
  expect(cellOf(await runProject(store, { plans: ['looks'] })).status).toBe('passed')
}, 240_000)

test('an area that changes all the time: ignored, it passes; not ignored, it fails', async () => {
  const dir = await project()
  const store = fileStore(dir)
  await plan(dir, box('/playground.html', true))
  expect(cellOf(await runProject(store, { plans: ['looks'] })).status).toBe('passed')
  expect(cellOf(await runProject(store, { plans: ['looks'] })).status).toBe('passed')
  await plan(dir, box('/playground.html', false))
  const moving = cellOf(await runProject(store, { plans: ['looks'] }))
  expect(moving.status).toBe('failed')
  expect(['lookChanged', 'lookUnstable']).toContain(moving.failure?.code)
}, 240_000)
