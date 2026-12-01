// The documentation's screenshots, taken in the real app on the demo project, in every language:
// site/src/assets/screens/<locale>/<name>.png. Run after `pnpm build`: node scripts/doc-screens.mjs
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = (p) => import(new URL(`../dist/${p}`, import.meta.url).href)
const { startServer } = await dist('server/server.js')
const { serveDemoSite } = await dist('server/demo-site.js')
const { runProject } = await dist('core/run.js')
const { fileStore } = await dist('core/store.js')
const { LOCALES } = await dist('core/locales.js')

const site = await serveDemoSite({ port: 0 })
const dir = await mkdtemp(join(tmpdir(), 'allgreen-screens-'))
await cp(join(root, 'demo', 'allgreen'), join(dir, 'allgreen'), {
  recursive: true,
  filter: (src) => !src.endsWith('secrets.local.json'),
})
await cp(
  join(root, 'demo', 'allgreen', 'secrets.example.json'),
  join(dir, 'allgreen', 'secrets.local.json'),
)
const file = join(dir, 'allgreen', 'project.json')
const project = JSON.parse(await readFile(file, 'utf8'))
// a grid wide enough to show, short enough to run quickly
await writeFile(
  file,
  JSON.stringify({
    ...project,
    baseUrl: site.url,
    // only real pairs: Chrome on Android, and Firefox (its phone N/A, as Playwright cannot emulate one)
    browsers: ['chromium', 'firefox'],
    devices: ['Desktop', 'Pixel 7'],
  }),
)
// a plan that fails on purpose, for the failure screenshot
const cart = JSON.parse(await readFile(join(dir, 'allgreen', 'plans', 'add-to-cart.json'), 'utf8'))
await writeFile(
  join(dir, 'allgreen', 'plans', 'wrong-total.json'),
  JSON.stringify({
    ...cart,
    name: 'Cart total',
    steps: [...cart.steps, { action: 'expectVisible', target: { by: 'text', text: '3 items' } }],
  }),
)
// a screenshot step, so the report shows what each browser and device saw
await writeFile(
  join(dir, 'allgreen', 'plans', 'add-to-cart.json'),
  JSON.stringify({ ...cart, steps: [...cart.steps, { action: 'screenshot', name: 'Full cart' }] }),
)

const store = fileStore(dir)
const pass = await runProject(store, { plans: ['add-to-cart'] })
const server = await startServer({ dir, uiDir: join(root, 'dist', 'ui') })
const browser = await chromium.launch()

const out = (l) => join(root, 'site', 'src', 'assets', 'screens', l)
for (const locale of LOCALES) {
  await mkdir(out(locale), { recursive: true })
  const context = await browser.newContext({
    viewport: { width: 1280, height: 820 },
    colorScheme: 'light',
    deviceScaleFactor: 1,
  })
  await context.addInitScript((l) => localStorage.setItem('allgreen.locale', l), locale)
  const page = await context.newPage()
  const base = new URL(server.url)
  const go = async (path) => {
    await page.goto(new URL(`${path}?token=${base.searchParams.get('token')}`, base).href)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(300) // transitions
  }
  const shot = (name) => page.screenshot({ path: join(out(locale), `${name}.png`) })

  await go('/')
  await shot('plans')
  await go('/plans/add-to-cart')
  await shot('editor')
  await page.locator('[data-add]').click()
  await page.getByRole('dialog').waitFor()
  await page.waitForTimeout(300)
  await shot('add-step')
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  // the third step open, its element fields shown
  await page.locator('[data-edit]').nth(2).click()
  await page.waitForTimeout(300)
  await page
    .locator('[data-edit]')
    .nth(2)
    .evaluate((e) => e.closest('li')?.scrollIntoView())
  await page.mouse.wheel(0, 250) // past the step's first fields, to its element
  await page.waitForTimeout(300)
  await shot('step-fields')
  await go(`/runs/${pass.id}`)
  // the grid and, below it, the screenshots: the whole page, its images loaded
  await page.waitForFunction(() =>
    [...document.images].every((i) => i.complete && i.naturalWidth > 0),
  )
  // a window as tall as the report: the side menu runs the whole height, as in the app
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  await page.setViewportSize({ width: 1280, height })
  await page.waitForTimeout(300)
  await shot('report-pass')
  await page.setViewportSize({ width: 1280, height: 820 })
  // run in the window's language, as the app does: the failed step reads in it
  const fail = await runProject(store, { plans: ['wrong-total'], locale })
  await go(`/runs/${fail.id}`)
  // a failed cell opened: what went wrong, in plain words
  await page.locator('table button').first().click()
  await page.waitForTimeout(500)
  await shot('report-fail')
  await go('/project')
  await shot('project-settings')
  await go('/secrets')
  await shot('secrets')
  await context.close()
  console.log(`${locale}: 8 screenshots`)
}

await browser.close()
await server.close()
await site.close()
await rm(dir, { recursive: true, force: true })
