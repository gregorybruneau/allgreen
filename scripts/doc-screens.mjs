// The documentation's screenshots, taken in the real app in every language, on a project that tests Automation
// Exercise (https://automationexercise.com, a public site made for practising test automation): real products,
// real pictures, and a cookie consent window to close.
// site/src/assets/screens/<locale>/<name>.png. Needs the network. Run after `pnpm build`: pnpm docs:screens
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = (p) => import(new URL(`../dist/${p}`, import.meta.url).href)
const { startServer } = await dist('server/server.js')
const { runProject } = await dist('core/run.js')
const { fileStore } = await dist('core/store.js')
const { LOCALES } = await dist('core/locales.js')

/** What the plans say, in each language: their names and the screenshot's. */
const WORDS = {
  en: ['Search finds t-shirts', 'Search shows the Blue Top', 'Search results'],
  fr: [
    'La recherche trouve des t-shirts',
    'La recherche montre le Blue Top',
    'Résultats de recherche',
  ],
  de: ['Die Suche findet T-Shirts', 'Die Suche zeigt das Blue Top', 'Suchergebnisse'],
  es: [
    'La búsqueda encuentra camisetas',
    'La búsqueda muestra el Blue Top',
    'Resultados de búsqueda',
  ],
  it: ['La ricerca trova magliette', 'La ricerca mostra il Blue Top', 'Risultati della ricerca'],
}

const dir = await mkdtemp(join(tmpdir(), 'allgreen-screens-'))
const folder = join(dir, 'allgreen')
await mkdir(join(folder, 'plans'), { recursive: true })
await writeFile(
  join(folder, 'project.json'),
  JSON.stringify({
    version: 1,
    name: 'Automation Exercise',
    baseUrl: 'https://automationexercise.com',
    // only real pairs: Chrome on Android, and Firefox (its phone N/A, as Playwright cannot emulate one)
    browsers: ['chromium', 'firefox'],
    devices: ['Desktop', 'Pixel 7'],
    // the site's cookie consent window, closed whenever it shows
    banners: [
      {
        shows: { by: 'text', text: 'This site asks for consent to use your data' },
        close: { by: 'role', role: 'button', name: 'Consent' },
      },
    ],
  }),
)
await writeFile(join(folder, 'secrets.local.json'), JSON.stringify({ PASSWORD: 'not-shown' }))

const search = { action: 'goto', path: '/products?search=Tshirt' }
const results = { by: 'role', role: 'heading', name: 'Searched Products' }
/** The plans, named in `locale`. */
async function writePlans(locale) {
  const [found, blueTop, shotName] = WORDS[locale]
  await writeFile(
    join(folder, 'plans', 'search.json'),
    JSON.stringify({
      version: 1,
      name: found,
      steps: [
        search,
        { action: 'expectVisible', target: results },
        // the results in view on a phone too, under the site's header
        { action: 'scrollTo', target: { by: 'text', text: 'Men Tshirt', exact: true, nth: 1 } },
        { action: 'screenshot', name: shotName },
        { action: 'click', target: { by: 'text', text: 'Add to cart', nth: 1 } },
        {
          action: 'expectVisible',
          target: { by: 'text', text: 'Your product has been added to cart.' },
        },
      ],
    }),
  )
  // fails on purpose, for the failure screenshot: the Blue Top is no t-shirt
  await writeFile(
    join(folder, 'plans', 'blue-top.json'),
    JSON.stringify({
      version: 1,
      name: blueTop,
      steps: [search, { action: 'expectVisible', target: { by: 'text', text: 'Blue Top' } }],
    }),
  )
}

const store = fileStore(dir)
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
  // run in the window's language, as the app does: plan names and failed steps read in it
  await writePlans(locale)
  const pass = await runProject(store, { plans: ['search'], locale })
  if (!pass.summary.ok)
    throw new Error(
      `The passing plan failed (${locale}): ${JSON.stringify(pass.cells.map((c) => c.failure?.raw ?? c.status))}`,
    )
  const fail = await runProject(store, { plans: ['blue-top'], locale })

  await go('/')
  await shot('plans')
  await go('/plans/search')
  await shot('editor')
  await page.locator('[data-add]').click()
  await page.getByRole('dialog').waitFor()
  await page.waitForTimeout(300)
  await shot('add-step')
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  // the click step open, its element fields shown
  await page.locator('[data-edit]').nth(4).click()
  await page.waitForTimeout(300)
  await page
    .locator('[data-edit]')
    .nth(4)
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
  await go(`/runs/${fail.id}`)
  // a failed cell opened: what went wrong, in plain words
  await page.locator('table button').first().click()
  // the player loaded, with its full controls: one still loading would look broken
  await page.locator('video').evaluate(async (v) => {
    v.preload = 'auto'
    if (v.readyState < 4)
      await new Promise((r) => v.addEventListener('canplaythrough', r, { once: true }))
  })
  // the controls were laid out while the panel slid in: a resize lays them out again, full width
  await page.setViewportSize({ width: 1281, height: 820 })
  await page.setViewportSize({ width: 1280, height: 820 })
  await page.waitForTimeout(1500) // the loading circle fades out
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
await rm(dir, { recursive: true, force: true })
