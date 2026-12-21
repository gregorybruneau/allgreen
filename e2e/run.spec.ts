import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { checkA11y, expect, test } from './fixtures.js'

const RUN = 240_000 // a run drives real browsers, with one retry per failed plan
const heading = (page: Page) => page.getByRole('heading', { level: 1 })
const row = (page: Page, plan: string) =>
  page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: plan }) })

/** Narrows the copied demo project to fewer browsers and devices, to keep a run short. */
async function narrow(dir: string, browsers: string[], devices: string[]) {
  const file = join(dir, 'allgreen', 'project.json')
  const project = JSON.parse(await readFile(file, 'utf8'))
  await writeFile(file, JSON.stringify({ ...project, browsers, devices }))
}

test.describe('with the demo secrets', () => {
  test.use({ secrets: true })

  test('running everything on the full demo matrix answers all green', async ({ page, app }) => {
    test.setTimeout(RUN + 60_000)
    const file = join(app.dir, 'allgreen', 'plans', 'add-to-cart.json')
    const plan = JSON.parse(await readFile(file, 'utf8'))
    plan.steps.push({ action: 'screenshot', name: 'Full cart' })
    await writeFile(file, JSON.stringify(plan))
    await page.goto(app.url)
    await page.getByRole('button', { name: 'Run all' }).click()
    await expect(page).toHaveURL(/\/runs\/[^/]+$/)
    await expect(heading(page)).toHaveText('All green', { timeout: RUN })
    const headers = await page.getByRole('columnheader').allInnerTexts()
    expect(headers.slice(1)).toEqual([
      'Chromium · Computer',
      'Chromium · iPhone 15',
      'Firefox · Computer',
      'Firefox · iPhone 15',
      'WebKit · Computer',
      'WebKit · iPhone 15',
    ])
    for (const plan of ['Sign in', 'Add a product to the cart', 'Place an order']) {
      const cells = row(page, plan).getByRole('cell')
      await expect(cells).toHaveText(['Passed', 'Passed', 'Passed', 'N/A', 'Passed', 'Passed'])
    }
    // counters count results (plan x browser x device), never to be read as plans
    await expect(page.getByRole('list', { name: 'Results by status' })).toContainText(
      '15 results passed',
    )
    await expect(page.getByText('Firefox does not emulate mobiles').first()).toBeAttached()
    // WebKit and a phone in this grid: both limits said
    await expect(page.getByText('Safari = WebKit driven by Playwright')).toBeVisible()
    await expect(page.getByText('Phones and tablets = emulation')).toBeVisible()
    // one image per column where the plan ran (Firefox · iPhone 15 is N/A)
    const captures = page.getByRole('region', { name: 'Screenshots' })
    await expect(captures.getByRole('heading', { name: 'Add a product to the cart' })).toBeVisible()
    const shots = captures.getByRole('img')
    await expect(shots).toHaveCount(5)
    await expect(shots.first()).toHaveAccessibleName('Full cart (Chromium · Computer)')
    // large enough to judge a rendering, several per row on a desktop
    const [first, second] = await Promise.all([
      shots.nth(0).boundingBox(),
      shots.nth(1).boundingBox(),
    ])
    expect(first?.width).toBeGreaterThanOrEqual(320)
    expect(second?.y).toBe(first?.y)
    for (const shot of await shots.all())
      await expect
        .poll(() => shot.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
        .toBeGreaterThan(0)
    await checkA11y(page)
    // a screenshot opens whole, here in the page; a browser tab is one link away
    await captures.getByRole('button', { name: 'View Full cart (Chromium · Computer)' }).click()
    const viewer = page.getByRole('dialog', { name: 'Full cart (Chromium · Computer)' })
    await expect(viewer.getByRole('img')).toBeVisible()
    await expect(viewer.getByRole('link', { name: 'Open in a new tab' })).toHaveAttribute(
      'target',
      '_blank',
    )
    await expect(viewer.getByRole('button', { name: 'Show in its folder' })).toHaveCount(0)
    await checkA11y(page)
    await page.keyboard.press('Escape')
    await expect(viewer).toBeHidden()
  })

  test('a failing plan opens its detail in French, and the history lists both runs', async ({
    page,
    app,
  }) => {
    test.setTimeout(2 * RUN)
    await narrow(app.dir, ['chromium'], ['Desktop'])
    await page.goto(app.url)
    await page.getByRole('button', { name: 'Run all' }).click()
    await expect(heading(page)).toHaveText('All green', { timeout: RUN })

    // without its area, "Add to cart" matches the three products' buttons
    const file = join(app.dir, 'allgreen', 'plans', 'add-to-cart.json')
    const plan = JSON.parse(await readFile(file, 'utf8'))
    delete plan.steps[2].target.within
    plan.steps.splice(2, 0, { action: 'screenshot', name: 'Boutique' }) // taken before the failure
    await writeFile(file, JSON.stringify(plan))

    await page.getByRole('combobox', { name: 'Language' }).click()
    await page.getByRole('option', { name: 'Français' }).click()
    await page.getByRole('link', { name: 'Plans', exact: true }).click()
    await page.getByRole('link', { name: 'Add a product to the cart', exact: true }).click()
    const posts: string[] = []
    page.on('request', (r) => r.method() === 'POST' && posts.push(r.url()))
    await page.getByLabel('Nom du plan').fill('')
    await page.getByRole('button', { name: 'Lancer ce plan' }).click()
    await expect(page.getByText('Saisissez un nom')).toBeVisible()
    expect(posts).toEqual([]) // not saved, so not run
    await page.getByLabel('Nom du plan').fill('Add a product to the cart')
    await page.getByRole('button', { name: 'Lancer ce plan' }).click()

    await expect(heading(page)).toHaveText('1 plan en échec', { timeout: RUN })
    const failed = row(page, 'Add a product to the cart').getByRole('button', { name: /Échec/ })
    // it opens a detail: the hand says so
    expect(await failed.evaluate((e) => getComputedStyle(e).cursor)).toBe('pointer')
    const titleX = await heading(page).evaluate((h) => h.getBoundingClientRect().x)
    await failed.click()
    const detail = page.getByRole('dialog')
    // the panel reaches the window's right edge: no room kept there for the page's scrollbar
    await expect
      .poll(async () => {
        const box = await detail.boundingBox()
        return box && Math.round(box.x + box.width) - (await page.evaluate(() => window.innerWidth))
      })
      .toBe(0)
    // and shows there: the last pixels of the window are the panel's
    const width = await page.evaluate(() => window.innerWidth)
    const edge = await page.screenshot({ clip: { x: width - 3, y: 300, width: 1, height: 1 } })
    const inside = await page.screenshot({ clip: { x: width - 40, y: 300, width: 1, height: 1 } })
    // and shows there: the window's last pixels look like the inside of the panel
    expect(edge.equals(inside)).toBe(true)
    // and the page behind it did not move
    expect(await heading(page).evaluate((h) => h.getBoundingClientRect().x)).toBe(titleX)
    const phrase = 'Cliquer sur le bouton « Add to cart »'
    await expect(detail).toContainText(phrase)
    await expect(detail).toContainText('3 éléments correspondent')
    const shot = detail.getByRole('img', { name: phrase })
    await expect
      .poll(() => shot.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
      .toBeGreaterThan(0)
    // the screenshot opens whole over the detail, which stays
    await detail.getByRole('button', { name: /^Voir Cliquer sur le bouton/ }).click()
    const viewer = page.getByRole('dialog', { name: /^Cliquer sur le bouton/ })
    await expect(viewer.getByRole('img')).toBeVisible()
    await viewer.getByRole('button', { name: 'Fermer', exact: true }).click()
    await expect(viewer).toBeHidden()
    await expect(detail).toContainText('3 éléments correspondent')
    await expect(detail.getByRole('link', { name: /trace/i })).toHaveAttribute('download', /.zip$/)
    // the downloads look alike: the same frame as a button
    const frames = await Promise.all(
      [/trace/i, /^Télécharger la vidéo/, /fichier réseau/].map((name) =>
        detail.getByRole('link', { name }).evaluate((e) => getComputedStyle(e).boxShadow),
      ),
    )
    // the app's button frame (a ring), as Open the trace has in the desktop app
    expect(new Set(frames).size).toBe(1)
    expect(frames[0]).not.toBe('none')
    // a failed plan keeps its network, even when not asked: for a ticket
    await expect(
      detail.getByRole('link', { name: 'Télécharger le fichier réseau (.har)' }),
    ).toHaveAttribute('download', /^add-to-cart-chromium-Desktop\.har$/)
    await expect(detail).toContainText('npx playwright show-trace')
    await expect(detail).toContainText('mots de passe compris')
    const video = detail.getByLabel('Vidéo de l’essai en échec')
    await expect(video).toHaveAttribute('controls')
    await expect(video).toHaveAttribute('preload', 'metadata')
    // a recording starts on a blank page: before it plays, the player shows the page that failed
    await expect(video).toHaveAttribute('poster', (await shot.getAttribute('src')) ?? 'missing')
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.readyState))
      .toBeGreaterThanOrEqual(1) // metadata loaded
    const [videoBox, shotBox] = await Promise.all([video.boundingBox(), shot.boundingBox()])
    expect(videoBox?.width, 'the player spans the detail').toBeCloseTo(shotBox?.width ?? 0, 0)
    await expect(detail.getByRole('link', { name: 'Télécharger la vidéo' })).toHaveAttribute(
      'download',
      /.webm$/,
    )
    await checkA11y(page)
    // from the failure to the fix: the step to edit, or the plan to run again
    await expect(detail.getByRole('link', { name: 'Modifier l’étape 4' })).toHaveAttribute(
      'href',
      `/plans/add-to-cart?step=4&phrase=${encodeURIComponent('Cliquer sur le bouton «\u00a0Add to cart\u00a0»')}`,
    )
    await expect(page.getByRole('button', { name: 'Relancer les plans en échec' })).toBeVisible()
    const report = page.url()
    const sent: unknown[] = []
    await page.route('**/api/runs', async (route) => {
      sent.push(route.request().postDataJSON())
      await route.fulfill({ json: { id: report.split('/').pop() } })
    })
    await detail.getByRole('button', { name: 'Relancer ce plan' }).click()
    await expect.poll(() => sent).toEqual([{ plans: ['add-to-cart'], locale: 'fr' }])
    await page.unroute('**/api/runs')
    await failed.click()
    await page.keyboard.press('Escape')
    await expect(detail).toBeHidden()
    await expect(failed).toBeFocused()
    const captures = page.getByRole('region', { name: 'Captures' })
    await expect(
      captures.getByRole('img', { name: 'Boutique (Chromium · Ordinateur)' }),
    ).toBeVisible()

    await page.setViewportSize({ width: 390, height: 844 })
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, 'the page itself never scrolls sideways').toBe(0)
    const phoneShot = await captures.getByRole('img').first().boundingBox()
    expect(phoneShot?.width, 'one screenshot per row on a phone').toBeGreaterThan(300)

    await page.getByRole('button', { name: 'Menu', exact: true }).click() // on a phone the navigation is in a drawer
    await page.getByRole('link', { name: 'Exécutions', exact: true }).click()
    const runs = page.getByRole('main').getByRole('listitem')
    await expect(runs).toHaveCount(2)
    await expect(runs.nth(0)).toContainText('En échec')
    await expect(runs.nth(0)).toContainText('1 résultat en échec')
    await expect(runs.nth(1)).toContainText('Tout est vert')
    await expect(runs.nth(1)).toContainText('3 résultats réussis')
    // what each run weighs, and in all; one can go, after a question
    await expect(page.getByRole('main')).toContainText(/Place occupée\s:\s\d/)
    await expect(runs.nth(0)).toContainText(/\d+(,\d)?\s(ko|Mo)/)
    await checkA11y(page)
    await runs
      .nth(0)
      .getByRole('button', { name: /^Supprimer l’exécution du / })
      .click()
    const ask = page.getByRole('dialog', { name: /^Supprimer cette exécution/ })
    await expect(ask).toContainText('ses captures, ses vidéos et son rapport')
    await checkA11y(page)
    await ask.getByRole('button', { name: 'Supprimer', exact: true }).click()
    await expect(ask).toBeHidden()
    await expect(runs).toHaveCount(1)
    await expect(runs.nth(0)).toContainText('Tout est vert')
    await runs.nth(0).getByRole('link').click()
    await expect(heading(page)).toHaveText('Tout est vert')
  })
})

