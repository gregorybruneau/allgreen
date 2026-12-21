import { existsSync } from 'node:fs'
import { cp, mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import AxeBuilder from '@axe-core/playwright'
import { test as base, expect, type Page } from '@playwright/test'
import type { BrowserTools } from '../src/core/browsers.js'
import { serveDemo } from '../test/helpers/serve-demo.js'

// Ruling K: drive the built server and interface, as the installed CLI does.
const DIST_SERVER = new URL('../dist/server/server.js', import.meta.url)
const UI_DIR = fileURLToPath(new URL('../dist/ui/', import.meta.url))
if (!existsSync(DIST_SERVER) || !existsSync(join(UI_DIR, 'index.html')))
  throw new Error('Run `pnpm build` before `pnpm test:e2e`: the e2e tests use dist/.')
const { startServer } = (await import(DIST_SERVER.href)) as typeof import('../src/server/server.js')

const DEMO = fileURLToPath(new URL('../demo/allgreen/', import.meta.url))
const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost'])

type App = { dir: string; url: string; site: string; recordingPage(): Page | undefined }

/**
 * The desktop app's server: no project open, its list in `dataDir`, secrets in memory, folders judged synced as on
 * a Mac whose home is `home` (so `<home>/Library/CloudStorage/iCloud Drive/…` is iCloud on any system).
 * `demo(dir)` copies the demo project (pointing at the demo site) into `dir`.
 */
/** A BrowserTools fake: all browsers installed, unless a test passes its own. */
const INSTALLED: BrowserTools = {
  status: async () => [{ name: 'chromium', dir: '', installed: true }],
  install: async () => {},
}

type Desktop = {
  url: string
  token: string
  home: string
  dataDir: string
  demo(dir: string): Promise<string>
  /** The recording browser's page, while a recording goes. */
  recordingPage(): Page | undefined
  /** Stops the server now (the fixture's own end then does nothing). */
  close(): Promise<void>
}

/** Copies the demo project into `dir`, pointing at `site`; `secrets` gives its secrets their values. */
async function copyDemo(dir: string, site: string, secrets = false) {
  // a git-ignored local file must not leak in
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (src) => !src.endsWith('secrets.local.json'),
  })
  const file = join(dir, 'allgreen', 'project.json')
  const project = { ...JSON.parse(await readFile(file, 'utf8')), baseUrl: site }
  await writeFile(file, JSON.stringify(project, null, 2))
  if (secrets)
    await cp(join(DEMO, 'secrets.example.json'), join(dir, 'allgreen', 'secrets.local.json'))
  return dir
}

/**
 * `app`: an Allgreen server (its recording browser without a window, its page from `recordingPage()`) on a temp copy of the demo project (pointing at the demo site), or on an empty folder
 * with `test.use({ demo: false })`; `test.use({ secrets: true })` gives the demo's secrets their values. `page` fails the test on any request off this machine and on any page error.
 */
export const test = base.extend<
  {
    demo: boolean
    secrets: boolean
    browsers: BrowserTools
    /** The version the desktop app hears is the latest published (none: it hears nothing). */
    published: string | undefined
    app: App
    desktop: Desktop
  },
  { site: Awaited<ReturnType<typeof serveDemo>> }
>({
  site: [
    async ({}, use) => {
      const site = await serveDemo()
      await use(site)
      await site.close()
    },
    { scope: 'worker' },
  ],
  demo: [true, { option: true }],
  secrets: [false, { option: true }],
  browsers: [INSTALLED, { option: true }],
  published: [undefined, { option: true }],
  app: async ({ site, demo, secrets }, use) => {
    const dir = await mkdtemp(join(tmpdir(), 'allgreen-e2e-'))
    if (demo) await copyDemo(dir, site.url, secrets)
    const server = await startServer({ dir, port: 0, uiDir: UI_DIR, recorder: { headless: true } })
    await use({ dir, url: server.url, site: site.url, recordingPage: server.recordingPage })
    await server.close()
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
  },
  desktop: async ({ site, browsers, published }, use) => {
    // a real path: the list keeps real paths, and a symlinked temp folder (macOS /var) would not match
    const home = await realpath(await mkdtemp(join(tmpdir(), 'allgreen-e2e-home-')))
    const dataDir = join(home, 'data')
    await mkdir(dataDir)
    const entries = new Map<string, string>()
    const server = await startServer({
      app: {
        dataDir,
        keyring: {
          get: async (a) => entries.get(a),
          set: async (a, v) => void entries.set(a, v),
          delete: async (a) => void entries.delete(a),
        },
        syncEnv: { home, platform: 'darwin', vars: {} },
        browsers,
        launch: { node: '/opt/allgreen/node/node', main: '/opt/allgreen/app/cli/main.js' },
        // never GitHub from a test
        latest: async () =>
          published === undefined
            ? undefined
            : {
                version: published,
                url: `https://github.com/gregorybruneau/allgreen/releases/tag/v${published}`,
              },
      },
      port: 0,
      uiDir: UI_DIR,
      recorder: { headless: true },
    })
    const demo = async (dir: string) => {
      await mkdir(dir, { recursive: true })
      return copyDemo(dir, site.url)
    }
    let closing: Promise<void> | undefined
    const close = () => (closing ??= server.close())
    await use({
      url: server.url,
      token: server.token,
      home,
      dataDir,
      demo,
      recordingPage: server.recordingPage,
      close,
    })
    await close()
    // Windows keeps a stopped run's folder locked a moment, while its browsers finish closing: try again
    await rm(home, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
  },
  page: async ({ page }, use) => {
    const offline: string[] = []
    const errors: string[] = []
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url())
      if (LOCAL_HOSTS.has(url.hostname)) return route.continue()
      offline.push(url.href)
      return route.abort()
    })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.text().includes('Content Security Policy')) errors.push(m.text())
    })
    await use(page)
    expect(offline, 'requests off this machine').toEqual([])
    expect(errors, 'page errors').toEqual([])
  },
})

export { expect }

/**
 * Fails on any WCAG 2 A or AA violation axe finds in what the page shows now, under a light then a dark system
 * theme (the interface follows it unless a theme was chosen).
 */
export async function checkA11y(page: Page): Promise<void> {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    // let transitions (theme, button states, toasts) settle: axe measures colors mid-fade otherwise
    await page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.effect?.getTiming().iterations !== Infinity)
          .map((a) => a.finished.catch(() => undefined)),
      ),
    )
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    const found = violations.flatMap((v) =>
      v.nodes.map((n) => `${colorScheme} ${v.id} ${n.html}: ${n.failureSummary}`),
    )
    expect(found).toEqual([])
  }
  await page.emulateMedia({ colorScheme: null })
}
