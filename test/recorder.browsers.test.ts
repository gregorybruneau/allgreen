import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, afterEach, beforeAll, expect, test } from 'vitest'
import {
  createRecorder,
  OffSitePathError,
  RecordingInProgressError,
  type Recorder,
} from '../src/core/recorder.js'
import { StepSchema } from '../src/core/schema.js'
import { SecretsFileError } from '../src/core/secrets.js'
import { serveDemo } from './helpers/serve-demo.js'
import { fileStore } from '../src/core/store.js'

const DEMO = fileURLToPath(new URL('../demo/allgreen/', import.meta.url))
const PASSWORD = 'allgreen-demo'

let site: Awaited<ReturnType<typeof serveDemo>>
const dirs: string[] = []
let recorder: Recorder

beforeAll(async () => {
  site = await serveDemo()
})
afterEach(async () => {
  await recorder?.close()
})
afterAll(async () => {
  await site.close()
  await Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })))
})

/** Temp copy of the demo project (no secrets file unless given), pointing at the demo site. */
async function demoCopy(opts: { secrets?: Record<string, string> } = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-recorder-'))
  dirs.push(dir)
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (src) => !src.endsWith('secrets.local.json'),
  })
  const file = join(dir, 'allgreen', 'project.json')
  const project = { ...JSON.parse(await readFile(file, 'utf8')), baseUrl: site.url }
  await writeFile(file, JSON.stringify(project))
  if (opts.secrets)
    await writeFile(join(dir, 'allgreen', 'secrets.local.json'), JSON.stringify(opts.secrets))
  return dir
}

const signIn = (r: Recorder) =>
  r
    .page()!
    .context()
    .addCookies([{ name: 'session', value: 'demo', url: site.url }])

const stepCount = () => recorder.view()?.steps.length

test('records clicks as plan steps', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  await recorder.start(fileStore(dir), { path: '/' })
  await signIn(recorder)
  const page = recorder.page()!
  await page.getByRole('link', { name: 'Shop' }).click()
  await page.waitForURL('**/shop.html')
  await page.getByRole('region', { name: 'Product B' }).getByRole('button').click()
  await expect.poll(stepCount).toBe(3)
  const done = await recorder.finish(fileStore(dir))
  expect(done.status).toBe('finished')
  expect(done.steps).toEqual([
    { action: 'goto', path: '/' },
    { action: 'click', target: { by: 'role', role: 'link', name: 'Shop' } },
    {
      action: 'click',
      target: {
        by: 'role',
        role: 'button',
        name: 'Add to cart',
        within: { by: 'role', role: 'region', name: 'Product B' },
      },
    },
  ])
  for (const s of done.steps) expect(StepSchema.safeParse(s).success).toBe(true)
  expect(done.newSecrets).toEqual([])
  expect(recorder.view()).toBeNull()
})

test('password typed while recording becomes a secret', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  await recorder.start(fileStore(dir), { path: '/login.html' })
  const views: string[] = []
  const timer = setInterval(() => views.push(JSON.stringify(recorder.view())), 5)
  await recorder.page()!.getByLabel('Password').pressSequentially(PASSWORD, { delay: 20 })
  await expect.poll(stepCount).toBe(2)
  clearInterval(timer)
  views.push(JSON.stringify(recorder.view()))
  for (const v of views) expect(v).not.toContain('allgreen')
  const done = await recorder.finish(fileStore(dir))
  expect(done.steps[1]).toEqual({
    action: 'fill',
    target: { by: 'role', role: 'textbox', name: 'Password' },
    value: '{{PASSWORD}}',
  })
  expect(done.newSecrets).toEqual(['PASSWORD'])
  expect(JSON.stringify(done)).not.toContain(PASSWORD)
  expect(await fileStore(dir).secrets.load()).toEqual({ PASSWORD })
})

test('a fill then a click still masks the password, and an equal secret is reused', async () => {
  const dir = await demoCopy({ secrets: { PASSWORD } })
  recorder = createRecorder({ headless: true })
  await recorder.start(fileStore(dir), { path: '/login.html' })
  const page = recorder.page()!
  await page.getByLabel('Password').fill(PASSWORD)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL('**/shop.html')
  await expect.poll(stepCount).toBe(3)
  expect(JSON.stringify(recorder.view())).not.toContain('allgreen')
  const done = await recorder.finish(fileStore(dir))
  expect(done.steps[1]).toMatchObject({ action: 'fill', value: '{{PASSWORD}}' })
  expect(done.newSecrets).toEqual([])
  expect(await fileStore(dir).secrets.load()).toEqual({ PASSWORD })
})