test.describe('exporting a report', () => {
  test.use({ secrets: true })

  test('a finished run is exported as a web page, in a folder', async ({ page, app }) => {
    test.setTimeout(RUN + 60_000)
    await narrow(app.dir, ['chromium'], ['Desktop'])
    await page.goto(app.url)
    await page.getByRole('button', { name: 'Run all' }).click()
    await expect(heading(page)).toHaveText('All green', { timeout: RUN })
    await page.getByRole('button', { name: 'Export the report' }).click()
    const dialog = page.getByRole('dialog', { name: 'Export the report' })
    await dialog.getByRole('radio', { name: /Web page/ }).check()
    await checkA11y(page)
    const saving = page.waitForEvent('download')
    await dialog.getByRole('button', { name: 'Download', exact: true }).click()
    const report = await saving
    expect(report.suggestedFilename()).toMatch(/-report-.*\.html$/)
    expect(await readFile(await report.path(), 'utf8')).toContain('<html')
    const saved = dialog.getByRole('status')
    await expect(saved).toHaveText(`${report.suggestedFilename()} is in your downloads`)
    // another format is another file: the message about the last one goes
    await dialog.getByRole('radio', { name: /PDF/ }).check()
    await expect(saved).toHaveText('')
  })
})

test('missing secret links to the secrets page', async ({ page, app }) => {
  await page.goto(app.url)
  await page.getByRole('button', { name: 'Run all' }).click()
  const alert = page.getByRole('alert')
  await expect(alert).toContainText('PASSWORD')
  await alert.getByRole('link', { name: 'Open Secrets' }).click()
  await expect(page).toHaveURL(/\/secrets$/)
  await expect(heading(page)).toHaveText('Secrets')
})

