import { existsSync } from 'node:fs'
import { mkdir, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { checkA11y, expect, test } from './fixtures.js'

const heading = (page: Page) => page.getByRole('heading', { level: 1 })
const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' })
const projects = (page: Page) => page.getByRole('list', { name: 'My projects' })
const switcher = (page: Page) => page.getByRole('button', { name: /^Switch project/ })

/** Asks for "My projects" from the project switcher at the top of the sidebar (a run may hold it back). */
async function toAllProjects(page: Page) {
  await switcher(page).click()
  await page.getByRole('option', { name: 'All projects…' }).click()
}
async function allProjects(page: Page) {
  await toAllProjects(page)
  await expect(heading(page)).toHaveText('My projects')
}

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
  // nothing open yet: the switcher asks to choose, and leads to the list
  await expect(switcher(page)).toHaveAccessibleName('Switch project: Choose a project')
  await switcher(page).click()
  await expect(page.getByRole('option')).toHaveText(['All projects…'])
  await page.keyboard.press('Escape')
  await openByPath(page, dir)
  await expect(page.getByRole('link', { name: 'Place an order', exact: true })).toBeVisible()
  await expect(
    page.getByText(
      "Conflict copy of “checkout”: open it to compare, then delete the one you don't want",
    ),
  ).toBeVisible()
  await expect(page.getByText('To fix')).toHaveCount(0)

  await allProjects(page)
  await expect(heading(page)).toHaveText('My projects')
  const item = projects(page).getByRole('listitem')
  await expect(item).toHaveCount(1)
  await expect(item).toContainText('Demo shop')
  await expect(item).toContainText(dir)
  await expect(item).toContainText('3 plans')
  await expect(item).toContainText('just now') // never a count of seconds, so never flaky
  // the project open is marked, and named by the switcher
  await expect(item).toContainText('Open now')
  await expect(switcher(page)).toHaveAccessibleName('Switch project: Demo shop')
  // nothing to click on the project already open: a mark, no button
  await expect(item.getByRole('button')).toHaveCount(0)
  await expect(item.getByRole('link')).toHaveCount(0)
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
  await toAllProjects(page)
  await expect(dialog).toBeVisible()
  await checkA11y(page)
  await dialog.getByRole('button', { name: 'Wait' }).click()
  await expect(dialog).toBeHidden()
  expect(page.url()).toBe(report)
  await expect(heading(page)).toHaveText('Running…')

  await toAllProjects(page)
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape') // Escape waits
  await expect(dialog).toBeHidden()
  expect(page.url()).toBe(report)

  await toAllProjects(page)
  await dialog.getByRole('button', { name: 'Stop the run' }).click()
  await expect(heading(page)).toHaveText('My projects')
  await expect(projects(page).getByRole('listitem')).toContainText('Demo shop')
  // stopped, not just left: another project may be opened at once
  const other = await desktop.demo(join(desktop.home, 'Sites', 'other'))
  await openByPath(page, other)
  // and switched back from the list
  await allProjects(page)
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
  await toAllProjects(page)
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
  await allProjects(page)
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
  await allProjects(page)
  await openByPath(page, join(desktop.home, 'Sites', 'shop'))
  await rm(gone, { recursive: true })
  await allProjects(page)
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
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /^Switch project/ })
      .click()
    await page.getByRole('option', { name: 'All projects…' }).click()
    await expect(projects(page).getByRole('listitem')).toContainText('Demo shop')
    await page.getByRole('button', { name: 'New' }).click()
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme })
      const width = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(width, `${colorScheme} page width`).toBeLessThanOrEqual(390)
    }
  })
})

/** Two demo projects, `shop` (Demo shop) then `other` (Other shop) opened last. */
async function twoProjects(
  page: Page,
  desktop: { url: string; home: string; demo(d: string): Promise<string> },
) {
  const shop = await desktop.demo(join(desktop.home, 'Sites', 'shop'))
  const other = await desktop.demo(join(desktop.home, 'Sites', 'other'))
  const settings = join(other, 'allgreen', 'project.json')
  await writeFile(settings, (await readFile(settings, 'utf8')).replace('Demo shop', 'Other shop'))
  await page.goto(desktop.url)
  await openByPath(page, shop)
  await allProjects(page)
  await openByPath(page, other)
  return { shop, other }
}