test('a password with another value gets a new numbered secret; an empty one stays plain', async () => {
  const dir = await demoCopy({ secrets: { PASSWORD: 'other' } })
  recorder = createRecorder({ headless: true })
  await recorder.start(fileStore(dir), { path: '/login.html' })
  const field = recorder.page()!.getByLabel('Password')
  await field.fill('x')
  await field.fill('')
  await field.press('Tab') // a new action, so the next fill is not an update of the empty one
  await field.fill(PASSWORD)
  await expect.poll(stepCount).toBe(4)
  const done = await recorder.finish(fileStore(dir))
  expect(done.steps[1]).toMatchObject({ action: 'fill', value: '' })
  expect(done.steps[3]).toMatchObject({ action: 'fill', value: '{{PASSWORD_2}}' })
  expect(done.newSecrets).toEqual(['PASSWORD_2'])
  expect(await fileStore(dir).secrets.load()).toEqual({ PASSWORD: 'other', PASSWORD_2: PASSWORD })
})

test('closing the window keeps the result', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  await recorder.start(fileStore(dir), { path: '/' })
  const page = recorder.page()!
  const browser = page.context().browser()!
  await page.getByRole('link', { name: 'Shop' }).click()
  await expect.poll(stepCount).toBe(2)
  await page.close()
  expect(recorder.view()?.status).toBe('finished')
  const done = await recorder.finish(fileStore(dir))
  expect(done.steps[1]).toEqual({
    action: 'click',
    target: { by: 'role', role: 'link', name: 'Shop' },
  })
  expect(browser.isConnected()).toBe(false)
})

test('starts signed in from the last run', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  const out = await recorder.start(fileStore(dir), { path: '/shop.html' })
  expect(out.signedInFrom).toBeUndefined()
  await expect.poll(() => recorder.page()!.url()).toMatch(/login\.html$/)
  await recorder.close()

  const id = '2026-11-27T10-00-00-000Z'
  const auth = join(dir, '.allgreen', 'runs', id, 'auth')
  await mkdir(auth, { recursive: true })
  const cookie = { name: 'session', value: 'demo', domain: '127.0.0.1', path: '/' }
  await writeFile(
    join(auth, 'chromium__desktop.json'),
    JSON.stringify({
      cookies: [{ ...cookie, expires: -1, httpOnly: false, secure: false, sameSite: 'Lax' }],
      origins: [],
    }),
  )
  const signed = await recorder.start(fileStore(dir), { path: '/shop.html' })
  expect(signed.signedInFrom).toBe(id)
  await recorder.page()!.getByRole('heading', { name: 'Shop' }).waitFor()
  expect(recorder.page()!.url()).toMatch(/shop\.html$/)
})

test('a second start is refused while a session runs', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  const first = recorder.start(fileStore(dir), { path: '/' })
  await expect(recorder.start(fileStore(dir), { path: '/' })).rejects.toBeInstanceOf(
    RecordingInProgressError,
  )
  await first
  await expect(recorder.start(fileStore(dir), { path: '/' })).rejects.toBeInstanceOf(
    RecordingInProgressError,
  )
})

test('close() ends the session and closes the browser', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  await recorder.start(fileStore(dir), { path: '/' })
  const browser = recorder.page()!.context().browser()!
  await recorder.close()
  expect(browser.isConnected()).toBe(false)
  expect(recorder.view()).toBeNull()
  expect(await fileStore(dir).secrets.load()).toEqual({})
})