const RUN_ID = '2026-01-01T00-00-00-000Z'
const runUrl = `**/api/runs/${RUN_ID}`

test('the sidebar links to the documentation, in the language of the interface', async ({
  page,
  app,
}) => {
  await page.goto(app.url)
  const docs = page.getByRole('link', { name: 'Documentation' })
  await expect(docs).toHaveAttribute('href', 'https://gregorybruneau.github.io/allgreen/')
  await expect(docs).toHaveAttribute('target', '_blank')
  await page.getByRole('combobox', { name: 'Language' }).click()
  await page.getByRole('option', { name: 'Français' }).click()
  await expect(page.getByRole('link', { name: 'Documentation' })).toHaveAttribute(
    'href',
    'https://gregorybruneau.github.io/allgreen/fr/',
  )
  await checkA11y(page)
})

test('every plan can run with a screenshot at each step, for one report to send', async ({
  page,
  app,
}) => {
  let sent: unknown
  await page.route('**/api/runs', (route) => {
    if (route.request().method() !== 'POST') return route.fallback()
    sent = route.request().postDataJSON()
    return route.fulfill({ json: { id: RUN_ID } })
  })
  await page.route(runUrl, (route) => route.fulfill({ json: { status: 'running' } }))
  await page.goto(app.url)
  await page.getByRole('button', { name: 'More run options' }).click()
  await checkA11y(page)
  await page
    .getByRole('menuitem', { name: 'For a report to send: a screenshot at each step' })
    .click()
  await expect(heading(page)).toHaveText('Running…')
  expect(sent).toMatchObject({ everyStep: true })
  expect(sent).not.toHaveProperty('plans')

  await page.goto(app.url)
  await page.getByRole('button', { name: 'More run options' }).click()
  await page.getByRole('menuitem', { name: 'Film each plan, played like a person' }).click()
  await expect(heading(page)).toHaveText('Running…')
  expect(sent).toEqual({ locale: 'en', film: { pointer: true } })
})

