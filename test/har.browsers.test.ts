// A run that records the network, for real on the demo site (Chromium, Desktop): one .har file per cell, failed ones too.
import { existsSync } from 'node:fs'
import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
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

const PLANS: Record<string, Step[]> = {
  // a link that opens a tab: that tab's page is in the same file
  tab: [
    { action: 'goto', path: '/playground.html' },
    {
      action: 'click',
      target: { by: 'text', text: 'Open the thanks page' },
      opensTab: true,
    },
    { action: 'expectUrl', path: '/thanks.html' },
  ],
  broken: [
    { action: 'goto', path: '/playground.html' },
    { action: 'expectVisible', target: { by: 'text', text: 'Nowhere on this page' } },
  ],
}

async function project() {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-har-'))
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
      run: { patience: 2, retries: 0 },
    }),
  )
  for (const [slug, steps] of Object.entries(PLANS))
    await writeFile(
      join(dir, 'allgreen', 'plans', `${slug}.json`),
      JSON.stringify({ version: 1, name: slug, steps }),
    )
  return dir
}

const urls = async (file: string): Promise<string[]> =>
  (
    JSON.parse(await readFile(file, 'utf8')) as { log: { entries: { request: { url: string } }[] } }
  ).log.entries.map((e) => e.request.url)

test("records each cell's network when asked, failed ones too", async () => {
  const store = fileStore(await project())
  const run = await runProject(store, { plans: ['tab', 'broken'], har: true })
  const cell = (plan: string) => run.cells.find((c) => c.plan === plan)!
  expect(cell('tab').status).toBe('passed')
  expect(cell('broken').status).toBe('failed')
  for (const plan of ['tab', 'broken']) {
    const har = join(store.runsDir, run.id, cell(plan).har!)
    expect(existsSync(har)).toBe(true)
    expect(await urls(har)).toContain(`${server.url}/playground.html`)
  }
  expect(await urls(join(store.runsDir, run.id, cell('tab').har!))).toContain(
    `${server.url}/thanks.html`,
  )
}, 120_000)

test('keeps the network of failed plans only otherwise', async () => {
  const store = fileStore(await project())
  const run = await runProject(store, { plans: ['tab', 'broken'] })
  const cell = (plan: string) => run.cells.find((c) => c.plan === plan)!
  expect(cell('tab')).not.toHaveProperty('har')
  const har = join(store.runsDir, run.id, cell('broken').har!)
  expect(await urls(har)).toContain(`${server.url}/playground.html`)
  const files = await readdir(join(store.runsDir, run.id), { recursive: true })
  expect(files.filter((f) => f.endsWith('network.har'))).toHaveLength(1)
}, 120_000)
