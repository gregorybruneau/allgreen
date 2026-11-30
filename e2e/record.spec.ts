import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { checkA11y, expect, test } from './fixtures.js'

const NB = ' '
const PASSWORD = 'allgreen-demo'
const step = (page: Page, n: number) => page.getByRole('group', { name: `Step ${n}`, exact: true })
const panel = (page: Page) => page.getByRole('region', { name: /^(Recording|Parcours en cours)$/ })
// launching the recording browser is the slow part, longest on Windows
const LAUNCH = { timeout: 30_000 }
const readPlan = async (dir: string, slug: string) =>
  JSON.parse(await readFile(join(dir, 'allgreen', 'plans', `${slug}.json`), 'utf8'))

/** Creates a plan named `name` and opens it; returns its slug. */
async function newPlan(page: Page, url: string, name: string): Promise<string> {
  await page.goto(url)
  await page.getByLabel('New plan name').fill(name)
  await page.getByRole('button', { name: 'Create plan' }).click()
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
  return new URL(page.url()).pathname.split('/').pop() ?? ''
}

/** Starts a recording from the editor; resolves to the page the session drives. */
async function record(page: Page, app: { recordingPage(): Page | undefined }): Promise<Page> {
  await page.getByRole('button', { name: 'Record in browser' }).click()
  await expect(panel(page).getByRole('button', { name: 'Finish' })).toBeVisible(LAUNCH)
  const session = app.recordingPage()
  if (!session) throw new Error('no recording page')
  return session
}

test('a journey clicked in the browser becomes steps of the plan', async ({ page, app }) => {
  const slug = await newPlan(page, app.url, 'Clicked')
  const session = await record(page, app)
  await expect(page.getByRole('button', { name: 'Record in browser' })).toBeDisabled()
  await expect(panel(page)).toContainText(
    'Do your journey in the window that just opened: every click',
  )
  await expect(panel(page)).toContainText('start a run first')
  await session.getByRole('link', { name: 'Shop' }).click()
  await expect(panel(page)).toContainText('Click the "Shop" link')
  await panel(page).getByRole('button', { name: 'Finish' }).click()
  await expect(panel(page)).toContainText('1 step added. Check them above')
  await expect(step(page, 1)).toContainText('Go to /')
  await expect(step(page, 2)).toContainText('Click the "Shop" link')
  await expect(step(page, 3)).toHaveCount(0)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect
    .poll(async () => (await readPlan(app.dir, slug)).steps)
    .toEqual([
      { action: 'goto', path: '/' },
      { action: 'click', target: { by: 'role', role: 'link', name: 'Shop' } },
    ])
  await expect(page.getByRole('button', { name: 'Record in browser' })).toBeEnabled()
})

test('recorded password never reaches the page or the plan', async ({ page, app }) => {
  const bodies: Promise<string>[] = []
  page.on('response', (r) => {
    if (r.url().includes('/api/recording')) bodies.push(r.text().catch(() => ''))
  })
  const slug = await newPlan(page, app.url, 'Sign in again')
  const session = await record(page, app)
  await session.goto(`${app.site}/login.html`)
  await session.getByLabel('Password').click()
  await session.getByLabel('Password').pressSequentially(PASSWORD)
  await expect(panel(page)).toContainText('Fill the "Password" textbox with')
  expect(await page.locator('body').innerText()).not.toContain(PASSWORD)
  await panel(page).getByRole('button', { name: 'Finish' }).click()
  await expect(panel(page)).toContainText('PASSWORD')
  await expect(panel(page).getByRole('link', { name: 'Open Secrets' })).toHaveAttribute(
    'href',
    '/secrets',
  )
  expect(await page.locator('body').innerText()).not.toContain(PASSWORD)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect
    .poll(async () => JSON.stringify(await readPlan(app.dir, slug)))
    .toContain('{{PASSWORD}}')
  expect(JSON.stringify(await readPlan(app.dir, slug))).not.toContain(PASSWORD)
  expect(bodies.length).toBeGreaterThan(2)
  for (const b of await Promise.all(bodies)) expect(b).not.toContain(PASSWORD)
})

