// Picking an element by clicking it, for real (Chromium, no window).
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import { createRecorder } from '../src/core/recorder.js'
import { fileStore } from '../src/core/store.js'
import { serveDemo } from './helpers/serve-demo.js'

const DEMO = fileURLToPath(new URL('../demo/allgreen/', import.meta.url))
let site: Awaited<ReturnType<typeof serveDemo>>
let dir: string
beforeAll(async () => {
  site = await serveDemo()
  dir = await mkdtemp(join(tmpdir(), 'allgreen-pick-'))
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (s) => !s.endsWith('secrets.local.json'),
  })
  const file = join(dir, 'allgreen', 'project.json')
  await writeFile(
    file,
    JSON.stringify({ ...JSON.parse(await readFile(file, 'utf8')), baseUrl: site.url }),
  )
})
afterAll(async () => {
  await site.close()
  await rm(dir, { recursive: true, force: true })
})

test('a click on an element gives it as a plan target', async () => {
  const recorder = createRecorder({ headless: true })
  const picking = recorder.pick(fileStore(dir), { path: '/playground.html' })
  await vi.waitFor(() => expect(recorder.page()?.url()).toContain('/playground.html'), {
    timeout: 30_000,
  })
  const page = recorder.page()!
  await page.waitForTimeout(500) // the picker is in place
  const box = (await page
    .getByRole('listitem')
    .filter({ hasText: 'Order 42' })
    .getByRole('button')
    .boundingBox())!
  await page.mouse.click(box.x + 3, box.y + 3)
  expect(await picking).toEqual({
    target: {
      by: 'role',
      role: 'button',
      within: { by: 'role', role: 'listitem', hasText: 'Order 42 — pending Open' },
    },
  })
}, 60_000)

test('cancelling closes the window and picks nothing', async () => {
  const recorder = createRecorder({ headless: true })
  const picking = recorder.pick(fileStore(dir), { path: '/playground.html' })
  await vi.waitFor(() => expect(recorder.page()).toBeDefined(), { timeout: 30_000 })
  await recorder.cancelPick()
  expect(await picking).toEqual({ cancelled: true })
}, 60_000)

test('a cancel or a close while the window opens leaves no window and picks nothing', async () => {
  for (const stop of ['cancelPick', 'close'] as const) {
    const recorder = createRecorder({ headless: true })
    const picking = recorder.pick(fileStore(dir), { path: '/playground.html' })
    await recorder[stop]() // before the browser is even up
    expect(await picking, stop).toEqual({ cancelled: true })
    expect(recorder.page(), stop).toBeUndefined()
  }
}, 60_000)
