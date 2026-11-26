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
    await page.goto(app.url)
    await page.getByRole('button', { name: 'Run all' }).click()
    await expect(page).toHaveURL(/\/runs\/[^/]+$/)
    await expect(heading(page)).toHaveText('All green', { timeout: RUN })
    const headers = await page.getByRole('columnheader').allInnerTexts()
    expect(headers.slice(1)).toEqual([
      'Chromium · Desktop',
      'Chromium · iPhone 15',
      'Firefox · Desktop',
      'Firefox · iPhone 15',
      'WebKit · Desktop',
      'WebKit · iPhone 15',
    ])
    for (const plan of ['Sign in', 'Add a product to the cart', 'Place an order']) {
      const cells = row(page, plan).getByRole('cell')
      await expect(cells).toHaveText(['Passed', 'Passed', 'Passed', 'N/A', 'Passed', 'Passed'])
    }
    await expect(page.getByText('Firefox does not emulate mobiles').first()).toBeAttached()
    await expect(page.getByText('iPhone = emulation')).toBeVisible()
    await checkA11y(page)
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
    await writeFile(file, JSON.stringify(plan))

    await page.getByRole('combobox', { name: 'Language' }).click()
    await page.getByRole('option', { name: 'Français' }).click()
    await page.getByRole('link', { name: 'Plans', exact: true }).click()
    await page.getByRole('link', { name: 'Add a product to the cart' }).click()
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
    await failed.click()
    const detail = page.getByRole('dialog')
    const phrase = 'Cliquer sur le bouton « Add to cart »'
    await expect(detail).toContainText(phrase)
    await expect(detail).toContainText('3 éléments correspondent à cette cible')
    const shot = detail.getByRole('img', { name: phrase })
    await expect
      .poll(() => shot.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
      .toBeGreaterThan(0)
    await expect(detail.getByRole('link', { name: /trace/i })).toHaveAttribute('download', /.zip$/)
    await expect(detail).toContainText('npx playwright show-trace')
    await checkA11y(page)
    await page.keyboard.press('Escape')
    await expect(detail).toBeHidden()
    await expect(failed).toBeFocused()

    await page.setViewportSize({ width: 390, height: 844 })
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, 'the page itself never scrolls sideways').toBe(0)

    await page.getByRole('link', { name: 'Exécutions', exact: true }).click()
    const runs = page.getByRole('main').getByRole('listitem')
    await expect(runs).toHaveCount(2)
    await expect(runs.nth(0)).toContainText('En échec')
    await expect(runs.nth(1)).toContainText('Tout est vert')
    await checkA11y(page)
    await runs.nth(1).getByRole('link').click()
    await expect(heading(page)).toHaveText('Tout est vert')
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