test('in the desktop app, the report goes to a folder picked with its dialog, not typed', async ({
  page,
  app,
}) => {
  const folder = 'C:\\Users\\someone\\Downloads'
  await page.addInitScript((dir) => {
    Object.assign(window, { allgreenShell: { pickFolder: async () => dir } })
  }, folder)
  await page.route(runUrl, (route) =>
    route.fulfill({
      json: {
        status: 'done',
        version: 1,
        id: RUN_ID,
        startedAt: '2026-01-01T00:00:00.000Z',
        finishedAt: '2026-01-01T00:00:05.000Z',
        projectName: 'Demo shop',
        cells: [
          {
            plan: 'checkout',
            browser: 'chromium',
            device: 'Desktop',
            status: 'passed',
            durationMs: 1,
          },
        ],
        summary: { passed: 1, failed: 0, flaky: 0, notRun: 0, notApplicable: 0, ok: true },
      },
    }),
  )
  let sent: unknown
  await page.route(`${runUrl}/report`, (route) => {
    sent = route.request().postDataJSON()
    return route.fulfill({ json: { file: `${folder}\\Demo-shop-report.pdf` } })
  })
  await page.goto(app.url)
  await expect(heading(page)).toHaveText('Plans')
  await page.goto(new URL(`/runs/${RUN_ID}`, page.url()).href)
  await page.getByRole('button', { name: 'Export the report' }).click()
  const dialog = page.getByRole('dialog', { name: 'Export the report' })
  await expect(dialog.getByRole('textbox')).toHaveCount(0)
  await expect(dialog).toContainText('No folder chosen yet')
  await expect(dialog.getByRole('button', { name: 'Export', exact: true })).toBeDisabled()
  await dialog.getByRole('button', { name: 'Choose a folder…' }).click()
  await expect(dialog).toContainText(folder)
  await checkA11y(page)
  await dialog.getByRole('button', { name: 'Export', exact: true }).click()
  await expect(dialog.getByRole('status')).toContainText('Report saved as')
  expect(sent).toMatchObject({ to: folder, format: 'pdf', failuresOnly: false })
})

test('leaving a running report stops asking about it, even with an answer on its way', async ({
  page,
  app,
}) => {
  await page.route(runUrl, async (route) => {
    await new Promise((r) => setTimeout(r, 800)) // the answer arrives after the page is left
    await route.fulfill({ json: { status: 'running' } })
  })
  await page.goto(`${app.url}`)
  const first = page.waitForRequest((r) => r.url().includes(RUN_ID))
  await page.goto(new URL(`/runs/${RUN_ID}`, app.url).href)
  await first
  await page.getByRole('link', { name: 'Runs', exact: true }).click()
  await expect(heading(page)).toHaveText('Runs')
  const asked: string[] = []
  page.on('request', (r) => r.url().includes(RUN_ID) && asked.push(r.url()))
  await page.waitForTimeout(3000)
  expect(asked).toEqual([])
})

test('a report that loses the server says so and stops showing a run in progress', async ({
  page,
  app,
}) => {
  let calls = 0
  await page.route(runUrl, (route) =>
    ++calls === 1 ? route.fulfill({ json: { status: 'running' } }) : route.abort(),
  )
  await page.goto(app.url)
  await page.goto(new URL(`/runs/${RUN_ID}`, app.url).href)
  await expect(page.getByRole('alert')).toContainText('Allgreen is not answering', {
    timeout: 10_000,
  })
  expect(calls).toBe(5) // the first answer, the failed ask, then three more tries before giving up
  await expect(page.getByText('Running…')).toBeHidden()
  await expect(page.getByText(/elapsed/)).toBeHidden()
})

test('a run that could not start reads as an error with the fix', async ({ page, app }) => {
  await page.route(runUrl, (route) =>
    route.fulfill({
      json: { status: 'failedToStart', error: { error: 'browsersMissing', browsers: ['webkit'] } },
    }),
  )
  await page.goto(app.url)
  await page.goto(new URL(`/runs/${RUN_ID}`, app.url).href)
  await expect(heading(page)).toHaveText('The run could not start')
  const alert = page.getByRole('alert')
  await expect(alert).toContainText('webkit')
  await expect(alert).toContainText('npx allgreen install-browsers')
})

const LINE = {
  at: '2026-11-30T10:00:05Z',
  plan: 'checkout',
  browser: 'chromium',
  device: 'Desktop',
}

test('a run in progress lists its plans and can be stopped from its report', async ({
  page,
  app,
}) => {
  let stopped = false
  await page.route(/\/api\/runs\/[^/]+$/, (route) =>
    route.fulfill({
      json: stopped
        ? { status: 'interrupted' }
        : {
            status: 'running',
            plans: ['checkout'],
            progress: { done: 1, total: 3 },
            log: [
              { ...LINE, browser: 'firefox', kind: 'failed', ms: 3240 },
              { ...LINE, kind: 'step', step: 1, steps: 5, text: 'Fill in the email', ms: 420 },
              { ...LINE, kind: 'step', step: 2, steps: 5, text: 'Click the “Order” button' },
            ],
          },
    }),
  )
  await page.route(/\/api\/runs\/[^/]+\/stop$/, (route) => {
    stopped = true
    return route.fulfill({ status: 204 })
  })
  await page.goto(app.url)
  await expect(heading(page)).toHaveText('Plans')
  await page.goto(new URL('/runs/2026-11-30T10-00-00-000Z', page.url()).href)
  await expect(heading(page)).toHaveText('Running…')
  await expect(page.getByRole('main')).toContainText('Place an order')
  // where it is: how many results are in, and the latest steps
  await expect(page.getByText('1 of 3 results in')).toBeVisible()
  // a console: the oldest line first, each step with how long it took once it has ended
  const lines = page.getByRole('list', { name: 'Log' }).getByRole('listitem')
  await expect(lines.nth(0)).toHaveText(
    /\[Firefox · Computer\]\s+Place an order\s+✖ Failed\s+\(3\.2s\)/,
  )
  await expect(lines.nth(1)).toHaveText(
    /Place an order\s+›\s+Step 2 of 5: Fill in the email\s+\(0\.4s\)/,
  )
  await expect(lines.nth(2)).toHaveText(/Step 3 of 5: Click the “Order” button\s+…/)
  await checkA11y(page)
  await page.getByRole('button', { name: 'Stop the run' }).click()
  await expect(heading(page)).toHaveText('Interrupted')
})