test('the switcher names the open project and switches to another', async ({ page, desktop }) => {
  await twoProjects(page, desktop)
  await expect(switcher(page)).toHaveAccessibleName('Switch project: Other shop')
  // Other shop was opened last, yet My projects lists by name, as the switcher does
  await allProjects(page)
  const items = projects(page).getByRole('listitem')
  await expect(items.first()).toContainText('Demo shop')
  await expect(items.last()).toContainText('Other shop')
  await switcher(page).click()
  // alphabetical, never by last use: the order stays put from one switch to the next
  // the open one says so in words, not only with its check mark
  await expect(page.getByRole('option')).toHaveText([
    'Demo shop',
    /^Other shop\s*Open now$/,
    'All projects…',
  ])
  await checkA11y(page)
  await page.getByRole('option', { name: 'Demo shop' }).click()
  await expect(heading(page)).toHaveText('Plans')
  await expect(switcher(page)).toHaveAccessibleName('Switch project: Demo shop')
  await expect(page.getByRole('link', { name: 'Place an order', exact: true })).toBeVisible()
})

test('switching during a run asks first', async ({ page, desktop }) => {
  await twoProjects(page, desktop)
  await nav(page).getByRole('link', { name: 'Secrets' }).click()
  const secret = page.getByRole('listitem').filter({ hasText: 'PASSWORD' })
  await secret.getByLabel('New value for PASSWORD').fill('allgreen-demo')
  await secret.getByRole('button', { name: 'Set' }).click()
  await expect(secret.getByText('Value saved')).toBeVisible()
  await nav(page).getByRole('link', { name: 'Plans' }).click()
  await page.getByRole('button', { name: 'Run all' }).click()
  await expect(page).toHaveURL(/\/runs\/[^/]+$/)
  const report = page.url()

  await switcher(page).click()
  await page.getByRole('option', { name: 'Demo shop' }).click()
  const dialog = page.getByRole('dialog', { name: 'A run is in progress' })
  await dialog.getByRole('button', { name: 'Wait' }).click()
  await expect(dialog).toBeHidden()
  expect(page.url()).toBe(report)
  await expect(switcher(page)).toHaveAccessibleName('Switch project: Other shop')

  // a stop that fails is said where the user is, and nothing else changes
  await page.route('**/api/runs/*/stop', (route) =>
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: '{"error":"x","message":"x"}',
    }),
  )
  await switcher(page).click()
  await page.getByRole('option', { name: 'Demo shop' }).click()
  await dialog.getByRole('button', { name: 'Stop the run' }).click()
  // the toast's own text (its announcement for screen readers holds it too)
  await expect(
    page.getByText('Allgreen hit an unexpected problem: x', { exact: true }),
  ).toBeVisible()
  expect(page.url()).toBe(report)
  await expect(switcher(page)).toHaveAccessibleName('Switch project: Other shop')
})

test('a project gone since the list was read is explained', async ({ page, desktop }) => {
  const { shop } = await twoProjects(page, desktop)
  await switcher(page).click()
  await expect(page.getByRole('option', { name: 'Demo shop' })).toBeVisible()
  await rm(shop, { recursive: true })
  await page.getByRole('option', { name: 'Demo shop' }).click()
  await expect(heading(page)).toHaveText('My projects')
  await expect(page.getByRole('status')).toContainText(shop)
})

test('at launch, with nothing open, the switcher lists the known projects', async ({
  page,
  desktop,
}) => {
  const shop = await realpath(await desktop.demo(join(desktop.home, 'Sites', 'shop')))
  await mkdir(desktop.dataDir, { recursive: true })
  await writeFile(
    join(desktop.dataDir, 'projects.json'),
    JSON.stringify({ projects: [{ dir: shop, name: 'Demo shop' }] }),
  )
  await page.goto(desktop.url)
  await expect(heading(page)).toHaveText('My projects')
  await switcher(page).click()
  await expect(page.getByRole('option')).toHaveText(['Demo shop', 'All projects…'])
  await page.getByRole('option', { name: 'Demo shop' }).click()
  await expect(heading(page)).toHaveText('Plans')
})

test('a project found at its new place is opened there from the switcher', async ({
  page,
  desktop,
}) => {
  const { shop } = await twoProjects(page, desktop)
  await rm(shop, { recursive: true })
  const moved = await desktop.demo(join(desktop.home, 'Moved', 'shop'))
  await allProjects(page)
  const item = projects(page).getByRole('listitem').filter({ hasText: 'Folder not found' })
  await item.getByRole('button', { name: 'Find it…' }).click()
  await page.getByRole('textbox', { name: 'Folder path' }).fill(moved)
  await page.getByRole('button', { name: 'Use this folder' }).click()
  await expect(projects(page)).not.toContainText('Folder not found')
  await switcher(page).click()
  await page.getByRole('option', { name: 'Demo shop' }).click()
  await expect(heading(page)).toHaveText('Plans')
  await expect(switcher(page)).toHaveAccessibleName('Switch project: Demo shop')
})

