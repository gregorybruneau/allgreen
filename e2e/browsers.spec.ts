import type { BrowserTools } from '../src/core/browsers.js'
// the server tells the error by class: the one it was built with, from dist
const { BrowserInstallError } = (await import(
  new URL('../dist/core/browsers.js', import.meta.url).href
)) as typeof import('../src/core/browsers.js')

import { readFile } from 'node:fs/promises'
import { checkA11y, expect, test } from './fixtures.js'

const playwrightVersion = (
  JSON.parse(
    await readFile(
      new URL('../node_modules/@playwright/test/package.json', import.meta.url),
      'utf8',
    ),
  ) as { version: string }
).version

const gate = () => {
  let open!: () => void
  const promise = new Promise<void>((r) => (open = r))
  return { promise, open }
}

/** Browsers missing until `install` has run; each install runs `steps`, then waits for `finish` (or fails). */
function fake(steps: (() => Promise<void>)[]): { tools: BrowserTools; done: () => void } {
  let installed = false
  const hold = gate()
  const attempts = [...steps]
  return {
    done: hold.open,
    tools: {
      status: async () => [
        { name: 'Chromium 140', dir: '', installed, browser: true },
        { name: 'FFmpeg', dir: '', installed },
      ],
      install: async ({ onProgress }) => {
        onProgress({ name: 'Chromium 140', percent: 40 })
        await attempts.shift()?.()
        installed = true
        await hold.promise
      },
    },
  }
}

const heading = (page: import('@playwright/test').Page) => page.getByRole('heading', { level: 1 })

const first = fake([async () => {}])
test.describe('first launch', () => {
  test.use({ browsers: first.tools })
  test('first launch installs the browsers, then shows My projects', async ({ page, desktop }) => {
    await page.goto(desktop.url)
    await expect(heading(page)).toHaveText('Getting the browsers ready')
    const bar = page.getByRole('progressbar', { name: 'Chromium 140' })
    await expect(bar).toHaveAttribute('aria-valuenow', '40')
    await expect(page.locator('[aria-live=polite]', { hasText: 'Chromium 140' })).toBeVisible()
    await checkA11y(page)
    first.done()
    await expect(heading(page)).toHaveText('My projects')
    const link = page
      .getByRole('navigation', { name: 'App' })
      .getByRole('link', { name: 'Browsers' })
    await expect(link).toBeVisible()
    await checkA11y(page)
    // once installed, the page says so and stays: it no longer bounces back to My projects
    await link.click()
    await expect(heading(page)).toHaveText('Browsers')
    await expect(
      page.getByText('Chromium, Firefox and WebKit are installed on this computer.'),
    ).toBeVisible()
    // each browser with its version, as Playwright names it, and Playwright's own version
    await expect(page.getByRole('list', { name: 'Installed browsers' })).toHaveText('Chromium 140')
    await expect(page.getByText(`Playwright ${playwrightVersion}`)).toBeVisible()
    await page.waitForTimeout(1000)
    await expect(heading(page)).toHaveText('Browsers')
    await checkA11y(page)
  })
})

let tries = 0
const failing: BrowserTools = {
  status: async () => [{ name: 'chromium', dir: '', installed: tries > 1 }],
  install: async () => {
    if (++tries === 1) throw new BrowserInstallError('disk', ['ENOSPC: no space left'])
  },
}
test.describe('a failed install', () => {
  test.use({ browsers: failing })
  test('a failed install says why and can be retried', async ({ page, desktop }) => {
    await page.goto(desktop.url)
    await expect(page.getByText('The disk is full. Free some space, then try again.')).toBeVisible()
    await page.getByText('Technical details').click()
    await expect(page.getByText('ENOSPC: no space left')).toBeVisible()
    await checkA11y(page)

    await page.evaluate(() => localStorage.setItem('allgreen.locale', 'fr'))
    await page.reload()
    await expect(
      page.getByText('Le disque est plein. Libérez de la place, puis réessayez.'),
    ).toBeVisible()
    await checkA11y(page)

    await page.getByRole('button', { name: 'Réessayer' }).click()
    await expect(heading(page)).toHaveText('Mes projets')
    await checkA11y(page)
  })
})
