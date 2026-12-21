import { cp, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach } from 'vitest'
import type { BrowserTools } from '../../src/core/browsers.js'
import { fileKeyring } from '../../src/core/file-keyring.js'
import { startServer } from '../../src/server/server.js'

const DEMO = fileURLToPath(new URL('../../demo/allgreen/', import.meta.url))
const INSTALLED: BrowserTools = {
  status: async () => [{ name: 'chromium', dir: '', installed: true }],
  install: async () => {},
}

/** Desktop-app server helpers for vitest: each test's servers and folders are removed after it. */
const cleanup: (() => Promise<unknown>)[] = []
afterEach(async () => {
  for (const f of cleanup.splice(0).reverse()) await f()
})

export const tmp = async (prefix = 'allgreen-app-') => {
  const d = await realpath(await mkdtemp(join(tmpdir(), prefix)))
  cleanup.push(() => rm(d, { recursive: true, force: true }))
  return d
}

/** A copy of the demo project (no local secrets file); with `site`, on that site, chromium Desktop only. */
export async function demo(site?: string): Promise<string> {
  const dir = await tmp('allgreen-proj-')
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (s) => !s.endsWith('secrets.local.json'),
  })
  if (site) {
    const file = join(dir, 'allgreen', 'project.json')
    const project = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>
    await writeFile(
      file,
      JSON.stringify({ ...project, baseUrl: site, browsers: ['chromium'], devices: ['Desktop'] }),
    )
  }
  return dir
}

/** The desktop app's server on a fresh data folder, and a JSON client for its API. */
export async function appServer(
  opts: {
    showWaitMs?: number
    reveal?: (file: string, folder?: boolean) => void
    downloads?: string
    latest?: () => Promise<{ version: string; url: string } | undefined>
  } = {},
) {
  const dataDir = await tmp('allgreen-data-')
  const server = await startServer({
    uiDir: dataDir,
    app: {
      dataDir,
      keyring: fileKeyring(dataDir),
      browsers: INSTALLED,
      // the temp folder as the user's home: the test projects are in it, as a user's would be
      syncEnv: { home: await realpath(tmpdir()), platform: process.platform, vars: {} },
      latest: async () => undefined, // never GitHub from a test
      ...opts,
    },
  })
  cleanup.push(() => server.close().catch(() => undefined)) // a test may have closed it
  const base = new URL(server.url).origin
  const api = async (method: string, path: string, body?: unknown, headers = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: {
        'x-allgreen-token': server.token,
        ...(body !== undefined && { 'content-type': 'application/json' }),
        ...headers,
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    })
    const text = await res.text()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- tests read any answer
    return { status: res.status, body: (text ? JSON.parse(text) : undefined) as any }
  }
  return { server, dataDir, base, api }
}