test('with many projects, the switcher can be searched and scrolls', async ({ page, desktop }) => {
  const listed = []
  for (let i = 1; i <= 12; i++) {
    const dir = await realpath(await desktop.demo(join(desktop.home, 'Sites', `shop-${i}`)))
    const settings = join(dir, 'allgreen', 'project.json')
    await writeFile(settings, (await readFile(settings, 'utf8')).replace('Demo shop', `Shop ${i}`))
    listed.push({ dir, name: `Shop ${i}` })
  }
  await mkdir(desktop.dataDir, { recursive: true })
  await writeFile(join(desktop.dataDir, 'projects.json'), JSON.stringify({ projects: listed }))
  await page.goto(desktop.url)
  await switcher(page).click()
  const menu = page.getByRole('listbox')
  // numbers in their natural order
  await expect(menu.getByRole('option').nth(1)).toHaveText('Shop 2')
  const viewport = page.locator('[data-slot=viewport]:has([role=option])')
  expect(await viewport.evaluate((v) => v.scrollHeight > v.clientHeight)).toBe(true)
  await checkA11y(page)
  await page.getByPlaceholder('Search projects').fill('11')
  await expect(menu.getByRole('option')).toHaveText(['Shop 11'])
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(heading(page)).toHaveText('Plans')
  await expect(switcher(page)).toHaveAccessibleName('Switch project: Shop 11')
})

test('with a few projects, the switcher has no search box', async ({ page, desktop }) => {
  await twoProjects(page, desktop)
  await switcher(page).click()
  await expect(page.getByPlaceholder('Search projects')).toHaveCount(0)
})

test('in the app, a screenshot opens whole and shows its folder', async ({ page, desktop }) => {
  const dir = await desktop.demo(join(desktop.home, 'Sites', 'shop'))
  await page.goto(desktop.url)
  await openByPath(page, dir)
  const run = '2026-11-27T10-00-00-000Z'
  const done = {
    status: 'done',
    version: 1,
    id: run,
    startedAt: '2026-11-27T10:00:00.000Z',
    finishedAt: '2026-11-27T10:00:05.000Z',
    projectName: 'Demo shop',
    cells: [
      {
        plan: 'login',
        browser: 'chromium',
        device: 'Desktop',
        status: 'passed',
        durationMs: 10,
        captures: [
          { stepIndex: 0, name: 'Home', path: 'artifacts/cell/shot.png' },
          { stepIndex: 1, name: 'order.txt', path: 'artifacts/cell/order.dat', file: true },
        ],
      },
    ],
    summary: { passed: 1, failed: 0, flaky: 0, notRun: 0, notApplicable: 0, ok: true },
  }
  await page.route(`**/api/runs/${run}`, (route) => route.fulfill({ json: done }))
  await page.route('**/files/**', (route) =>
    route.fulfill({
      contentType: 'image/png',
      body: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        'base64',
      ),
    }),
  )
  const revealed: unknown[] = []
  await page.route(`**/api/runs/${run}/reveal`, (route) => {
    revealed.push(route.request().postDataJSON())
    return route.fulfill({ status: 202, json: {} })
  })
  await page.goto(new URL(`/runs/${run}`, page.url()).href)
  await page.getByRole('button', { name: 'View Home (Chromium · Computer)' }).click()
  const viewer = page.getByRole('dialog', { name: 'Home (Chromium · Computer)' })
  await expect(viewer.getByRole('img')).toBeVisible()
  await expect(viewer.getByRole('link', { name: 'Open in a new tab' })).toHaveCount(0)
  await viewer.getByRole('button', { name: 'Show in its folder' }).click()
  await expect.poll(() => revealed).toEqual([{ file: 'artifacts/cell/shot.png' }])
  await page.keyboard.press('Escape')
  // a file the click downloaded: never opened here, shown in its folder
  const files = page.getByRole('region', { name: 'Screenshots and files downloaded' })
  await expect(files.getByRole('heading', { name: 'order.txt' })).toBeVisible()
  await files
    .getByRole('button', { name: 'Show in its folder: order.txt (Chromium · Computer)' })
    .click()
  await expect.poll(() => revealed).toHaveLength(2)
  expect(revealed[1]).toEqual({ file: 'artifacts/cell/order.dat' })
  await checkA11y(page)
})