test('double click is reported, not lost', async ({ page, app }) => {
  await newPlan(page, app.url, 'Twice')
  const session = await record(page, app)
  // not a link: its first click would navigate, and the second could land on the next page before it is recorded
  await session.getByRole('heading', { name: 'Demo shop' }).dblclick()
  const skipped = panel(page).getByRole('list', { name: 'Not added' })
  await expect(skipped).toContainText('Double click')
  await expect(skipped).toContainText('“Demo shop”')
  await panel(page).getByRole('button', { name: 'Finish' }).click()
  await expect(skipped).toContainText('Double click') // kept until the panel is closed
  await panel(page).getByRole('button', { name: 'Close' }).click()
  await expect(panel(page)).toHaveCount(0)
})

test('reload during recording shows the session', async ({ page, app }) => {
  await newPlan(page, app.url, 'Reloaded')
  const session = await record(page, app)
  await session.getByRole('link', { name: 'Shop' }).click()
  await expect(panel(page)).toContainText('Click the "Shop" link')
  await page.reload()
  await expect(panel(page)).toContainText('Click the "Shop" link')
  await expect(page.getByRole('button', { name: 'Record in browser' })).toBeDisabled()
  await session.close() // closing the window ends the session like "Finish"
  await expect(panel(page)).toContainText('1 step added')
  await expect(step(page, 2)).toContainText('Click the "Shop" link')
})

test('the recording panel speaks plain French and is accessible', async ({ page, app }) => {
  await newPlan(page, app.url, 'Accessible')
  await page.getByRole('combobox', { name: 'Language' }).click()
  await page.getByRole('option', { name: 'Français' }).click()
  await page.getByRole('button', { name: 'Créer en naviguant' }).click()
  const p = panel(page)
  await expect(p.getByRole('button', { name: 'Terminer le parcours' })).toBeVisible(LAUNCH)
  await expect(p).toContainText(
    'Faites votre parcours dans la fenêtre qui vient de s’ouvrir\u00a0: chaque clic et chaque saisie devient une étape.',
  )
  const session = app.recordingPage()
  // a heading, not a link: a link's first click navigates and the second could land before the recorder re-attaches
  await session?.getByRole('heading', { name: 'Demo shop' }).dblclick()
  await expect(p).toContainText(`«${NB}Demo shop${NB}»`)
  await session?.getByRole('link', { name: 'Shop' }).click() // the step the finish reports
  await expect(p).toContainText(`«${NB}Shop${NB}»`)
  await checkA11y(page)
  const text = await p.innerText()
  expect(text).not.toMatch(/enregistr|s[ée]lecteur|selector|locator|codegen/i)
  await p.getByRole('button', { name: 'Terminer le parcours' }).click()
  await expect(p).toContainText('étape')
  expect(await p.innerText()).not.toMatch(/enregistr|s[ée]lecteur|selector|locator|codegen/i)
  await checkA11y(page)
})

test('a recording belongs to the plan that started it', async ({ page, app }) => {
  const slug = await newPlan(page, app.url, 'Owner')
  const session = await record(page, app)
  await session.getByRole('link', { name: 'Shop' }).click()
  await expect(panel(page)).toContainText('Click the "Shop" link')
  await page.getByRole('link', { name: 'All plans' }).click()
  await session.close()
  await page.getByRole('link', { name: 'Place an order', exact: true }).click()
  const other = page.getByText('Steps recorded for the plan “Owner” are waiting there.')
  await expect(other).toBeVisible()
  await expect(page.getByRole('button', { name: 'Record in browser' })).toBeDisabled()
  await expect(page.getByRole('group', { name: /^Step \d+$/ })).toHaveCount(4) // nothing appended here
  await checkA11y(page)
  await page.getByRole('link', { name: 'Open “Owner”' }).click()
  await expect(page.getByRole('heading', { name: 'Owner', level: 1 })).toBeVisible()
  await expect(panel(page)).toContainText('1 step added')
  await expect(step(page, 2)).toContainText('Click the "Shop" link')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect.poll(async () => (await readPlan(app.dir, slug)).steps.length).toBe(2)
  await page.reload()
  await expect(step(page, 2)).toContainText('Click the "Shop" link')
  await expect(step(page, 3)).toHaveCount(0) // appended once
})