test('a password field inside a shadow root is detected', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  await recorder.start(fileStore(dir), { path: '/' })
  const page = recorder.page()!
  await page.context().route('**/shadow.html', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><title>Shadow</title><pin-field></pin-field><script>
customElements.define('pin-field', class extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }).innerHTML = '<input type="password" aria-label="Pin code">' }
})</script>`,
    }),
  )
  await page.goto(`${site.url}/shadow.html`)
  await page.getByLabel('Pin code').fill(PASSWORD)
  await expect.poll(() => recorder.view()?.steps.at(-1)?.action).toBe('fill')
  const done = await recorder.finish(fileStore(dir))
  expect(done.steps.at(-1)).toMatchObject({ action: 'fill', value: '{{PIN_CODE}}' })
  expect(done.newSecrets).toEqual(['PIN_CODE'])
  expect(JSON.stringify(done)).not.toContain(PASSWORD)
})

test('two concurrent finish calls give one result and write one secret', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  await recorder.start(fileStore(dir), { path: '/login.html' })
  await recorder.page()!.getByLabel('Password').fill(PASSWORD)
  await expect.poll(stepCount).toBe(2)
  const [a, b] = await Promise.all([
    recorder.finish(fileStore(dir)),
    recorder.finish(fileStore(dir)),
  ])
  expect(b).toBe(a) // the very same result, not a second pass
  expect(a.steps[1]).toMatchObject({ action: 'fill', value: '{{PASSWORD}}' })
  expect(a.newSecrets).toEqual(['PASSWORD'])
  expect(await fileStore(dir).secrets.load()).toEqual({ PASSWORD })
})

test('a failed finish keeps the session so it can be retried', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  await recorder.start(fileStore(dir), { path: '/login.html' })
  await recorder.page()!.getByLabel('Password').fill(PASSWORD)
  await expect.poll(stepCount).toBe(2)
  const file = join(dir, 'allgreen', 'secrets.local.json')
  await writeFile(file, '{ not json')
  await expect(recorder.finish(fileStore(dir))).rejects.toBeInstanceOf(SecretsFileError)
  expect(recorder.view()?.status).toBe('finished')
  expect(JSON.stringify(recorder.view())).not.toContain('allgreen')
  await writeFile(file, '{}')
  const done = await recorder.finish(fileStore(dir))
  expect(done.steps[1]).toMatchObject({ action: 'fill', value: '{{PASSWORD}}' })
  expect(await fileStore(dir).secrets.load()).toEqual({ PASSWORD })
  expect(recorder.view()).toBeNull()
})

test('a password field switched to text by "show password" stays a secret', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  await recorder.start(fileStore(dir), { path: '/login.html' })
  const page = recorder.page()!
  await page.locator('input[name=password]').evaluate((e: HTMLInputElement) => (e.type = 'text'))
  await page.getByLabel('Password').fill(PASSWORD)
  await expect.poll(stepCount).toBe(2)
  const done = await recorder.finish(fileStore(dir))
  expect(done.steps[1]).toMatchObject({ action: 'fill', value: '{{PASSWORD}}' })
  expect(JSON.stringify(done)).not.toContain(PASSWORD)
})

test('a field marked as a password by autocomplete is a secret; a plain field after it stays plain', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  await recorder.start(fileStore(dir), { path: '/' })
  const page = recorder.page()!
  await page.context().route('**/signup.html', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><title>Sign up</title>
<label>Code <input autocomplete="new-password" name="code"></label>
<label>Password <input type="password" name="pw"></label>
<label>Email <input name="email"></label>`,
    }),
  )
  await page.goto(`${site.url}/signup.html`)
  await page.getByLabel('Code').fill('s3cret-code')
  await page.getByLabel('Password').fill(PASSWORD)
  await page.getByLabel('Email').fill('me@example.com')
  const fills = () => recorder.view()?.steps.filter((s) => s.action === 'fill').length
  await expect.poll(fills).toBe(3)
  const done = await recorder.finish(fileStore(dir))
  expect(done.steps.slice(-3)).toMatchObject([
    { action: 'fill', value: '{{CODE}}' },
    { action: 'fill', value: '{{PASSWORD}}' },
    { action: 'fill', value: 'me@example.com' },
  ])
})

test('the recording browser leaves Ctrl-C to the CLI', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  const before = process.listenerCount('SIGINT')
  await recorder.start(fileStore(dir), { path: '/' })
  expect(process.listenerCount('SIGINT')).toBe(before)
})

test('a path that resolves to another site is refused before any browser opens', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  for (const path of ['/\t/evil.example', '/\n/evil.example', '//evil.example'])
    await expect(recorder.start(fileStore(dir), { path })).rejects.toBeInstanceOf(OffSitePathError)
  expect(recorder.view()).toBeNull()
})

test('follows a tab a click opens, goes back to the first one, and marks a download', async () => {
  const dir = await demoCopy()
  recorder = createRecorder({ headless: true })
  await recorder.start(fileStore(dir), { path: '/playground.html' })
  const page = recorder.page()!
  await page.waitForTimeout(500) // the recorder is in place
  const popup = page.waitForEvent('popup')
  await page.getByRole('link', { name: 'Open the thanks page' }).click()
  const tab = await popup
  await tab.waitForLoadState()
  await tab.waitForTimeout(500)
  await tab.getByRole('heading').first().click()
  await page.bringToFront()
  await page.waitForTimeout(300)
  const downloading = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download the order' }).click()
  await downloading
  await expect.poll(stepCount).toBe(5)
  const done = await recorder.finish(fileStore(dir))
  expect(done.steps.map((s) => ({ ...s, target: undefined }))).toEqual([
    { action: 'goto', path: '/playground.html' },
    { action: 'click', opensTab: true },
    { action: 'click' },
    { action: 'firstTab' },
    { action: 'click', download: {} },
  ])
  for (const s of done.steps) expect(StepSchema.safeParse(s).success).toBe(true)
})
