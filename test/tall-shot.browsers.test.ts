// A whole-page screenshot taller than WebP allows (16 383 pixels a side), for real: a long page on a phone.
import { createServer } from 'node:http'
import { cp, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { runProject } from '../src/core/run.js'
import { fileStore } from '../src/core/store.js'

const DEMO = fileURLToPath(new URL('../demo/allgreen/', import.meta.url))
// 6000 pixels tall: 18 000 on an iPhone 15, whose screen is three times as dense
const PAGE =
  '<!doctype html><title>Long</title><body style="margin:0"><div style="height:6000px;background:linear-gradient(teal,gold)"></div>'
const server = createServer((_, res) => res.end(PAGE))
let url = ''
const dirs: string[] = []
beforeAll(async () => {
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  const a = server.address()
  url = `http://127.0.0.1:${typeof a === 'object' && a ? a.port : 0}`
})
afterAll(async () => {
  server.close()
  await Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })))
})

test('a page too tall for WebP is kept whole as PNG, on every browser; a short one stays WebP', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-tall-'))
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
      baseUrl: url,
      browsers: ['chromium', 'webkit'],
      devices: ['Desktop', 'iPhone 15'],
    }),
  )
  await writeFile(
    join(dir, 'allgreen', 'plans', 'long.json'),
    JSON.stringify({
      version: 1,
      name: 'Long',
      steps: [
        { action: 'goto', path: '/' },
        { action: 'screenshot', name: 'Whole', full: true },
      ],
    }),
  )
  const store = fileStore(dir)
  const run = await runProject(store, { plans: ['long'], everyStep: true })
  for (const cell of run.cells) {
    const where = `${cell.browser} ${cell.device}`
    expect(cell.status, where).toBe('passed')
    const shot = cell.captures?.find((c) => c.name === 'Whole')?.path ?? ''
    expect((await stat(join(store.runsDir, run.id, shot))).size, where).toBeGreaterThan(1000)
    expect(shot, where).toMatch(cell.device === 'iPhone 15' ? /\.png$/ : /\.webp$/)
  }
}, 180_000)
