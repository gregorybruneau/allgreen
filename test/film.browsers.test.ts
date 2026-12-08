// A filmed run, for real on the demo site's playground (Chromium, Desktop): played like a person, every cell on video.
import { existsSync, statSync } from 'node:fs'
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, expect, test } from 'vitest'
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

const steps: Step[] = [
  { action: 'goto', path: '/playground.html' },
  {
    action: 'expectLook',
    target: { by: 'role', role: 'region', name: 'Look' },
    name: 'Box',
    mask: [{ by: 'label', text: 'Clock' }],
  },
  // far down the page: reached by scrolling
  { action: 'fill', target: { by: 'label', text: 'Focus me' }, value: 'hello' },
  { action: 'expectValue', target: { by: 'label', text: 'Focus me' }, value: 'hello' },
  // a date is never typed letter by letter: browsers would read another one
  { action: 'fill', target: { by: 'label', text: 'Delivery date' }, value: '2026-12-08' },
  { action: 'expectValue', target: { by: 'label', text: 'Delivery date' }, value: '2026-12-08' },
  // a long text, typed at a person's pace, longer than a step may wait for an action
  { action: 'fill', target: { by: 'label', text: 'Notes' }, value: 'x'.repeat(80) },
  // far down: the page is left where a normal click leaves it, so the page look below still matches
  { action: 'click', target: { by: 'role', role: 'button', name: 'Touch me' } },
  {
    action: 'expectText',
    target: { by: 'role', role: 'button', name: 'Touch me' },
    text: 'Touch me',
  },
  { action: 'expectPageLook', name: 'Page', mask: [{ by: 'label', text: 'Clock' }] },
]

async function project() {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-film-'))
  dirs.push(dir)
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (s) => !s.endsWith('secrets.local.json'),
  })
  const file = join(dir, 'allgreen', 'project.json')
  const p = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>
  delete p.loginPlan
  await writeFile(
    file,
    JSON.stringify({
      ...p,
      baseUrl: server.url,
      browsers: ['chromium'],
      devices: ['Desktop'],
      // a step waits 2 s for an action: typing a long text at a person's pace takes longer
      run: { patience: 2 },
    }),
  )
  await writeFile(
    join(dir, 'allgreen', 'plans', 'film.json'),
    JSON.stringify({ version: 1, name: 'Film', steps }),
  )
  return dir
}

test('a filmed run plays the page like a person, passes, and keeps a video of every passed cell', async () => {
  const store = fileStore(await project())
  // a normal run saves the references, and keeps no video of a passed cell
  const normal = await runProject(store, { plans: ['film'] })
  expect(normal.cells[0]).toMatchObject({ status: 'passed' })
  expect(normal.cells[0]).not.toHaveProperty('videos')

  // filmed with the pointer drawn: the looks still match (the pointer is kept out of them)
  const filmed = await runProject(store, { plans: ['film'], film: { pointer: true } })
  const cell = filmed.cells[0]!
  expect(cell.failure?.raw ?? '').toBe('')
  expect(cell.status).toBe('passed')
  expect(cell.videos).toHaveLength(1)
  const video = join(store.runsDir, filmed.id, cell.videos![0]!)
  expect(existsSync(video)).toBe(true)
  expect(statSync(video).size).toBeGreaterThan(10_000)
}, 180_000)