test('steps finished while the editor was away are appended when it comes back', async ({
  page,
  app,
}) => {
  await newPlan(page, app.url, 'Away')
  const session = await record(page, app)
  await session.getByRole('link', { name: 'Shop' }).click()
  await expect(panel(page)).toContainText('Click the "Shop" link')
  // the finish answer never reaches this page
  await page.route('**/api/recording/finish', async (route) => {
    await route.fetch()
    await route.abort()
  })
  await panel(page).getByRole('button', { name: 'Finish' }).click()
  await expect(
    page.getByRole('alert').filter({ hasText: 'Allgreen is not answering' }),
  ).toBeVisible()
  await page.unroute('**/api/recording/finish')
  await page.reload()
  await expect(panel(page)).toContainText('1 step added')
  await expect(step(page, 2)).toContainText('Click the "Shop" link')
  page.on('dialog', (d) => d.accept()) // unsaved: the browser asks before reloading
  await page.reload() // acknowledged: not appended a second time
  await expect(step(page, 1)).toContainText('Go to /')
  await expect(step(page, 2)).toHaveCount(0)
})

test('a failed finish of a session ended while away can be retried', async ({ page, app }) => {
  await newPlan(page, app.url, 'Retry')
  const session = await record(page, app)
  await session.getByRole('link', { name: 'Shop' }).click()
  await expect(panel(page)).toContainText('Click the "Shop" link')
  await page.getByRole('link', { name: 'All plans' }).click()
  await session.close()
  await page.route(
    '**/api/recording/finish',
    (route) => route.fulfill({ status: 500, json: { error: 'internal', message: 'boom' } }),
    { times: 1 },
  )
  await page.getByRole('link', { name: 'Retry', exact: true }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'boom' })).toBeVisible()
  await panel(page).getByRole('button', { name: 'Finish' }).click()
  await expect(panel(page)).toContainText('1 step added')
  await expect(step(page, 2)).toContainText('Click the "Shop" link')
})

test('recording works in the app', async ({ page, desktop }) => {
  const dir = await desktop.demo(join(desktop.home, 'Sites', 'shop'))
  await page.goto(desktop.url)
  await page.getByRole('button', { name: 'Open a folder…' }).click()
  await page.getByRole('textbox', { name: 'Folder path' }).fill(dir)
  await page.getByRole('button', { name: 'Open', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Plans', level: 1 })).toBeVisible()
  await page.getByLabel('New plan name').fill('From the app')
  await page.getByRole('button', { name: 'Create plan' }).click()
  await expect(page.getByRole('heading', { name: 'From the app', level: 1 })).toBeVisible()
  const slug = new URL(page.url()).pathname.split('/').pop() ?? ''

  await page.getByRole('button', { name: 'Record in browser' }).click()
  await expect(panel(page).getByRole('button', { name: 'Finish' })).toBeVisible(LAUNCH)
  const session = desktop.recordingPage()
  if (!session) throw new Error('no recording page')
  await session.getByRole('link', { name: 'Shop' }).click()
  await expect(panel(page)).toContainText('Click the "Shop" link')
  await panel(page).getByRole('button', { name: 'Finish' }).click()
  await expect(panel(page)).toContainText('1 step added')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect
    .poll(async () => (await readPlan(dir, slug)).steps)
    .toEqual([
      { action: 'goto', path: '/' },
      { action: 'click', target: { by: 'role', role: 'link', name: 'Shop' } },
    ])
})
