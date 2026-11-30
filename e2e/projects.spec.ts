import { existsSync } from 'node:fs'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { checkA11y, expect, test } from './fixtures.js'

const heading = (page: Page) => page.getByRole('heading', { level: 1 })
const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' })
const projects = (page: Page) => page.getByRole('list', { name: 'My projects' })

/** Opens the project in `dir` from "My projects" by typing its path, as in a browser without the app's shell. */
async function openByPath(page: Page, dir: string) {
  await page.getByRole('button', { name: 'Open a folder…' }).click()
  await page.getByRole('textbox', { name: 'Folder path' }).fill(dir)
  await page.getByRole('button', { name: 'Open', exact: true }).click()
  await expect(heading(page)).toHaveText('Plans')
}

test('an empty list, then the demo opened by its path lists its plans', async ({
  page,
  desktop,
}) => {
  const dir = await desktop.demo(join(desktop.home, 'Sites', 'shop'))
  // a sync service's copy of a plan is explained, never shown as a broken plan
  await writeFile(join(dir, 'allgreen', 'plans', 'checkout 2.json'), '{}')
  await page.goto(desktop.url)
  await expect(heading(page)).toHaveText('My projects')
  await expect(page.getByText('No projects yet.')).toBeVisible()
  await openByPath(page, dir)
  await expect(page.getByRole('link', { name: 'Place an order' })).toBeVisible()
  await expect(
    page.getByText(
      "Conflict copy of “checkout” — open it to compare, then delete the one you don't want",
    ),
  ).toBeVisible()
  await expect(page.getByText('To fix')).toHaveCount(0)

  await nav(page).getByRole('link', { name: 'My projects' }).click()
  await expect(heading(page)).toHaveText('My projects')
  const item = projects(page).getByRole('listitem')
  await expect(item).toHaveCount(1)
  await expect(item).toContainText('Demo shop')
  await expect(item).toContainText(dir)
  await expect(item).toContainText('3 plans')
  await expect(item).toContainText('just now') // never a count of seconds, so never flaky
  // the project open is marked, and named above the menu
  await expect(item).toContainText('Open now')
  await expect(page.getByText('Current project')).toBeVisible()
  await expect(item.getByRole('button', { name: 'Open Demo shop' })).toHaveCount(0)
  await item.getByRole('link', { name: 'Show Demo shop' }).click()
  await expect(heading(page)).toHaveText('Plans')
})

/** Opens the demo project in the app, gives it its secret and starts a run; resolves to the report's address. */
async function startRun(
  page: Page,
  desktop: { url: string; home: string; demo(d: string): Promise<string> },
) {
  const dir = await desktop.demo(join(desktop.home, 'Sites', 'shop'))
  await page.goto(desktop.url)
  await openByPath(page, dir)
  // in the app the secrets live in the keychain, not in the project's folder
  await nav(page).getByRole('link', { name: 'Secrets' }).click()
  const secret = page.getByRole('listitem').filter({ hasText: 'PASSWORD' })
  await secret.getByLabel('New value for PASSWORD').fill('allgreen-demo')
  await secret.getByRole('button', { name: 'Set' }).click()
  await expect(secret.getByText('Value saved')).toBeVisible()
  await nav(page).getByRole('link', { name: 'Plans' }).click()
  await page.getByRole('button', { name: 'Run all' }).click()
  await expect(page).toHaveURL(/\/runs\/[^/]+$/)
  return page.url()
}

test('leaving during a run offers stop or wait', async ({ page, desktop }) => {
  const report = await startRun(page, desktop)
  const dialog = page.getByRole('dialog', { name: 'A run is in progress' })
  await nav(page).getByRole('link', { name: 'My projects' }).click()
  await expect(dialog).toBeVisible()
  await checkA11y(page)
  await dialog.getByRole('button', { name: 'Wait' }).click()
  await expect(dialog).toBeHidden()
  expect(page.url()).toBe(report)
  await expect(heading(page)).toHaveText('Running…')

  await nav(page).getByRole('link', { name: 'My projects' }).click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape') // Escape waits
  await expect(dialog).toBeHidden()
  expect(page.url()).toBe(report)

  await nav(page).getByRole('link', { name: 'My projects' }).click()
  await dialog.getByRole('button', { name: 'Stop the run' }).click()
  await expect(heading(page)).toHaveText('My projects')
  await expect(projects(page).getByRole('listitem')).toContainText('Demo shop')
  // stopped, not just left: another project may be opened at once
  const other = await desktop.demo(join(desktop.home, 'Sites', 'other'))
  await openByPath(page, other)
  // and switched back from the list
  await nav(page).getByRole('link', { name: 'My projects' }).click()
  await projects(page).getByRole('button', { name: 'Open Demo shop' }).click()
  await expect(heading(page)).toHaveText('Plans')
})