test('a run going cannot be deleted, and a refused deletion says why', async ({ page, app }) => {
  const done = '2026-11-29T10-00-00-000Z'
  await page.route(/\/api\/runs$/, (route) =>
    route.fulfill({
      json: [
        {
          id: '2026-11-30T10-00-00-000Z',
          startedAt: '2026-11-30T10:00:00.000Z',
          status: 'running',
          bytes: 0,
        },
        {
          id: done,
          startedAt: '2026-11-29T10:00:00.000Z',
          status: 'interrupted',
          bytes: 1_234_567,
        },
      ],
    }),
  )
  await page.route(new RegExp(`/api/runs/${done}$`), (route) =>
    route.fulfill({ status: 409, json: { error: 'runInProgress', message: 'A run is going' } }),
  )
  await page.goto(app.url)
  await expect(heading(page)).toHaveText('Plans')
  await page.getByRole('link', { name: 'Runs', exact: true }).click()
  const runs = page.getByRole('main').getByRole('listitem')
  await expect(runs).toHaveCount(2)
  await expect(runs.nth(0).getByRole('button')).toHaveCount(0)
  await expect(runs.nth(1)).toContainText('1.2 MB')
  // outside the desktop app there is no file manager to open
  await expect(page.getByRole('button', { name: 'Open the folder' })).toHaveCount(0)
  await runs
    .nth(1)
    .getByRole('button', { name: /^Delete the run of / })
    .click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page.getByText('The run could not be deleted').first()).toBeVisible()
  await expect(runs).toHaveCount(2)
  await checkA11y(page)
})

test('a stop that fails says so next to the run, which keeps going', async ({ page, app }) => {
  await page.route(/\/api\/runs\/[^/]+$/, (route) =>
    route.fulfill({ json: { status: 'running', plans: ['checkout'] } }),
  )
  await page.route(/\/api\/runs\/[^/]+\/stop$/, (route) =>
    route.fulfill({ status: 500, json: { error: 'internal', message: 'x' } }),
  )
  await page.goto(app.url)
  await expect(heading(page)).toHaveText('Plans')
  await page.goto(new URL('/runs/2026-11-30T10-00-00-000Z', page.url()).href)
  await page.getByRole('button', { name: 'Stop the run' }).click()
  await expect(page.getByRole('alert')).toContainText('Could not stop the run')
  await expect(page.getByText('This page could not be loaded')).toHaveCount(0)
  await expect(heading(page)).toHaveText('Running…')
})

test.describe('looks in a report', () => {
  const RUNID = '2026-11-30T10-00-00-000Z'
  const PNG = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64',
  )
  const cell = (browser: string, extra: object) => ({
    plan: 'add-to-cart',
    browser,
    device: 'Desktop',
    durationMs: 1,
    ...extra,
  })
  const done = {
    status: 'done',
    version: 1,
    id: RUNID,
    startedAt: '2026-11-30T10:00:00.000Z',
    finishedAt: '2026-11-30T10:00:05.000Z',
    projectName: 'Demo shop',
    cells: [
      cell('chromium', {
        status: 'failed',
        failure: {
          stepIndex: 1,
          code: 'lookChanged',
          params: { changed: 0.032 },
          raw: '',
          look: {
            name: 'Box',
            expected: 'a/Box-expected.png',
            actual: 'a/Box-actual.png',
            diff: 'a/Box-diff.png',
          },
        },
      }),
      cell('firefox', { status: 'passed', newReferences: ['Box'] }),
      cell('webkit', {
        status: 'failed',
        failure: {
          stepIndex: 1,
          code: 'lookChanged',
          params: { changed: 0.5 },
          raw: '',
          look: { name: 'Box', expected: 'b/Box-expected.png', actual: 'b/Box-actual.png' },
        },
      }),
    ],
    summary: { passed: 1, failed: 2, flaky: 0, notRun: 0, notApplicable: 0, ok: false },
  }

  test('show what changed, and accept one or all', async ({ page, app }) => {
    const sent: { url: string; body: unknown }[] = []
    await page.route(`**/api/runs/${RUNID}`, (route) => route.fulfill({ json: done }))
    await page.route('**/files/**', (route) =>
      route.fulfill({ contentType: 'image/png', body: PNG }),
    )
    await page.route(/\/accept(-all)?$/, (route) => {
      sent.push({ url: route.request().url(), body: route.request().postDataJSON() })
      return route.request().url().endsWith('accept-all')
        ? route.fulfill({ json: { accepted: 1 } })
        : route.fulfill({ status: 204 })
    })
    await page.goto(app.url)
    await expect(heading(page)).toHaveText('Plans')
    await page.goto(new URL(`/runs/${RUNID}`, page.url()).href)
    await expect(page.getByText('This run saved 1 new reference')).toBeVisible()
    await row(page, 'Add a product to the cart')
      .getByRole('button', { name: /Failed/ })
      .first()
      .click()
    const detail = page.getByRole('dialog')
    await expect(detail).toContainText('The look changed: 3.2% of the area differs.')
    for (const name of ['Reference', 'Obtained', 'Differences'])
      await expect(detail.getByRole('button', { name: `View ${name}` })).toBeVisible()
    await checkA11y(page)
    await detail.getByRole('button', { name: 'Accept the new look' }).click()
    await expect(detail.getByRole('status')).toContainText('Accepted')
    expect(sent[0]?.body).toEqual({
      plan: 'add-to-cart',
      browser: 'chromium',
      device: 'Desktop',
      name: 'Box',
    })
    // another cell's detail starts afresh
    await page.keyboard.press('Escape')
    await row(page, 'Add a product to the cart')
      .getByRole('button', { name: /Failed/ })
      .nth(1)
      .click()
    await expect(
      page.getByRole('dialog').getByRole('button', { name: 'Accept the new look' }),
    ).toBeEnabled()
    await expect(page.getByRole('dialog').getByRole('status')).not.toContainText('Accepted')
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Accept every new look' }).click()
    await expect(page.getByText('1 new look accepted', { exact: true }).first()).toBeVisible()
    expect(sent[1]?.url).toMatch(/accept-all$/)
  })
})

