// `pnpm readme:media`: regenerate the README's screenshots and GIF in docs/media/ from the demo (needs `pnpm build` and ffmpeg).
import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { cp, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { chromium } from '@playwright/test'

const run = promisify(execFile)
const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url))
if (!existsSync(root('dist/server/server.js')) || !existsSync(root('dist/ui/index.html')))
  throw new Error('Run `pnpm build` first: this script drives the built app in dist/.')
await run('ffmpeg', ['-version']).catch(() => {
  throw new Error('ffmpeg must be on the PATH to turn the recording into a GIF.')
})
const { startServer } = await import(root('dist/server/server.js'))
const { serveDemoSite } = await import(root('dist/server/demo-site.js'))

const OUT = root('docs/media')
const RUN = 240_000 // a run drives real browsers, with one retry per failed plan
const FPS = 10
const MAX_GIF_SECONDS = 30
const MAX_GIF_BYTES = 3 * 1024 * 1024
const VIEWPORT = { width: 1280, height: 800 }
const FAILING_PLAN = {
  version: 1,
  name: 'Free delivery is offered',
  steps: [
    { action: 'goto', path: '/shop.html' }, // the richest demo page, for a telling screenshot
    { action: 'expectVisible', target: { by: 'text', text: 'Free delivery' } },
  ],
}

/**
 * Copies the demo project into `dir` with its example secrets, pointing at `site`, on `browsers` × `devices`,
 * plus, if `failing`, a plan that fails (never written into the repository's demo).
 * @param {string} dir @param {string} site @param {string[]} browsers @param {string[]} devices @param {boolean} failing
 */
async function demoCopy(dir, site, browsers, devices, failing) {
  const demo = root('demo/allgreen')
  await cp(demo, join(dir, 'allgreen'), {
    recursive: true,
    filter: (src) => !src.endsWith('secrets.local.json'),
  })
  await cp(join(demo, 'secrets.example.json'), join(dir, 'allgreen', 'secrets.local.json'))
  const file = join(dir, 'allgreen', 'project.json')
  const project = JSON.parse(await readFile(file, 'utf8'))
  await writeFile(file, JSON.stringify({ ...project, baseUrl: site, browsers, devices }))
  if (failing)
    await writeFile(
      join(dir, 'allgreen', 'plans', 'free-delivery.json'),
      JSON.stringify(FAILING_PLAN),
    )
}

/** Waits for transitions to end and every image to be loaded, so a capture never shows a fade or a hole. @param {import('@playwright/test').Page} page */
async function settle(page) {
  await page.waitForLoadState('networkidle')
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    )
    await Promise.all(
      [...document.images].map((img) =>
        img.complete
          ? undefined
          : new Promise((r) => img.addEventListener('load', r, { once: true })),
      ),
    )
  })
}

/** @param {import('@playwright/test').Page} page @param {string} name */
async function shot(page, name) {
  await settle(page)
  await page.screenshot({ path: join(OUT, name) })
}

/**
 * Waits for the open failure detail to be complete: its screenshot shown and its video able to play (until then the
 * player shows a spinner; it only preloads metadata, so it is asked to load the rest).
 * @param {import('@playwright/test').Page} page
 */
async function openDetail(page) {
  const detail = page.getByRole('dialog')
  await detail.getByRole('img').first().waitFor()
  await detail.locator('video').evaluate((v) => {
    if (v.readyState >= 3) return
    v.preload = 'auto'
    return new Promise((r) => v.addEventListener('canplaythrough', r, { once: true }))
  })
  await page.waitForTimeout(2500) // the player's spinner fades out a while after the video can play
  await settle(page)
}

const heading = (page) => page.getByRole('heading', { level: 1 })
const pause = (page, ms = 700) => page.waitForTimeout(ms) // lets a GIF viewer follow each action