test('stopping a run shows progress', async ({ page, desktop }) => {
  await startRun(page, desktop)
  // the stop is held back, to see what the page shows while it waits
  let release!: () => void
  const held = new Promise<void>((r) => (release = r))
  await page.route('**/api/runs/*/stop', async (route) => {
    await held
    await route.continue()
  })
  const dialog = page.getByRole('dialog', { name: 'A run is in progress' })
  await nav(page).getByRole('link', { name: 'My projects' }).click()
  await dialog.getByRole('button', { name: 'Stop the run' }).click()
  await expect(dialog.getByRole('status')).toHaveText('Stopping the run…')
  await expect(dialog.getByRole('button', { name: 'Wait' })).toBeDisabled()
  await expect(dialog.getByRole('button', { name: 'Stop the run' })).toBeDisabled()
  await checkA11y(page)
  await expect(heading(page)).not.toHaveText('My projects')
  release()
  await expect(heading(page)).toHaveText('My projects')
  await expect(dialog).toBeHidden()
})

test('app wording never mentions the terminal', async ({ page, desktop }) => {
  await page.goto(desktop.url)
  await openByPath(page, await desktop.demo(join(desktop.home, 'Sites', 'shop')))
  const noTerminal = async () =>
    expect(await page.locator('body').innerText()).not.toMatch(/npx|terminal/i)

  await page.route('**/api/runs', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({
          status: 409,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'browsersMissing', message: 'x', browsers: ['webkit'] }),
        })
      : route.continue(),
  )
  await page.getByRole('button', { name: 'Run all' }).click()
  await expect(
    page.getByText('Some browsers are missing: webkit. Get them from the Browsers screen.'),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Browsers', exact: true }).last()).toHaveAttribute(
    'href',
    '/browsers',
  )
  await noTerminal()
  await page.unroute('**/api/runs')

  await desktop.close()
  await page.getByRole('button', { name: 'Run all' }).click()
  await expect(
    page.getByText('Allgreen stopped answering. Quit it and open it again.'),
  ).toBeVisible()
  await noTerminal()
})

test('a project whose folder is gone can be removed, keeping its data unless asked', async ({
  page,
  desktop,
}) => {
  const dir = await desktop.demo(join(desktop.home, 'Sites', 'shop'))
  await page.goto(desktop.url)
  await openByPath(page, dir)
  await nav(page).getByRole('link', { name: 'My projects' }).click()
  await expect(projects(page).getByRole('listitem')).toContainText('3 plans')
  // its runs, sessions and data live in the app's folder
  const listed = await page.request.get(new URL('/api/app/projects', desktop.url).href, {
    headers: { 'x-allgreen-token': desktop.token },
  })
  const [{ key }] = (await listed.json()) as [{ key: string }]
  const data = join(desktop.dataDir, 'projects', key)
  await mkdir(data, { recursive: true })
  await writeFile(join(data, 'kept'), '')
  await rm(dir, { recursive: true })
  await page.reload()

  const item = projects(page).getByRole('listitem')
  await expect(item).toContainText('Folder not found')
  await expect(item.getByRole('button', { name: 'Find it…' })).toBeVisible()
  await item.getByRole('button', { name: 'Remove' }).click()
  const dialog = page.getByRole('dialog')
  const wipe = dialog.getByRole('checkbox', {
    name: 'Also delete its runs, sign-in sessions and secrets',
  })
  await expect(wipe).not.toBeChecked()
  await checkA11y(page)
  await dialog.getByRole('button', { name: 'Remove' }).click()
  await expect(dialog).toBeHidden()
  await expect(projects(page)).toBeHidden()
  await expect(page.getByText('No projects yet.')).toBeVisible()
  expect(existsSync(join(data, 'kept'))).toBe(true)
})

