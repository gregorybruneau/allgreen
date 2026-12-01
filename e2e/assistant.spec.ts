import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { checkA11y, expect, test } from './fixtures.js'

const heading = (page: Page) => page.getByRole('heading', { level: 1 })
const switcher = (page: Page) => page.getByRole('button', { name: /^Switch project/ })

type Desktop = { url: string; token: string; home: string; demo(dir: string): Promise<string> }

/** Calls an assistant tool of the app, as `allgreen mcp --app` does; the answer's JSON. */
async function tool(desktop: Desktop, name: string, args: Record<string, unknown> = {}) {
  const res = await fetch(`${new URL(desktop.url).origin}/api/app/mcp`, {
    method: 'POST',
    headers: { 'x-allgreen-token': desktop.token, 'content-type': 'application/json' },
    body: JSON.stringify({ name, arguments: args }),
  })
  const r = (await res.json()) as { content: { text: string }[]; isError?: boolean }
  expect(r.isError ?? false, JSON.stringify(r)).toBe(false)
  return JSON.parse(r.content[0]?.text ?? '{}') as Record<string, unknown>
}

/** "Demo shop" open in the window, "Second shop" added by the assistant. */
async function twoShops(page: Page, desktop: Desktop) {
  const a = await desktop.demo(join(desktop.home, 'Sites', 'shop'))
  const b = await desktop.demo(join(desktop.home, 'Sites', 'second'))
  const file = join(b, 'allgreen', 'project.json')
  await writeFile(
    file,
    JSON.stringify({ ...JSON.parse(await readFile(file, 'utf8')), name: 'Second shop' }),
  )
  await page.goto(desktop.url)
  await page.getByRole('button', { name: 'Open a folder…' }).click()
  await page.getByRole('textbox', { name: 'Folder path' }).fill(a)
  await page.getByRole('button', { name: 'Open', exact: true }).click()
  await expect(heading(page)).toHaveText('Plans')
  await tool(desktop, 'add_project', { project: b })
  return { a, b }
}

test('show_in_app takes the window to a plan of another project', async ({ page, desktop }) => {
  const { b } = await twoShops(page, desktop)
  expect(await tool(desktop, 'show_in_app', { project: b, plan: 'login' })).toEqual({ shown: true })
  await expect(heading(page)).toHaveText('Sign in')
  await expect(switcher(page)).toHaveAccessibleName('Switch project: Second shop')
  await checkA11y(page)
})

