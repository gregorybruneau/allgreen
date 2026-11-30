import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, expect, test } from 'vitest'
import { BrowserInstallError, browserStatus, installBrowsers } from './browsers.js'

const cli = fileURLToPath(new URL('../../test/fixtures/fake-install.mjs', import.meta.url))
const dirs: string[] = []
afterEach(async () => {
  await Promise.all(dirs.splice(0).map((d) => rm(d, { recursive: true, force: true })))
})
const temp = async () => {
  const d = await mkdtemp(join(tmpdir(), 'allgreen-browsers-'))
  dirs.push(d)
  return d
}

test('an empty browsers folder lists every package, none installed', async () => {
  const PLAYWRIGHT_BROWSERS_PATH = await temp()
  const status = await browserStatus({ env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH } })
  // Windows lists one more package (winldd) than the other systems
  for (const name of ['Chrome for Testing', 'FFmpeg', 'Chrome Headless Shell', 'Firefox', 'WebKit'])
    expect(
      status.some((p) => p.name.startsWith(name)),
      name,
    ).toBe(true)
  expect(status.every((p) => !p.installed && p.dir.startsWith(PLAYWRIGHT_BROWSERS_PATH))).toBe(true)
})

test('only the three browsers are flagged as browsers, not the tools installed with them', async () => {
  const PLAYWRIGHT_BROWSERS_PATH = await temp()
  const status = await browserStatus({ env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH } })
  const browsers = status.filter((p) => p.browser).map((p) => p.name.replace(/ [\d.]+$/, ''))
  // FFmpeg, Chrome Headless Shell and (on Windows) winldd are helpers
  expect(browsers.sort()).toEqual(['Chrome for Testing', 'Firefox', 'WebKit'])
})

async function failure(word: string) {
  const progress: { name: string; percent: number }[] = []
  const env = { ...process.env, PLAYWRIGHT_BROWSERS_PATH: await temp(), FAKE_INSTALL_FAIL: word }
  const e = await installBrowsers({ env, cli, onProgress: (p) => progress.push(p) }).catch((x) => x)
  return { e, progress }
}

test('install failures name their cause', async () => {
  for (const [word, cause] of [
    ['ENOSPC', 'disk'],
    ['getaddrinfo ENOTFOUND', 'network'],
    ['EACCES', 'permission'],
    ['boom', 'unknown'],
  ] as const) {
    const { e, progress } = await failure(word)
    expect(e).toBeInstanceOf(BrowserInstallError)
    expect(e.cause).toBe(cause)
    expect(e.tail.length).toBeGreaterThan(0)
    expect(e.tail.join('\n')).not.toContain(homedir())
    expect(progress).toContainEqual({ name: 'Chromium 1.0', percent: 40 })
    expect(progress.at(-1)).toEqual({ name: 'Firefox 1.0', percent: 20 })
  }
})

test('an orphan lock is removed before installing', async () => {
  const PLAYWRIGHT_BROWSERS_PATH = await temp()
  await mkdir(join(PLAYWRIGHT_BROWSERS_PATH, '__dirlock'))
  const env = { ...process.env, PLAYWRIGHT_BROWSERS_PATH }
  await expect(installBrowsers({ env, cli, onProgress() {} })).resolves.toBeUndefined()
})