test.describe('run options', () => {
  const RUNID = '2026-12-01T10-00-00-000Z'

  test('repeat a plan, or watch it step by step on one browser and device', async ({
    page,
    app,
  }) => {
    const sent: unknown[] = []
    await page.route('**/api/runs', (route) => {
      if (route.request().method() !== 'POST') return route.fallback()
      sent.push(route.request().postDataJSON())
      return route.fulfill({ json: { id: RUNID } })
    })
    await page.route(`**/api/runs/${RUNID}`, (route) =>
      route.fulfill({ json: { status: 'running' } }),
    )
    await page.goto(app.url)
    await page.getByRole('link', { name: 'Place an order', exact: true }).click()
    await page.getByRole('button', { name: 'Run options…' }).click()
    const dialog = page.getByRole('dialog', { name: 'Run options' })
    await checkA11y(page)
    await dialog.getByRole('radio', { name: 'Repeat it' }).check()
    await dialog.getByRole('spinbutton', { name: 'How many times' }).fill('3')
    await dialog.getByRole('button', { name: 'Run', exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`/runs/${RUNID}$`))
    expect(sent[0]).toMatchObject({ plans: ['checkout'], repeat: 3 })

    await page.goBack()
    await page.getByRole('button', { name: 'Run options…' }).click()
    await dialog.getByRole('radio', { name: 'Watch it in a browser window' }).check()
    await dialog.getByRole('checkbox', { name: 'Step by step' }).check()
    await dialog.getByRole('button', { name: 'Run', exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`/runs/${RUNID}$`))
    expect(sent[1]).toMatchObject({
      plans: ['checkout'],
      watch: { browser: 'chromium', device: 'Desktop', stepByStep: true },
    })
  })

  test('a step waiting is shown with what lets it go', async ({ page, app }) => {
    const went: unknown[] = []
    await page.route(`**/api/runs/${RUNID}`, (route) =>
      route.fulfill({
        json: {
          status: 'running',
          plans: ['checkout'],
          waiting: {
            plan: 'Place an order',
            index: 1,
            total: 4,
            phrase: 'Click the "Order" button',
          },
        },
      }),
    )
    await page.route(`**/api/runs/${RUNID}/go`, (route) => {
      went.push(route.request().postDataJSON())
      return route.fulfill({ status: 204 })
    })
    await page.goto(app.url)
    await expect(heading(page)).toHaveText('Plans')
    await page.goto(new URL(`/runs/${RUNID}`, page.url()).href)
    const panel = page.getByRole('region', { name: 'Step by step' })
    await expect(panel).toContainText('Step 2 of 4: Click the "Order" button')
    await checkA11y(page)
    await panel.getByRole('button', { name: 'Continue' }).click()
    // the panel comes back with the next poll (this one still waits on step 2)
    await panel.getByRole('button', { name: 'Play all' }).click()
    await expect.poll(() => went).toEqual([{ plan: 'Place an order', index: 1 }, { all: true }])
    await expect(panel.getByRole('button', { name: 'Stop the run' })).toBeVisible()
  })

  test('a repeated cell says how many times it passed', async ({ page, app }) => {
    await page.route(`**/api/runs/${RUNID}`, (route) =>
      route.fulfill({
        json: {
          status: 'done',
          version: 1,
          id: RUNID,
          startedAt: '2026-12-01T10:00:00.000Z',
          finishedAt: '2026-12-01T10:00:05.000Z',
          projectName: 'Demo shop',
          cells: [
            {
              plan: 'checkout',
              browser: 'chromium',
              device: 'Desktop',
              status: 'flaky',
              durationMs: 1,
              repeats: { passed: 4, total: 5 },
            },
          ],
          summary: { passed: 0, failed: 0, flaky: 1, notRun: 0, notApplicable: 0, ok: true },
        },
      }),
    )
    await page.goto(app.url)
    await expect(heading(page)).toHaveText('Plans')
    await page.goto(new URL(`/runs/${RUNID}`, page.url()).href)
    await expect(row(page, 'Place an order')).toContainText('4/5')
  })
})

