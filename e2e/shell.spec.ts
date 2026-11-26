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
  await nav(page).getByRole('link', { name: 'Project' }).click()
  await page.getByLabel('Site address').fill(value)
  await page.getByRole('button', { name: 'Save' }).click()
}

test('the interface loads offline, without the token in the address, accessible in light and dark', async ({
  page,
  app,
}) => {
  await page.goto(app.url)
  for (const name of ['Plans', 'Runs', 'Project', 'Secrets'])
    await expect(nav(page).getByRole('link', { name })).toBeVisible()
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
    await expect(page.getByRole('heading', { name: 'Project' })).toBeVisible()
    await expect(page.getByLabel('Site address')).toHaveValue('https://shop.example')
    expect((await readProject(app.dir)).name).toBe('My shop')
  })
})

test('a bad site address shows an error under the field; a good one is saved', async ({
  page,
  app,
}) => {
  await page.goto(app.url)
  await nav(page).getByRole('link', { name: 'Project' }).click()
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
  await nav(page).getByRole('link', { name: 'Project' }).click()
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
  await nav(page).getByRole('link', { name: 'Project' }).click()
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
  await nav(page).getByRole('link', { name: 'Project' }).click()
  for (const name of ['Chromium', 'Firefox', 'WebKit'])
    await page.getByRole('checkbox', { name }).click()
  await page.getByRole('button', { name: 'Save' }).click()
  const first = page.getByRole('checkbox', { name: 'Chromium' })
  await expect(first).toBeFocused()
  await expect(first).toHaveAccessibleDescription(/Choose at least one browser/)
  await checkA11y(page)
})