test('in the app, a network file is saved to Downloads, said so, and shown in its folder', async ({
  page,
  desktop,
}) => {
  const dir = await desktop.demo(join(desktop.home, 'Sites', 'shop'))
  await page.goto(desktop.url)
  await openByPath(page, dir)
  const run = '2026-11-27T10-00-00-000Z'
  await page.route(`**/api/runs/${run}`, (route) =>
    route.fulfill({
      json: {
        status: 'done',
        version: 1,
        id: run,
        startedAt: '2026-11-27T10:00:00.000Z',
        finishedAt: '2026-11-27T10:00:05.000Z',
        projectName: 'Demo shop',
        cells: [
          {
            plan: 'login',
            browser: 'chromium',
            device: 'Desktop',
            status: 'passed',
            durationMs: 10,
            har: 'artifacts/cell/network.har',
          },
        ],
        summary: { passed: 1, failed: 0, flaky: 0, notRun: 0, notApplicable: 0, ok: true },
      },
    }),
  )
  const saved: unknown[] = []
  await page.route(`**/api/runs/${run}/save`, (route) => {
    saved.push(route.request().postDataJSON())
    return route.fulfill({ json: { name: 'login-chromium-Desktop.har' } })
  })
  let revealed = 0
  await page.route('**/api/export/reveal', (route) => {
    revealed++
    return route.fulfill({ status: 202, json: {} })
  })
  await page.goto(new URL(`/runs/${run}`, page.url()).href)
  await page
    .getByRole('region', { name: 'Network files' })
    .getByRole('button', { name: 'Download the network file: Sign in (Chromium · Computer)' })
    .click()
  await expect
    .poll(() => saved)
    .toEqual([{ file: 'artifacts/cell/network.har', name: 'login-chromium-Desktop.har' }])
  const toast = page.getByRole('region', { name: /Notifications/ })
  await expect(toast).toContainText('Saved to Downloads: login-chromium-Desktop.har')
  await checkA11y(page)
  await toast.getByRole('button', { name: 'Show in its folder' }).click()
  await expect.poll(() => revealed).toBe(1)
})

test.describe('a newer version published', () => {
  test.use({ published: '9.9.9' })

  test('the desktop app says so, links to its download page, and the message can be closed', async ({
    page,
    desktop,
  }) => {
    await page.goto(desktop.url)
    await expect(heading(page)).toHaveText('My projects')
    const news = page.getByRole('status').filter({ hasText: 'A new version of Allgreen is out' })
    await expect(news).toContainText(/Version 9\.9\.9 is available; you have \d+\.\d+\.\d+\./)
    await expect(news.getByRole('link', { name: /Download it/ })).toHaveAttribute(
      'href',
      'https://github.com/gregorybruneau/allgreen/releases/tag/v9.9.9',
    )
    await checkA11y(page)
    await news.getByRole('button', { name: /close/i }).click()
    await expect(news).toBeHidden()
  })
})

test('the same version as published: nothing said', async ({ page, desktop }) => {
  await page.goto(desktop.url)
  await expect(heading(page)).toHaveText('My projects')
  await expect(page.getByText('A new version of Allgreen is out')).toHaveCount(0)
})

test('in the desktop app, the runs page opens the folder of every run', async ({
  page,
  desktop,
}) => {
  const asked: string[] = []
  await page.route('**/api/runs/reveal', (route) => {
    asked.push(route.request().method())
    return route.fulfill({ status: 202, json: {} })
  })
  await page.goto(desktop.url)
  await openByPath(page, await desktop.demo(join(desktop.home, 'Sites', 'shop')))
  await page.route(/\/api\/runs$/, (route) =>
    route.fulfill({
      json: [
        {
          id: '2026-11-29T10-00-00-000Z',
          startedAt: '2026-11-29T10:00:00.000Z',
          status: 'interrupted',
          bytes: 2048,
        },
      ],
    }),
  )
  await nav(page).getByRole('link', { name: 'Runs', exact: true }).click()
  await page.getByRole('button', { name: 'Open the folder' }).click()
  await expect.poll(() => asked).toEqual(['POST'])
  await checkA11y(page)
})
