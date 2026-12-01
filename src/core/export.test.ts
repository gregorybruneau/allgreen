import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, expect, test } from 'vitest'
import { unzip } from '../../test/helpers/unzip.js'
import { exportZip } from './export.js'

const DEMO = fileURLToPath(new URL('../../demo/allgreen/', import.meta.url))
const dirs: string[] = []
afterAll(() => Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true }))))

test('the plans export as one zip, into any folder, never over another file', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-zip-'))
  dirs.push(dir)
  await cp(DEMO, join(dir, 'allgreen'), { recursive: true })
  const downloads = join(dir, 'Downloads')
  await cp(DEMO, join(downloads, 'something-else'), { recursive: true }) // not empty: fine
  const before = await readdir(tmpdir())
  const first = await exportZip(dir, downloads)
  expect(first).toEqual({ file: join(downloads, 'demo-shop-playwright.zip'), plans: 3 })
  const files = unzip(await readFile(first.file))
  expect(Object.keys(files)).toEqual(
    expect.arrayContaining([
      'demo-shop-playwright/playwright.config.ts',
      'demo-shop-playwright/README.md',
      'demo-shop-playwright/tests/checkout.spec.ts',
    ]),
  )
  // a second export never replaces the first
  await writeFile(join(downloads, 'demo-shop-playwright-2.zip'), 'mine')
  expect((await exportZip(dir, downloads)).file).toBe(join(downloads, 'demo-shop-playwright-3.zip'))
  expect(await readFile(join(downloads, 'demo-shop-playwright-2.zip'), 'utf8')).toBe('mine')
  // nothing left behind
  expect(
    (await readdir(tmpdir())).filter(
      (n) => !before.includes(n) && n.startsWith('allgreen-zipping-'),
    ),
  ).toEqual([])
})
