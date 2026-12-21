import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { checkA11y, expect, test } from './fixtures.js'

const nav = (page: Page) => page.getByRole('navigation', { name: /^(Main|Navigation principale)$/ })
const projectFile = (dir: string) => join(dir, 'allgreen', 'project.json')
const toast = (page: Page) => page.getByRole('region', { name: /Notifications/ })
const readProject = async (dir: string) => JSON.parse(await readFile(projectFile(dir), 'utf8'))

/** Opens a sidebar page and fills its site address with `value`. */
async function editAddress(page: Page, value: string) {
  await nav(page).getByRole('link', { name: 'Project settings' }).click()
  await page.getByLabel('Site address').fill(value)
  await page.getByRole('button', { name: 'Save' }).click()
}

test('the interface loads offline, without the token in the address, accessible in light and dark', async ({
  page,
  app,
}) => {
  await page.goto(app.url)
  // the project's settings come last, after its everyday pages
  await expect(nav(page).getByRole('link')).toHaveText([
    'Plans',
    'Runs',
    'Secrets',
    'Project settings',
  ])
  expect(new URL(page.url()).searchParams.has('token')).toBe(false)

  for (const theme of ['Light', 'Dark']) {
    await page.getByRole('button', { name: 'Theme' }).click()
    await page.getByRole('option', { name: theme }).click()
    const html = expect(page.locator('html'))
    await (theme === 'Dark' ? html.toHaveClass(/dark/) : html.not.toHaveClass(/dark/))
    await editAddress(page, 'ftp://x') // the field error is part of what axe checks
    await expect(page.getByText('Enter a full web address')).toBeVisible()
    await checkA11y(page)
    await nav(page).getByRole('link', { name: 'Secrets' }).click()
    // the refused address is still unsaved
    const leave = page.getByRole('dialog', { name: 'Leave without saving?' })
    await leave.getByRole('button', { name: 'Leave' }).click()
    await expect(page.getByRole('heading', { name: 'Secrets' })).toBeVisible()
    await checkA11y(page)
  }
  await page.reload() // the token survives a reload, the API still answers
  await expect(page.getByRole('heading', { name: 'Secrets' })).toBeVisible()
  await expect(page.getByText('PASSWORD', { exact: true })).toBeVisible()
  await expect(page.locator('html')).toHaveClass(/dark/) // the chosen theme is remembered
})