test('a plan can be filmed in a human way, the pointer drawn or not', async ({ page, app }) => {
  const file = join(app.dir, 'allgreen', 'project.json')
  const project = JSON.parse(await readFile(file, 'utf8'))
  let sent: unknown
  await page.route('**/api/runs', (route) => {
    if (route.request().method() !== 'POST') return route.fallback()
    sent = route.request().postDataJSON()
    return route.fulfill({ json: { id: RUN_ID } })
  })
  await page.route(runUrl, (route) => route.fulfill({ json: { status: 'running' } }))
  await page.goto(app.url)
  await page.getByRole('link', { name: 'Place an order', exact: true }).click()
  await page.getByRole('button', { name: 'Run options…' }).click()
  const dialog = page.getByRole('dialog', { name: 'Run options' })
  await dialog.getByRole('radio', { name: 'Film it, played like a person' }).check()
  const pointer = dialog.getByRole('checkbox', { name: 'Show the pointer' })
  await expect(pointer).toBeChecked()
  await expect(dialog.getByText('will not show the animations')).toHaveCount(0)
  await checkA11y(page)
  await pointer.uncheck()
  await dialog.getByRole('button', { name: 'Run', exact: true }).click()
  await expect(page).toHaveURL(new RegExp(`/runs/${RUN_ID}$`))
  expect(sent).toMatchObject({ plans: ['checkout'], film: { pointer: false } })

  // a project that reduces animations: said before filming
  await writeFile(file, JSON.stringify({ ...project, conditions: { reducedMotion: true } }))
  await page.goto(app.url)
  await page.getByRole('link', { name: 'Place an order', exact: true }).click()
  await page.getByRole('button', { name: 'Run options…' }).click()
  await dialog.getByRole('radio', { name: 'Film it, played like a person' }).check()
  await expect(dialog.getByText('will not show the animations')).toBeVisible()
  await checkA11y(page)

  // every plan from the Run all menu: said as it starts
  await page.goto(app.url)
  await page.getByRole('button', { name: 'More run options' }).click()
  await page.getByRole('menuitem', { name: 'Film each plan, played like a person' }).click()
  await expect(page.getByText('will not show the animations').first()).toBeVisible()
})

test('a filmed run shows a video of every plan, passed ones too', async ({ page, app }) => {
  const cell = (plan: string, status: string, videos?: string[]) => ({
    plan,
    browser: 'chromium',
    device: 'Desktop',
    status,
    durationMs: 1,
    ...(videos && { videos }),
  })
  const result = (cells: unknown[]) => ({
    status: 'done',
    version: 1,
    id: RUN_ID,
    startedAt: '2026-01-01T00:00:00.000Z',
    finishedAt: '2026-01-01T00:00:05.000Z',
    projectName: 'Demo shop',
    cells,
    summary: { passed: 1, failed: 0, flaky: 0, notRun: 0, notApplicable: 0, ok: true },
  })
  let cells: unknown[] = [cell('checkout', 'passed', ['artifacts/a/one.webm'])]
  await page.route(runUrl, (route) => route.fulfill({ json: result(cells) }))
  await page.goto(app.url)
  await expect(heading(page)).toHaveText('Plans')
  await page.goto(new URL(`/runs/${RUN_ID}`, page.url()).href)
  const videos = page.getByRole('region', { name: 'Videos' })
  await expect(videos.getByRole('heading', { name: 'Place an order' })).toBeVisible()
  await expect(videos.locator('video')).toHaveCount(1)
  await expect(videos.locator('video')).toHaveAccessibleName('Place an order (Chromium · Computer)')
  await checkA11y(page)

  // a run not filmed: no videos part
  cells = [cell('checkout', 'passed')]
  await page.reload()
  await expect(heading(page)).toBeVisible()
  await expect(page.getByRole('region', { name: 'Videos' })).toHaveCount(0)
})

test('the network is recorded with any way of launching, and from the Run all menu', async ({
  page,
  app,
}) => {
  let sent: unknown
  await page.route('**/api/runs', (route) => {
    if (route.request().method() !== 'POST') return route.fallback()
    sent = route.request().postDataJSON()
    return route.fulfill({ json: { id: RUN_ID } })
  })
  await page.route(runUrl, (route) => route.fulfill({ json: { status: 'running' } }))
  const dialog = page.getByRole('dialog', { name: 'Run options' })
  const network = dialog.getByRole('checkbox', {
    name: 'Keep the network of passed plans too (.har file)',
  })
  for (const [mode, how] of [
    ['Film it, played like a person', { film: { pointer: true } }],
    ['Repeat it', { repeat: 5 }],
  ] as const) {
    await page.goto(app.url)
    await page.getByRole('link', { name: 'Place an order', exact: true }).click()
    await page.getByRole('button', { name: 'Run options…' }).click()
    await dialog.getByRole('radio', { name: mode }).check()
    await expect(network).not.toBeChecked()
    await network.check()
    await checkA11y(page)
    await dialog.getByRole('button', { name: 'Run', exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`/runs/${RUN_ID}$`))
    expect(sent).toMatchObject({ plans: ['checkout'], ...how, har: true })
  }

  // every plan: a box in the Run all menu, for Run all and the menu's other ways alike
  await page.goto(app.url)
  const more = page.getByRole('button', { name: 'More run options' })
  const keep = page.getByRole('menuitemcheckbox', { name: 'Keep the network of passed plans too' })
  await more.click()
  await expect(keep).not.toBeChecked()
  await keep.click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Run all' }).click()
  await expect(page).toHaveURL(new RegExp(`/runs/${RUN_ID}$`))
  expect(sent).toEqual(expect.objectContaining({ har: true }))
  expect(sent).not.toHaveProperty('plans')
  // not kept from one visit to the next, like the box of Run options
  await page.goto(app.url)
  await more.click()
  await expect(keep).not.toBeChecked()
  await keep.click()
  await expect(keep).toBeChecked()
  await checkA11y(page)
  await page.getByRole('menuitem', { name: 'Film each plan, played like a person' }).click()
  await expect(page).toHaveURL(new RegExp(`/runs/${RUN_ID}$`))
  expect(sent).toMatchObject({ film: { pointer: true }, har: true })
})