test('show_in_app asks first when the editor has unsaved changes', async ({ page, desktop }) => {
  const { b } = await twoShops(page, desktop)
  await page.getByRole('link', { name: 'Sign in', exact: true }).click()
  await page.getByRole('textbox', { name: 'Plan name' }).fill('Sign in again')
  const asked = tool(desktop, 'show_in_app', { project: b })
  const dialog = page.getByRole('dialog', { name: 'Leave without saving?' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Stay' }).click()
  expect(await asked).toMatchObject({ shown: false, reason: expect.stringContaining('unsaved') })
  await expect(heading(page)).toHaveText('Sign in again')
  await expect(switcher(page)).toHaveAccessibleName('Switch project: Demo shop')
})

test('a plan the assistant saves shows in the plans list without a click', async ({
  page,
  desktop,
}) => {
  const { a } = await twoShops(page, desktop)
  await tool(desktop, 'save_plan', {
    project: a,
    slug: 'about',
    plan: { version: 1, name: 'About page', steps: [{ action: 'goto', path: '/about' }] },
  })
  await expect(page.getByRole('link', { name: 'About page', exact: true })).toBeVisible()
})

test('a project the assistant creates shows in My projects without a click', async ({
  page,
  desktop,
}) => {
  await twoShops(page, desktop)
  await switcher(page).click()
  await page.getByRole('option', { name: 'All projects…' }).click()
  await expect(heading(page)).toHaveText('My projects')
  const dir = join(desktop.home, 'Sites', 'new')
  await mkdir(dir)
  await tool(desktop, 'create_project', {
    project: dir,
    name: 'New shop',
    baseUrl: 'http://x.test',
  })
  await expect(page.getByRole('list', { name: 'My projects' })).toContainText('New shop')
})

test('saving over a plan the assistant changed meanwhile asks to reload', async ({
  page,
  desktop,
}) => {
  const { a } = await twoShops(page, desktop)
  await page.getByRole('link', { name: 'Sign in', exact: true }).click()
  await expect(heading(page)).toHaveText('Sign in') // loaded: a later load would undo the edit
  await page.getByRole('textbox', { name: 'Plan name' }).fill('Mine')
  const read = await tool(desktop, 'read_plan', { project: a, slug: 'login' })
  await tool(desktop, 'save_plan', {
    project: a,
    slug: 'login',
    plan: { ...(read.plan as object), name: 'Theirs' },
    version: read.version,
  })
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Changed elsewhere' })).toBeVisible()
})

test('the Connect an AI page gives the commands that reach this app', async ({
  page,
  desktop,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await twoShops(page, desktop)
  await page
    .getByRole('navigation', { name: 'App' })
    .getByRole('link', { name: 'Connect an AI' })
    .click()
  await expect(heading(page)).toHaveText('Connect an AI')
  // Claude Desktop first: the extension, the configuration by hand folded away
  await expect(page.getByRole('tab', { name: 'Claude Desktop' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  const desktopPanel = page.getByRole('tabpanel', { name: 'Claude Desktop' })
  await expect(desktopPanel.getByRole('heading', { name: 'Extension (recommended)' })).toBeVisible()
  const byHand = desktopPanel.getByRole('button', { name: /edit the configuration by hand/ })
  await expect(desktopPanel.locator('pre')).toBeHidden()
  await byHand.click()
  const desktopConfig = desktopPanel.locator('pre')
  await expect(desktopConfig).toContainText('"command": "/opt/allgreen/node/node"')
  await expect(desktopConfig).toContainText(JSON.stringify(desktop.dataDir)) // as written in JSON: Windows' \ doubled
  await checkA11y(page)
  await page.getByRole('tab', { name: 'Claude Code' }).click()
  const codePanel = page.getByRole('tabpanel', { name: 'Claude Code' })
  await expect(codePanel.locator('pre')).toHaveText(
    `claude mcp add --transport stdio allgreen -- "/opt/allgreen/node/node" "/opt/allgreen/app/cli/main.js" mcp --app --data-dir "${desktop.dataDir}"`,
  )
  await expect(codePanel).toContainText('/mcp')
  // any other MCP app: the usual block, or the command and its arguments apart
  await page.getByRole('tab', { name: 'Other app (MCP)' }).click()
  const otherPanel = page.getByRole('tabpanel', { name: 'Other app (MCP)' })
  await expect(otherPanel.locator('pre').first()).toContainText('"mcpServers"')
  await expect(otherPanel.getByRole('textbox', { name: 'Command' })).toHaveValue(
    '/opt/allgreen/node/node',
  )
  await expect(otherPanel.getByRole('textbox', { name: 'Arguments' })).toHaveValue(
    `/opt/allgreen/app/cli/main.js mcp --app --data-dir ${desktop.dataDir}`,
  )
  await checkA11y(page)
  await page.getByRole('tab', { name: 'Claude Code' }).click()
  await codePanel.getByRole('button', { name: 'Copy' }).click()
  await expect(page.getByText('Copied', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('mcp --app')
  await checkA11y(page)
})

test('the editor shows a plan the assistant changed when it has no edits of its own', async ({
  page,
  desktop,
}) => {
  const { a } = await twoShops(page, desktop)
  await page.getByRole('link', { name: 'Sign in', exact: true }).click()
  await expect(heading(page)).toHaveText('Sign in')
  const read = await tool(desktop, 'read_plan', { project: a, slug: 'login' })
  await tool(desktop, 'save_plan', {
    project: a,
    slug: 'login',
    plan: { ...(read.plan as object), name: 'Theirs' },
    version: read.version,
  })
  await expect(heading(page)).toHaveText('Theirs')
  await page.getByRole('textbox', { name: 'Plan name' }).fill('Mine')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('Plan saved', { exact: true }).first()).toBeVisible()
})

test('the Connect an AI page shows with no project open', async ({ page, desktop }) => {
  await page.goto(desktop.url)
  await expect(heading(page)).toHaveText('My projects')
  await page
    .getByRole('navigation', { name: 'App' })
    .getByRole('link', { name: 'Connect an AI' })
    .click()
  await expect(heading(page)).toHaveText('Connect an AI')
  await expect(page.getByRole('tabpanel', { name: 'Claude Desktop' })).toBeVisible()
})

test('Connect an AI saves a Claude Desktop extension in Downloads', async ({ page, desktop }) => {
  await page.goto(desktop.url)
  await page
    .getByRole('navigation', { name: 'App' })
    .getByRole('link', { name: 'Connect an AI' })
    .click()
  const steps = page.getByRole('list', { name: 'Extension (recommended)' })
  await expect(steps.getByRole('listitem')).toHaveCount(4)
  await expect(steps).toContainText('Install Extension…')
  await steps.getByRole('button', { name: 'Save the extension' }).click()
  const file = join(desktop.home, 'Downloads', 'Allgreen.mcpb')
  await expect(page.getByRole('status')).toContainText(file)
  const zip = await readFile(file)
  expect(zip.subarray(0, 4).toString('hex')).toBe('504b0304')
  expect(zip.toString('utf8')).toContain('"--data-dir"')
  await checkA11y(page)
})

test('show_in_app on the project already open shows the page asked for', async ({
  page,
  desktop,
}) => {
  const { a } = await twoShops(page, desktop)
  expect(await tool(desktop, 'show_in_app', { project: a, plan: 'login' })).toEqual({ shown: true })
  await expect(heading(page)).toHaveText('Sign in')
})

test('show_in_app shows the report of a run the assistant just made', async ({ page, desktop }) => {
  const { a } = await twoShops(page, desktop)
  // the demo's login plan runs first: its secret needs a value
  await fetch(`${new URL(desktop.url).origin}/api/secrets/PASSWORD`, {
    method: 'PUT',
    headers: {
      'x-allgreen-token': desktop.token,
      'x-allgreen-project': encodeURIComponent(a),
      'content-type': 'application/json',
    },
    body: JSON.stringify({ value: 'allgreen-demo' }),
  })
  await tool(desktop, 'save_plan', {
    project: a,
    slug: 'home',
    plan: { version: 1, name: 'Home', steps: [{ action: 'goto', path: '/' }] },
  })
  const { runId } = (await tool(desktop, 'run_plans', { project: a, plans: ['home'] })) as {
    runId: string
  }
  await expect
    .poll(async () => (await tool(desktop, 'get_run', { project: a, runId })).status, {
      timeout: 60_000,
    })
    .not.toBe('running')
  expect(await tool(desktop, 'show_in_app', { project: a, runId })).toEqual({ shown: true })
  await expect(page).toHaveURL(new RegExp(`/runs/${runId}$`))
})
