import { cp, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, expect, test, vi } from 'vitest'

// Playwright reads the browsers folder once, when first loaded: set it before anything imports it.
const empty = await vi.hoisted(async () => {
  const { mkdtemp } = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-nobrowsers-'))
  process.env.PLAYWRIGHT_BROWSERS_PATH = dir
  return dir
})
const { createRecorder } = await import('../src/core/recorder.js')
const { fileStore } = await import('../src/core/store.js')
const { BrowsersMissingError } = await import('../src/core/results.js')

const dirs = [empty]
afterAll(() => Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true }))))

test('a missing Chromium is a typed error and frees the session', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-recorder-'))
  dirs.push(dir)
  await cp(fileURLToPath(new URL('../demo/allgreen/', import.meta.url)), join(dir, 'allgreen'), {
    recursive: true,
    filter: (src) => !src.endsWith('secrets.local.json'),
  })
  const recorder = createRecorder({ headless: true })
  const err = await recorder.start(fileStore(dir), { path: '/' }).catch((e: unknown) => e)
  expect(err).toBeInstanceOf(BrowsersMissingError)
  expect((err as InstanceType<typeof BrowsersMissingError>).browsers).toEqual(['chromium'])
  expect(recorder.view()).toBeNull()
})