test('switching to French changes the labels and survives a reload', async ({ page, app }) => {
  await page.goto(app.url)
  await page.getByRole('combobox', { name: 'Language' }).click()
  await page.getByRole('option', { name: 'Français' }).click()
  await expect(nav(page).getByRole('link', { name: 'Projet' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  await page.reload()
  for (const name of ['Plans', 'Exécutions', 'Projet', 'Secrets'])
    await expect(nav(page).getByRole('link', { name })).toBeVisible()
})

test.describe('a French browser', () => {
  test.use({ locale: 'fr-FR' })
  test('opens in French by default', async ({ page, app }) => {
    await page.goto(app.url)
    await expect(nav(page).getByRole('link', { name: 'Projet' })).toBeVisible()
  })
})

test.describe('an empty folder', () => {
  test.use({ demo: false })
  test('empty folder offers to create a project', async ({ page, app }) => {
    await page.goto(app.url)
    await expect(page.getByRole('heading', { name: 'Create your project' })).toBeVisible()
    await checkA11y(page)
    await page.getByRole('button', { name: 'Create project' }).click() // nothing filled in
    await expect(page.getByLabel('Project name')).toBeFocused()
    await expect(page.getByText('Enter a name of 1 to 120 characters.')).toBeVisible()
    await page.getByLabel('Project name').fill('My shop')
    await page.getByLabel('Site address').fill('https://shop.example')
    await page.getByRole('button', { name: 'Create project' }).click()
    await expect(page.getByRole('heading', { name: 'Project settings' })).toBeVisible()
    await expect(page.getByLabel('Site address')).toHaveValue('https://shop.example')
    expect((await readProject(app.dir)).name).toBe('My shop')
  })
})

test('a bad site address shows an error under the field; a good one is saved', async ({
  page,
  app,
}) => {
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Project settings' }).click()
  await page.getByRole('button', { name: 'Devices' }).click() // device icons load offline too
  await expect(page.getByRole('option', { name: 'iPhone 15', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await editAddress(page, 'ftp://x')
  const field = page.getByLabel('Site address')
  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await expect(field).toBeFocused() // a failed save takes the keyboard to the first wrong field
  await expect(page.getByText('Enter a full web address')).toBeVisible()
  await field.fill('https://shop.example/')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(toast(page).getByText('Project saved')).toBeVisible()
  await expect(field).not.toHaveAttribute('aria-invalid', 'true')
  expect((await readProject(app.dir)).baseUrl).toBe('https://shop.example/')
})

test('a project changed on disk meanwhile offers to reload', async ({ page, app }) => {
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Project settings' }).click()
  await expect(page.getByLabel('Project name')).toHaveValue('Demo shop')
  await writeFile(
    projectFile(app.dir),
    JSON.stringify({ ...(await readProject(app.dir)), name: 'Renamed elsewhere' }),
  )
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Changed elsewhere' })).toBeVisible()
  await checkA11y(page)
  await page.getByRole('button', { name: 'Reload' }).click()
  await expect(page.getByLabel('Project name')).toHaveValue('Renamed elsewhere')
})

test('a secret is set then cleared, its value never shown', async ({ page, app }) => {
  const value = 'very-secret-value-42'
  const secrets = join(app.dir, 'allgreen', 'secrets.local.json')
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Secrets' }).click()
  const row = page.getByRole('listitem').filter({ hasText: 'PASSWORD' })
  await expect(row.getByText('No value yet')).toBeVisible()
  await row.getByLabel('New value for PASSWORD').fill(value)
  await row.getByRole('button', { name: 'Set' }).click()
  await expect(row.getByText('Value saved')).toBeVisible()
  await checkA11y(page)
  expect(JSON.parse(await readFile(secrets, 'utf8'))).toEqual({ PASSWORD: value })
  expect(await page.content()).not.toContain(value)
  const inputs = await page
    .locator('input')
    .evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value))
  expect(inputs).not.toContain(value)
  await row.getByRole('button', { name: 'Clear' }).click()
  await expect(row.getByText('No value yet')).toBeVisible()
  expect(JSON.parse(await readFile(secrets, 'utf8'))).toEqual({})
})

test('a project file that cannot be read is explained in plain words', async ({ page, app }) => {
  await writeFile(projectFile(app.dir), '{ "name": ')
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Project settings' }).click()
  await expect(page.getByText('The project file has problems')).toBeVisible()
  await expect(page.getByText('not written correctly')).toBeVisible()
  expect(await page.locator('main').innerText()).not.toMatch(/JSON|selector|locator|CSS/i)
  await checkA11y(page)
})

test('a page left open across a restart says how to get back in', async ({ page, app }) => {
  await page.goto(app.url)
  await expect(nav(page)).toBeVisible()
  await page.evaluate(() => sessionStorage.setItem('allgreen.token', 'from-an-earlier-run'))
  await page.reload()
  const alert = page.getByRole('alert').filter({ hasText: 'allgreen ui' })
  await expect(alert).toBeVisible()
  await expect(alert).not.toContainText('Forbidden')
  await checkA11y(page)
})

test('a browser group left empty takes the keyboard to its first box and describes why', async ({
  page,
  app,
}) => {
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Project settings' }).click()
  for (const name of ['Chromium', 'Firefox', 'WebKit'])
    await page.getByRole('checkbox', { name }).click()
  await page.getByRole('button', { name: 'Save' }).click()
  const first = page.getByRole('checkbox', { name: 'Chromium' })
  await expect(first).toBeFocused()
  await expect(first).toHaveAccessibleDescription(/Choose at least one browser/)
  await checkA11y(page)
})

test('leaving the project page with unsaved changes asks first, in the page and on reload', async ({
  page,
  app,
}) => {
  const asked: string[] = []
  page.on('dialog', (d) => (asked.push(d.type()), d.accept()))
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Project settings' }).click()
  await expect(page.getByLabel('Project name')).toHaveValue('Demo shop')
  await page.reload() // nothing changed: no question
  await expect(page.getByLabel('Project name')).toHaveValue('Demo shop')
  expect(asked).toEqual([])
  await nav(page).getByRole('link', { name: 'Plans' }).click() // untouched: leaves at once
  await expect(page.getByRole('heading', { name: 'Plans', level: 1 })).toBeVisible()

  await nav(page).getByRole('link', { name: 'Project settings' }).click()
  await page.getByLabel('Project name').fill('Changed')
  await nav(page).getByRole('link', { name: 'Plans' }).click()
  const dialog = page.getByRole('dialog', { name: 'Leave without saving?' })
  await expect(dialog).toContainText('changes to the project')
  await checkA11y(page)
  await dialog.getByRole('button', { name: 'Stay' }).click()
  await expect(page.getByLabel('Project name')).toHaveValue('Changed')
  await page.reload()
  expect(asked).toEqual(['beforeunload'])
  await expect(page.getByLabel('Project name')).toHaveValue('Demo shop')

  await page.getByLabel('Project name').fill('Saved name')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(toast(page).getByText('Project saved')).toBeVisible()
  await nav(page).getByRole('link', { name: 'Plans' }).click() // saved: no question
  await expect(page.getByRole('heading', { name: 'Plans', level: 1 })).toBeVisible()
})

test('a project naming an unknown device opens in the form, the device in error, and is fixed there', async ({
  page,
  app,
}) => {
  await writeFile(
    projectFile(app.dir),
    JSON.stringify({ ...(await readProject(app.dir)), devices: ['Desktop', 'Nokia 3310'] }),
  )
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Project settings' }).click()
  await expect(page.getByLabel('Project name')).toHaveValue('Demo shop')
  await expect(page.getByText('Choose at least one known device.')).toBeVisible()
  await expect(page.getByText('The project file has problems')).toHaveCount(0)
  const devices = page.getByRole('button', { name: 'Devices' })
  await expect(devices).toHaveAttribute('aria-invalid', 'true')
  await checkA11y(page)
  await devices.click()
  await page.getByRole('option', { name: 'Nokia 3310' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(toast(page).getByText('Project saved')).toBeVisible()
  await expect(devices).not.toHaveAttribute('aria-invalid', 'true')
  expect((await readProject(app.dir)).devices).toEqual(['Desktop'])
})

test('a secret value with an invisible character is refused in plain words', async ({
  page,
  app,
}) => {
  const secrets = join(app.dir, 'allgreen', 'secrets.local.json')
  const before = await readFile(secrets, 'utf8').catch(() => undefined)
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Secrets' }).click()
  const row = page.getByRole('listitem').filter({ hasText: 'PASSWORD' })
  await row.getByLabel('New value for PASSWORD').fill('hun\u0000ter2')
  await row.getByRole('button', { name: 'Set' }).click()
  await expect(page.getByRole('alert')).toContainText('one line')
  expect(await readFile(secrets, 'utf8').catch(() => undefined)).toBe(before)
})

test('a secrets file that cannot be read is explained in plain words', async ({ page, app }) => {
  await writeFile(join(app.dir, 'allgreen', 'secrets.local.json'), '{ "PASSWORD": ')
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Secrets' }).click()
  const alert = page.getByRole('alert')
  await expect(alert).toContainText('secrets file')
  expect(await page.locator('main').innerText()).not.toMatch(/JSON|secrets\.local|unexpected/i)
  await checkA11y(page)
})

/** Fails when the page scrolls sideways, under a light then a dark system theme. */
async function fitsWidth(page: Page) {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(width, `${colorScheme} page width`).toBeLessThanOrEqual(390)
  }
  await page.emulateMedia({ colorScheme: null })
}

test.describe('a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, secrets: true })

  test('the interface fits a 390 px phone in light and dark', async ({ page, app }) => {
    test.setTimeout(240_000)
    // one browser and one device keep the report's run short
    const project = await readProject(app.dir)
    await writeFile(
      projectFile(app.dir),
      JSON.stringify({ ...project, browsers: ['chromium'], devices: ['Desktop'] }),
    )
    await page.goto(app.url)
    await expect(page.getByRole('heading', { name: 'Plans', level: 1 })).toBeVisible()
    await expect(nav(page)).toBeHidden() // folded away in a drawer
    await fitsWidth(page)
    await checkA11y(page)

    const menu = page.getByRole('button', { name: 'Menu', exact: true })
    await menu.focus()
    await page.keyboard.press('Enter')
    await expect(nav(page).getByRole('link', { name: 'Runs' })).toBeVisible()
    await checkA11y(page)
    await page.keyboard.press('Escape')
    await expect(nav(page)).toBeHidden()

    await menu.tap()
    await nav(page).getByRole('link', { name: 'Plans' }).tap()
    await expect(nav(page)).toBeHidden() // a chosen page closes the drawer

    await page.getByRole('link', { name: 'Add a product to the cart', exact: true }).tap()
    await expect(page.getByRole('heading', { name: 'Add a product to the cart' })).toBeVisible()
    await fitsWidth(page)
    await checkA11y(page)

    await page.getByRole('button', { name: 'Run this plan' }).tap()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('All green', {
      timeout: 200_000,
    })
    await fitsWidth(page)
    await checkA11y(page)
  })

  test('a report of the full demo matrix scrolls inside its grid on a phone', async ({
    page,
    app,
  }) => {
    test.setTimeout(240_000)
    await page.goto(app.url)
    await page.getByRole('button', { name: 'Run all' }).tap()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('All green', {
      timeout: 200_000,
    })
    const grid = page.getByRole('region', { name: 'Results by plan, browser and device' })
    await expect(grid.getByRole('columnheader')).toHaveCount(7) // the plan, then 3 browsers x 2 devices
    await fitsWidth(page)
    // the six columns do not fit: the grid scrolls inside its own box, not the page
    expect(await grid.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
    await checkA11y(page)
  })
})

/** WCAG contrast ratio of two `[r, g, b]` colors (0-255). */
function contrast(a: number[], b: number[]) {
  const lum = (c: number[]) => {
    const [r, g, b] = c.map((v) => {
      const s = v / 255
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

test('disabled buttons stay readable in dark', async ({ page, app }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto(app.url)
  await page.getByRole('link', { name: 'Add a product to the cart', exact: true }).click()
  const button = page.getByRole('button', { name: 'Move step 1 up' })
  await expect(button).toBeDisabled()
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)))
  // the text color with the opacity of the button and its ancestors, over the first background behind it
  const { fg, bg } = await button.evaluate((el) => {
    // colors come as oklch(): let a canvas turn them into sRGB
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
    const rgba = (color: string) => {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
      return [r!, g!, b!, a! / 255]
    }
    let alpha = 1
    for (let e: Element | null = el; e; e = e.parentElement)
      alpha *= Number(getComputedStyle(e).opacity)
    let back: number[] = [255, 255, 255]
    for (let e: Element | null = el; e; e = e.parentElement) {
      const c = rgba(getComputedStyle(e).backgroundColor)
      if ((c[3] ?? 1) > 0) {
        back = c.slice(0, 3)
        break
      }
    }
    const c = rgba(getComputedStyle(el).color)
    const a = alpha * (c[3] ?? 1)
    return { fg: c.slice(0, 3).map((v, i) => a * v + (1 - a) * back[i]!), bg: back }
  })
  expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3)
})

test('how a run goes is set in the project settings', async ({ page, app }) => {
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Project settings' }).click()
  const run = page.getByRole('region', { name: 'Running' })
  await run.getByRole('combobox', { name: 'New tries after a failure' }).click()
  await page.getByRole('option', { name: '2', exact: true }).click()
  await run.getByRole('spinbutton', { name: 'Patience (seconds)' }).fill('20')
  await run.getByRole('spinbutton', { name: 'Stop after this many failures' }).fill('3')
  await checkA11y(page)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(toast(page).getByText('Project saved')).toBeVisible()
  const saved = JSON.parse(await readFile(join(app.dir, 'allgreen', 'project.json'), 'utf8'))
  expect(saved.run).toEqual({ retries: 2, patience: 20, maxFailures: 3 })
})

test('a banner to close and page errors that fail are set in the project settings', async ({
  page,
  app,
}) => {
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Project settings' }).click()
  const surprises = page.getByRole('region', { name: 'Banners and surprises' })
  await surprises.getByRole('switch', { name: 'Fail when the page has an error' }).click()
  await surprises.getByRole('button', { name: 'Add something to close whenever it shows' }).click()
  // left empty: said on its own field
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(
    surprises
      .getByRole('group', { name: /^When this shows/ })
      .getByText('Enter the text to look for.'),
  ).toBeVisible()
  await surprises
    .getByRole('group', { name: /^When this shows/ })
    .getByRole('textbox', { name: 'Text to look for' })
    .fill('We use cookies')
  await surprises
    .getByRole('group', { name: 'Click this to close it' })
    .getByRole('textbox', { name: 'Name shown' })
    .fill('Accept')
  await checkA11y(page)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(toast(page).getByText('Project saved')).toBeVisible()
  const saved = JSON.parse(await readFile(join(app.dir, 'allgreen', 'project.json'), 'utf8'))
  expect(saved.pageErrors).toBe(true)
  expect(saved.banners).toEqual([
    {
      shows: { by: 'text', text: 'We use cookies' },
      close: { by: 'role', role: 'button', name: 'Accept' },
    },
  ])
  // opened again: the settings show, banner included
  await page.reload()
  await expect(page.getByRole('textbox', { name: 'Project name' })).toHaveValue('Demo shop')
  await expect(
    page
      .getByRole('group', { name: /^When this shows/ })
      .getByRole('textbox', { name: 'Text to look for' }),
  ).toHaveValue('We use cookies')
})

test('the simulated conditions are set in the project settings and read back', async ({
  page,
  app,
}) => {
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Project settings' }).click()
  const group = page.getByRole('region', { name: 'What the site sees of the visitor' })
  await group.getByRole('textbox', { name: 'Language of the browser' }).fill('fr-FR')
  // a searchable list, as the project switcher
  await group.getByRole('button', { name: /^Time zone/ }).click()
  await page.getByPlaceholder('Search a city or region…').fill('Paris')
  await page.getByRole('option', { name: 'Europe/Paris' }).click()
  await expect(group.getByRole('button', { name: /^Time zone/ })).toContainText('Europe/Paris')
  await group.getByRole('combobox', { name: 'Look' }).click()
  await page.getByRole('option', { name: 'Dark' }).click()
  const browsers = page.getByRole('region', { name: 'Browsers and devices' })
  await browsers.getByRole('spinbutton', { name: 'Width' }).fill('1920')
  await browsers.getByRole('spinbutton', { name: 'Height' }).fill('1080')
  await browsers.getByRole('combobox', { name: 'Chromium plans run in' }).click()
  await page.getByRole('option', { name: 'Google Chrome installed on this computer' }).click()
  await group.getByRole('switch', { name: 'Reduce motion' }).click()
  await checkA11y(page)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(toast(page).getByText('Project saved')).toBeVisible()
  const saved = JSON.parse(await readFile(join(app.dir, 'allgreen', 'project.json'), 'utf8'))
  expect(saved.conditions).toEqual({
    locale: 'fr-FR',
    timezone: 'Europe/Paris',
    colorScheme: 'dark',
    reducedMotion: true,
    desktopSize: { width: 1920, height: 1080 },
    chromium: 'chrome',
  })
  await page.reload()
  await expect(group.getByRole('textbox', { name: 'Language of the browser' })).toHaveValue('fr-FR')
  await expect(browsers.getByRole('spinbutton', { name: 'Width' })).toHaveValue('1920')
})

test('the project settings are cards by subject, each explained, saved from a bar always at hand', async ({
  page,
  app,
}) => {
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Project settings' }).click()
  for (const name of [
    'The site',
    'Browsers and devices',
    'What the site sees of the visitor',
    'Banners and surprises',
    'Running',
  ])
    await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible()
  // nothing changed: nothing to undo
  await expect(page.getByRole('button', { name: 'Undo the changes' })).toHaveCount(0)
  await page.getByRole('textbox', { name: 'Project name' }).fill('Changed')
  await expect(page.getByRole('status').filter({ hasText: 'Unsaved changes' })).toBeVisible()
  // the save bar stays in view at the bottom, wherever the page is scrolled
  await page
    .getByRole('heading', { level: 2, name: 'The site', exact: true })
    .scrollIntoViewIfNeeded()
  await expect(page.getByRole('button', { name: 'Save' })).toBeInViewport()
  await page.getByRole('button', { name: 'Undo the changes' }).click()
  await expect(page.getByRole('textbox', { name: 'Project name' })).toHaveValue('Demo shop')
  await expect(page.getByRole('button', { name: 'Undo the changes' })).toHaveCount(0)
  await checkA11y(page)
})

test('a list or a side panel that opens leaves the page where it was', async ({ page, app }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(app.url)
  // by its tag: an open list hides the rest of the page from screen readers
  const title = page.locator('h1')
  await expect(title).toHaveText('Plans')
  const x = async () => (await title.boundingBox())!.x
  const before = await x()
  await page.getByRole('combobox', { name: 'Language' }).click()
  await expect(page.getByRole('option', { name: 'Français' })).toBeVisible()
  expect(await x()).toBe(before)
  await page.keyboard.press('Escape')
})