test("a run's network files are offered in its report, passed and failed cells alike", async ({
  page,
  app,
}) => {
  const cell = (plan: string, status: string, har?: string) => ({
    plan,
    browser: 'chromium',
    device: 'Desktop',
    status,
    durationMs: 1,
    ...(har && { har }),
  })
  const result = (cells: unknown[]) => ({
    status: 'done',
    version: 1,
    id: RUN_ID,
    startedAt: '2026-01-01T00:00:00.000Z',
    finishedAt: '2026-01-01T00:00:05.000Z',
    projectName: 'Demo shop',
    cells,
    summary: { passed: 1, failed: 1, flaky: 0, notRun: 0, notApplicable: 0, ok: false },
  })
  let cells: unknown[] = [
    cell('checkout', 'passed', 'artifacts/a/network.har'),
    cell('login', 'failed', 'artifacts/b/network.har'),
  ]
  await page.route(runUrl, (route) => route.fulfill({ json: result(cells) }))
  await page.goto(app.url)
  await expect(heading(page)).toHaveText('Plans')
  await page.goto(new URL(`/runs/${RUN_ID}`, page.url()).href)
  const files = page.getByRole('region', { name: 'Network files' })
  const links = files.getByRole('link', { name: /Download the network file/ })
  await expect(links).toHaveCount(2)
  await expect(
    files.getByRole('link', {
      name: 'Download the network file: Place an order (Chromium · Computer)',
    }),
  ).toHaveAttribute('download', 'checkout-chromium-Desktop.har')
  await expect(links.first()).toHaveAttribute('href', /network\.har/)
  // a passed plan has its file: the run kept every plan's
  await expect(files).toContainText(
    'Every plan keeps every request and answer of the page, in a .har file.',
  )
  await expect(files).toContainText('passwords too: share it only with people you trust.')
  // each line says its result: why it is there
  await expect(files.getByRole('listitem')).toHaveText([
    /^Chromium · Computer · Passed\s*Download/,
    /^Chromium · Computer · Failed\s*Download/,
  ])
  await checkA11y(page)

  // failed plans only: said so
  cells = [cell('checkout', 'passed'), cell('login', 'failed', 'artifacts/b/network.har')]
  await page.reload()
  await expect(files).toContainText(
    'Failed plans keep every request and answer of the page, in a .har file.',
  )

  // a run that did not record the network: no such part
  cells = [cell('checkout', 'passed')]
  await page.reload()
  await expect(heading(page)).toBeVisible()
  await expect(page.getByRole('region', { name: 'Network files' })).toHaveCount(0)
})

test('a screenshot opens whole, a phone one too, and zooms in and back', async ({ page, app }) => {
  await page.route(runUrl, (route) =>
    route.fulfill({
      json: {
        status: 'done',
        version: 1,
        id: RUN_ID,
        startedAt: '2026-01-01T00:00:00.000Z',
        finishedAt: '2026-01-01T00:00:05.000Z',
        projectName: 'Demo shop',
        cells: [
          {
            plan: 'checkout',
            browser: 'chromium',
            device: 'iPhone 15',
            status: 'passed',
            durationMs: 1,
            captures: [{ stepIndex: 0, name: 'Phone', path: 'artifacts/a/phone.png' }],
          },
        ],
        summary: { passed: 1, failed: 0, flaky: 0, notRun: 0, notApplicable: 0, ok: true },
      },
    }),
  )
  // a phone screenshot: far taller than wide
  await page.route('**/files/**', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="393" height="1800"><rect width="393" height="1800" fill="#ccc"/></svg>',
    }),
  )
  await page.goto(app.url)
  await expect(heading(page)).toHaveText('Plans')
  await page.goto(new URL(`/runs/${RUN_ID}`, page.url()).href)
  await page.getByRole('button', { name: 'View Phone (Chromium · iPhone 15)' }).click()
  const viewer = page.getByRole('dialog', { name: 'Phone (Chromium · iPhone 15)' })
  const img = viewer.getByRole('img', { name: 'Phone (Chromium · iPhone 15)' })
  const frame = viewer.getByRole('region', { name: 'Phone (Chromium · iPhone 15)' })
  await expect(img).toBeVisible()
  // once the window has finished opening (it grows in)
  const height = async () => Math.round((await img.boundingBox())!.height)
  let last = 0
  await expect
    .poll(async () => {
      const [before, now] = [last, await height()]
      last = now
      return now === before
    })
    .toBe(true)
  // whole: nothing to scroll
  const whole = await img.boundingBox()
  expect(await frame.evaluate((f) => f.scrollHeight <= f.clientHeight + 1)).toBe(true)
  await expect(viewer.getByRole('button', { name: 'Zoom out' })).toBeDisabled()
  await expect(viewer.getByRole('button', { name: 'Show it all' })).toBeDisabled()
  await expect(viewer).toContainText('% of its real size')
  await checkA11y(page)

  await viewer.getByRole('button', { name: 'Zoom in' }).click()
  await viewer.getByRole('button', { name: 'Zoom in' }).click()
  await expect
    .poll(async () => (await img.boundingBox())!.height)
    .toBeGreaterThan(whole!.height * 2)
  expect(await frame.evaluate((f) => f.scrollHeight > f.clientHeight)).toBe(true)
  await viewer.getByRole('button', { name: 'Show it all' }).click()
  await expect
    .poll(async () => Math.round((await img.boundingBox())!.height))
    .toBe(Math.round(whole!.height))
  await checkA11y(page)
})