test('a synced folder is explained in plain words when opened', async ({ page, desktop }) => {
  const dir = await desktop.demo(
    join(desktop.home, 'Library', 'CloudStorage', 'iCloud Drive', 'shop'),
  )
  await page.goto(desktop.url)
  await openByPath(page, dir)
  await expect(
    page.getByText(
      'This folder is synced by iCloud. Your plans are safe there; Allgreen keeps runs and secrets on this computer only. If two computers edit the same plan, you may see conflict copies.',
    ),
  ).toBeVisible()
})

test('My projects is accessible in light and dark, in English and French', async ({
  page,
  desktop,
}) => {
  await desktop.demo(join(desktop.home, 'Sites', 'shop'))
  const gone = await desktop.demo(join(desktop.home, 'Sites', 'old'))
  await page.goto(desktop.url)
  await openByPath(page, gone)
  await nav(page).getByRole('link', { name: 'My projects' }).click()
  await openByPath(page, join(desktop.home, 'Sites', 'shop'))
  await rm(gone, { recursive: true })
  await nav(page).getByRole('link', { name: 'My projects' }).click()
  await expect(projects(page).getByRole('listitem')).toHaveCount(2)
  await expect(projects(page)).toContainText('Folder not found')
  await page.getByRole('button', { name: 'New' }).click()
  await checkA11y(page)
  await page.getByRole('combobox', { name: 'Language' }).click()
  await page.getByRole('option', { name: 'Français' }).click()
  await expect(heading(page)).toHaveText('Mes projets')
  await expect(page.getByRole('list', { name: 'Mes projets' })).toContainText('Dossier introuvable')
  await expect(page.getByRole('textbox', { name: 'Chemin du dossier' })).toBeVisible()
  await checkA11y(page)
})

test.describe('in French', () => {
  test.use({ locale: 'fr-FR' })

  test('a folder that is not a project is refused in French', async ({ page, desktop }) => {
    const empty = join(desktop.home, 'Sites', 'empty')
    await mkdir(empty, { recursive: true })
    await page.goto(desktop.url)
    await page.getByRole('button', { name: 'Ouvrir un dossier…' }).click()
    await page.getByRole('textbox', { name: 'Chemin du dossier' }).fill(empty)
    await page.getByRole('button', { name: 'Ouvrir', exact: true }).click()
    await expect(page.getByRole('alert')).toHaveText(
      `${empty} n’est pas un projet Allgreen\u00a0: il n’a pas de dossier allgreen avec les réglages du projet. Choisissez un autre dossier, ou créez un projet avec Nouveau.`,
    )
  })
})

test('with the app’s folder dialog, a refused folder is explained', async ({ page, desktop }) => {
  const empty = join(desktop.home, 'Sites', 'empty')
  await mkdir(empty, { recursive: true })
  await page.addInitScript((dir) => {
    Object.assign(window, { allgreenShell: { pickFolder: async () => dir } })
  }, empty)
  await page.goto(desktop.url)
  await page.getByRole('button', { name: 'Open a folder…' }).click()
  await expect(page.getByRole('alert')).toContainText(`${empty} is not an Allgreen project`)
  await expect(page.getByRole('textbox', { name: 'Folder path' })).toHaveCount(0)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('My projects fits a 390 px phone', async ({ page, desktop }) => {
    const dir = await desktop.demo(join(desktop.home, 'a-rather-long-folder-name', 'shop'))
    await page.goto(desktop.url)
    await expect(heading(page)).toHaveText('My projects')
    await page.getByRole('button', { name: 'Open a folder…' }).click()
    await page.getByRole('textbox', { name: 'Folder path' }).fill(dir)
    await page.getByRole('button', { name: 'Open', exact: true }).click()
    await expect(heading(page)).toHaveText('Plans')
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.getByRole('dialog').getByRole('link', { name: 'My projects' }).click()
    await expect(projects(page).getByRole('listitem')).toContainText('Demo shop')
    await page.getByRole('button', { name: 'New' }).click()
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme })
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width, `${colorScheme} page width`).toBeLessThanOrEqual(390)
    }
  })
})