/** @type {Array<() => Promise<unknown>>} closed in reverse order, also on failure */
const cleanup = []
try {
  await mkdir(OUT, { recursive: true })
  const site = await serveDemoSite({ port: 0 })
  cleanup.push(() => site.close())
  const browser = await chromium.launch()
  cleanup.push(() => browser.close())
  const contextOptions = {
    viewport: VIEWPORT,
    locale: 'en-US',
    timezoneId: 'UTC',
    colorScheme: 'light',
  }

  /** Starts a server on a fresh demo copy. @param {string[]} browsers @param {string[]} devices @param {boolean} failing */
  async function app(browsers, devices, failing) {
    const dir = await mkdtemp(join(tmpdir(), 'allgreen-media-'))
    cleanup.push(() => rm(dir, { recursive: true, force: true }))
    await demoCopy(dir, site.url, browsers, devices, failing)
    const server = await startServer({
      dir,
      port: 0,
      uiDir: root('dist/ui'),
      recorder: { headless: true },
    })
    cleanup.push(() => server.close())
    return server.url
  }

  // 1. The GIF (and editor.png, failure.png) on Chromium · Desktop only, to keep the runs short.
  const short = await app(['chromium'], ['Desktop'], true)
  const videoDir = await mkdtemp(join(tmpdir(), 'allgreen-media-video-'))
  cleanup.push(() => rm(videoDir, { recursive: true, force: true }))
  const recorded = await browser.newContext({
    ...contextOptions,
    recordVideo: { dir: videoDir, size: VIEWPORT },
  })
  const start = Date.now() // the recording starts with the page: read the clock first so no cut starts early
  const page = await recorded.newPage()
  /** @type {Array<[number, number]>} seconds of the recording to cut (loading, waiting for a run) */
  const cuts = []
  /** Runs `wait`, then cuts its duration from the GIF but its last `keep` seconds. @param {() => Promise<unknown>} wait @param {number} [keep] */
  async function cut(wait, keep = 1) {
    const from = (Date.now() - start) / 1000 - 0.4 // the video clock lags ours by a fraction of a second
    await wait()
    const to = (Date.now() - start) / 1000 - keep
    if (to > from) cuts.push([from, to])
  }

  await cut(async () => {
    await page.goto(short)
    await page.getByRole('link', { name: 'Add a product to the cart', exact: true }).waitFor()
    await settle(page)
  }, 0)
  await pause(page)
  await cut(async () => {
    await page.getByRole('link', { name: 'Add a product to the cart', exact: true }).click()
    await heading(page).filter({ hasText: 'Add a product to the cart' }).waitFor()
    await settle(page)
  }, 0)
  await pause(page)
  // "Add a step": a window of actions, a check of an element chosen (it starts as "is shown")
  await page.getByRole('button', { name: 'Add a step' }).click()
  await pause(page, 600)
  await page
    .getByRole('dialog')
    .getByRole('option', { name: /^Check an element/ })
    .click()
  const added = page.getByRole('group', { name: 'Step 5', exact: true })
  await added.scrollIntoViewIfNeeded()
  await pause(page, 400)
  await added.getByRole('combobox', { name: 'Recognize it by', exact: true }).first().click()
  await pause(page, 400)
  await page.getByRole('option', { name: 'Its visible text', exact: true }).click()
  await added.getByLabel('Text to look for').pressSequentially('Product B', { delay: 60 })
  await pause(page)
  await page.getByRole('button', { name: 'Run this plan' }).click()
  await cut(() => heading(page).filter({ hasText: 'All green' }).waitFor({ timeout: RUN }))
  await settle(page)
  await pause(page, 2000)

  await page.getByRole('link', { name: 'Plans', exact: true }).click()
  await cut(async () => {
    await page.getByRole('link', { name: FAILING_PLAN.name, exact: true }).click()
    await heading(page).filter({ hasText: FAILING_PLAN.name }).waitFor()
    await settle(page)
  }, 0)
  await pause(page)
  await page.getByRole('button', { name: 'Run this plan' }).click()
  await cut(() => heading(page).filter({ hasText: '1 plan failed' }).waitFor({ timeout: RUN }))
  await settle(page)
  await pause(page, 1500)
  const failedRow = page
    .getByRole('row')
    .filter({ has: page.getByRole('rowheader', { name: FAILING_PLAN.name }) })
  await failedRow.getByRole('button', { name: /Failed/ }).click()
  await cut(() => openDetail(page), 0)
  await pause(page, 3000)
  const failedRun = page.url()
  const end = (Date.now() - start) / 1000
  await recorded.close() // the video is complete once its context is closed

  // Stills never come from the recorded page: a screenshot there shows in the video.
  const stills = await browser.newContext({ ...contextOptions, deviceScaleFactor: 2 })
  const still = await stills.newPage()
  await still.goto(short)
  await still.getByRole('link', { name: 'Add a product to the cart', exact: true }).click()
  await heading(still).filter({ hasText: 'Add a product to the cart' }).waitFor()
  await shot(still, 'editor.png')
  await still.goto(failedRun)
  await heading(still).filter({ hasText: '1 plan failed' }).waitFor()
  await still
    .getByRole('row')
    .filter({ has: still.getByRole('rowheader', { name: FAILING_PLAN.name }) })
    .getByRole('button', { name: /Failed/ })
    .click()
  await openDetail(still)
  await shot(still, 'failure.png')
  await stills.close()
  const video = await page.video()?.path()
  if (!video) throw new Error('No recording was made.')

  // Keep what was not cut, sped up only if still longer than the limit.
  const kept = end - cuts.reduce((s, [a, b]) => s + b - a, 0)
  const speed = Math.max(1, kept / (MAX_GIF_SECONDS - 2))
  const drop = cuts.map(([a, b]) => `between(t,${a.toFixed(2)},${b.toFixed(2)})`).join('+') || '0'
  const gif = join(OUT, 'demo.gif')
  await run('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-i',
    video,
    '-filter_complex',
    `[0:v]fps=25,select='not(${drop})',setpts=N/(25*${speed.toFixed(3)})/TB,fps=${FPS},` +
      `scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];` +
      `[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`,
    gif,
  ])
  const { stdout } = await run('ffprobe', [
    ...['-v', 'error', '-count_frames', '-select_streams', 'v:0'],
    ...['-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', gif],
  ])
  const seconds = Number(stdout.trim()) / FPS
  if (!(seconds > 0 && seconds <= MAX_GIF_SECONDS)) throw new Error(`demo.gif lasts ${seconds} s.`)
  if ((await stat(gif)).size > MAX_GIF_BYTES) throw new Error('demo.gif is over 3 MB.')

  // 2. The full matrix, all green: report.png, report-dark.png, phone.png.
  const full = await app(['chromium', 'firefox'], ['Desktop', 'Pixel 7'], false) // only real pairs: Chrome on Android, Firefox (its phone N/A)
  const context = await browser.newContext(contextOptions)
  const report = await context.newPage()
  await report.goto(full)
  await report.getByRole('button', { name: 'Run all' }).click()
  await heading(report).filter({ hasText: 'All green' }).waitFor({ timeout: RUN })
  await shot(report, 'report.png')
  await report.emulateMedia({ colorScheme: 'dark' })
  await shot(report, 'report-dark.png')
  await report.emulateMedia({ colorScheme: 'light' })
  await report.setViewportSize({ width: 390, height: 844 })
  await shot(report, 'phone.png')
  await context.close()

  for (const name of [
    'demo.gif',
    'editor.png',
    'failure.png',
    'report.png',
    'report-dark.png',
    'phone.png',
  ]) {
    const { size } = await stat(join(OUT, name))
    if (!size) throw new Error(`docs/media/${name} is empty.`)
    console.log(
      `docs/media/${name}  ${(size / 1024).toFixed(0)} KB${name === 'demo.gif' ? `, ${seconds} s` : ''}`,
    )
  }
} catch (error) {
  process.exitCode = 1
  console.error(error)
} finally {
  for (const close of cleanup.reverse()) await close().catch((e) => console.error(e))
}
