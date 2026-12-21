import { join } from 'node:path'
import type { Locale } from './phrases.js'
import { stepPhrase } from './phrases.js'
import { lookFile, type Plan, type Project, type Step, type Target } from './schema.js'
import { secretRefName } from './refs.js'

const J = JSON.stringify
// captures as WebP: about five times lighter than PNG on a site with photos (looks stay PNG: they compare pixels)
const SHOT_QUALITY = 80

/** A filmed run: steps played like a person, the mouse pointer drawn or not. */
export type Film = { pointer: boolean }
const FILM_PAUSE_MS = 1000
const FILM_KEY_DELAY_MS = 80
const FILM_HOLD_MS = 350
/** What a filmed step may add to the test's time limit: reaching its element (up to 5 s), the pause, a margin. */
const FILM_STEP_MS = 8000
const POINTER_ID = 'allgreen-pointer'
/** Steps Playwright plays with the mouse: a filmed run moves it there first. */
const POINTER_ACTIONS = new Set<Step['action']>(['click', 'hover', 'tap', 'check', 'drag'])
/** Kept out of screenshot steps here, and of look checks by the run's config (`toHaveScreenshot` takes a style file only). */
export const HIDE_POINTER = `#${POINTER_ID} { display: none !important }`

/** Before acting on an element: the page scrolls smoothly to it, then the mouse travels there (hover effects play). */
const REACH = [
  '  // where Playwright leaves the page: a pointer action centres an element out of view, the others scroll the least;',
  '  // only a pointer action moves the mouse (elsewhere, a hover effect would show in a later look check)',
  '  const reach = async (target: ReturnType<typeof page.locator>, pointer: boolean) => {',
  '    try {',
  '      // best effort, 5 s at most: an element not there yet is left to the step, which says why',
  '      await target.evaluate(',
  '        (e, pointer) => {',
  '          const r = e.getBoundingClientRect()',
  '          const seen = r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth',
  '          if (!seen) e.scrollIntoView({ behavior: "smooth", block: pointer ? "center" : "nearest", inline: pointer ? "center" : "nearest" })',
  '        },',
  '        pointer,',
  '        { timeout: 5000 },',
  '      )',
  '      let top = NaN',
  '      for (let i = 0; i < 40; i++) {',
  '        await new Promise((r) => setTimeout(r, 50))',
  '        const now = await target.evaluate((e) => e.getBoundingClientRect().top, undefined, { timeout: 1000 })',
  '        if (now === top) break',
  '        top = now',
  '      }',
  '      const box = pointer && (await target.boundingBox({ timeout: 1000 }))',
  '      if (box) {',
  '        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 15 })',
  '        // a moment on the element before acting, as a person does: the video shows the pointer there',
  `        await new Promise((r) => setTimeout(r, ${FILM_HOLD_MS}))`,
  '      }',
  '    } catch {}',
  '  }',
  '  // letters typed one by one only where they make sense: a date, a colour or a range would read something else',
  '  const typeable = (field: ReturnType<typeof page.locator>) =>',
  '    field.evaluate((e) => !(e instanceof HTMLInputElement) || ["text", "search", "email", "url", "tel", "password", "number"].includes(e.type))',
]

/** A hand pointing a finger (Lucide's "pointer", ISC licence), white with a dark outline: seen on any page. */
const FINGER =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="36" height="36" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15V4a2 2 0 0 1 4 0v5.5V9a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0z"/>' +
  '<path d="M11 9.5V4M15 10V9M19 11v-1" fill="none"/></svg>'

/** A pointer drawn in the page (videos show none): a dot that follows the mouse, a finger on a touch screen; it presses at each click or touch. */
const POINTER = `() => {
  const draw = () => {
    if (document.getElementById(${J(POINTER_ID)})) return
    const p = document.createElement("div")
    p.id = ${J(POINTER_ID)}
    const common = "position:fixed;left:0;top:0;pointer-events:none;z-index:2147483647;opacity:0;transition:transform .15s;"
    if (navigator.maxTouchPoints > 0) {
      // a touch screen: a finger, its tip where it touches
      p.innerHTML = ${J(FINGER)}
      p.style.cssText = common + "width:36px;height:36px;margin:-3px 0 0 -12px;transform-origin:12px 3px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))"
    } else
      p.style.cssText = common + "width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:rgba(220,38,38,.85);border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.5)"
    document.documentElement.appendChild(p)
    const place = (x, y) => { p.style.opacity = "1"; p.style.left = x + "px"; p.style.top = y + "px" }
    // where the mouse was on the page before: a new page keeps the pointer in place
    const last = JSON.parse(sessionStorage.getItem(${J(POINTER_ID)}) ?? "null")
    if (last) place(last.x, last.y)
    addEventListener("mousemove", (e) => {
      if (!e.clientX && !e.clientY) return // the browser's own move to the corner, on load
      place(e.clientX, e.clientY)
      sessionStorage.setItem(${J(POINTER_ID)}, JSON.stringify({ x: e.clientX, y: e.clientY }))
    }, true)
    const press = () => { p.style.transform = p.firstChild ? "scale(.85)" : "scale(1.8)"; setTimeout(() => { p.style.transform = "" }, 200) }
    addEventListener("mousedown", press, true)
    addEventListener("touchstart", press, true)
  }
  if (document.documentElement) draw()
  else addEventListener("DOMContentLoaded", draw)
}`
/**
 * Takes a screenshot step's picture as WebP, or as PNG when it is taller or wider than WebP allows (16 383 pixels a
 * side: a long page on a phone, three times as dense): WebKit then writes an empty file, Chromium fails the step.
 */
const SHOOT = [
  "/** A screenshot as WebP, or as PNG past WebP's 16 383 pixels a side (a long page on a phone). */",
  'async function shoot(take: (o: object) => Promise<Buffer>, name: string) {',
  '  const webp = test.info().outputPath(`${name}.webp`)',
  `  const fits = await take({ path: webp, type: "webp", quality: ${SHOT_QUALITY} }).then(`,
  '    (shot) => shot.length > 0,',
  '    (e) => { if (/encode/i.test(String(e))) return false; throw e },',
  '  )',
  '  if (fits) return { path: webp, contentType: "image/webp" }',
  '  await rm(webp, { force: true })',
  '  const png = test.info().outputPath(`${name}.png`)',
  '  await take({ path: png })',
  '  return { path: png, contentType: "image/png" }',
  '}',
  '',
]

/** Compiles a target to a Playwright locator expression; every plan string goes through `JSON.stringify`. */
export function compileTarget(target: Target, parent = 'page'): string {
  // a frame holds the whole chain: its areas too
  const root = !target.frame
    ? parent
    : 'title' in target.frame
      ? `${parent}.locator(${J(`iframe[title=${JSON.stringify(target.frame.title)}]`)}).contentFrame()`
      : `${parent}.locator("iframe").nth(${target.frame.nth - 1}).contentFrame()`
  const base = target.within ? compileTarget(target.within, root) : root
  const exact = target.exact === undefined ? '' : `exact: ${Boolean(target.exact)}`
  let call: string
  if (target.by === 'role') {
    const opts = [target.name === undefined ? '' : `name: ${J(target.name)}`, exact]
      .filter(Boolean)
      .join(', ')
    call = `getByRole(${J(target.role)}${opts ? `, { ${opts} }` : ''})`
  } else {
    const method = {
      label: 'getByLabel',
      text: 'getByText',
      placeholder: 'getByPlaceholder',
      alt: 'getByAltText',
      title: 'getByTitle',
      testId: 'getByTestId',
      css: 'locator', // CSS or XPath, as Playwright reads it
    }[target.by]
    const exactOk = target.by !== 'testId' && target.by !== 'css' // neither takes `exact`
    call = `${method}(${J(target.text)}${exact && exactOk ? `, { ${exact} }` : ''})`
  }
  const filter = target.hasText === undefined ? '' : `.filter({ hasText: ${J(target.hasText)} })`
  const which = target.last ? '.last()' : target.nth === undefined ? '' : `.nth(${target.nth - 1})`
  return `${base}.${call}${filter}${which}`
}

/** A typed value as an expression: `{{NAME}}` reads `ALLGREEN_NAME` from the environment, anything else is a JSON literal. */
function value(v: string): string {
  const name = secretRefName(v)
  return name ? `process.env.ALLGREEN_${name} ?? ""` : J(v)
}

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
const regex = (s: string): string => `new RegExp(${J(escapeRegExp(s))})`

const not = (n: true | undefined): string => (n ? '.not' : '')

/** How strict a look check is: Playwright's options for each level. */
const TOLERANCE = {
  strict: 'maxDiffPixels: 0, threshold: 0',
  normal: 'maxDiffPixelRatio: 0.01',
  loose: 'maxDiffPixelRatio: 0.05',
} as const

/** The Playwright assertion of each state check. */
const STATE_MATCHERS = {
  expectAttached: 'toBeAttached',
  expectEnabled: 'toBeEnabled',
  expectDisabled: 'toBeDisabled',
  expectChecked: 'toBeChecked',
  expectEditable: 'toBeEditable',
  expectEmpty: 'toBeEmpty',
  expectFocused: 'toBeFocused',
  expectInViewport: 'toBeInViewport',
} as const

/**
 * A check on a secret: a failed Playwright assertion prints expected and received values, so the condition is
 * polled with a fixed message instead (`opposite`: it must turn false).
 */
const polled = (condition: string, message: string, opposite?: true): string =>
  `await expect.poll(async () => ${condition}, { message: ${J(message)} }).toBe(${opposite ? 'false' : 'true'})`

function compileStep(step: Step, i: number, file: (name: string) => string, film?: Film): string[] {
  // a filmed run with the pointer drawn: kept out of every image the plan takes
  const hide = film?.pointer ? `, style: ${J(HIDE_POINTER)}` : ''
  switch (step.action) {
    case 'goto':
      return [`await page.goto(${J(step.path)})`]
    case 'click': {
      const click = `await ${compileTarget(step.target)}.${step.double ? 'dblclick()' : step.button ? `click({ button: ${J(step.button)} })` : 'click()'}`
      if (step.opensTab)
        return [
          'const opening = context.waitForEvent("page")',
          click,
          'page = await opening',
          '// a tab that closes at once (a sign-in window): nothing to wait for',
          'await page.waitForLoadState().catch(() => {})',
        ]
      if (step.download)
        return [
          'const downloading = page.waitForEvent("download")',
          click,
          'const download = await downloading',
          'const name = download.suggestedFilename()',
          ...(step.download.name === undefined
            ? []
            : [
                `if (!name.includes(${J(step.download.name)})) throw new Error("allgreen:downloadName " + JSON.stringify({ expected: ${J(step.download.name)}, received: name }))`,
              ]),
          // the name apart: as a file name, a long one would break the copy
          `await test.info().attach(${J(`allgreen-download:${i}`)}, { path: await download.path() })`,
          `await test.info().attach(${J(`allgreen-download-name:${i}`)}, { body: name })`,
        ]
      return [click]
    }
    case 'firstTab':
      return ['page = firstPage', 'await page.bringToFront()']
    case 'dialog':
      return [
        `dialogs.next.push({ accept: ${step.accept}${step.answer === undefined ? '' : `, answer: ${J(step.answer)}`} })`,
      ]
    case 'expectDialog':
      return [
        `await expect.poll(() => dialogs.last, { message: "dialog message" }).toContain(${J(step.text)})`,
      ]
    case 'hover':
      return [`await ${compileTarget(step.target)}.hover()`]
    case 'scrollTo':
      return [`await ${compileTarget(step.target)}.scrollIntoViewIfNeeded()`]
    case 'upload':
      return [
        `await ${compileTarget(step.target)}.setInputFiles([${step.files.map(file).join(', ')}])`,
      ]
    case 'drag':
      return [`await ${compileTarget(step.target)}.dragTo(${compileTarget(step.to)})`]
    case 'fill':
      // key by key replaces the text like fill does: emptied first; filmed, at a person's pace
      // no action limit on the typing: the test's own limit grows by it
      if (film)
        return [
          `if (await typeable(${compileTarget(step.target)})) {`,
          `  if (test.info().timeout) test.setTimeout(test.info().timeout + (${value(step.value)}).length * ${FILM_KEY_DELAY_MS})`,
          `  await ${compileTarget(step.target)}.fill("")`,
          `  await ${compileTarget(step.target)}.pressSequentially(${value(step.value)}, { delay: ${FILM_KEY_DELAY_MS}, timeout: 0 })`,
          `} else await ${compileTarget(step.target)}.fill(${value(step.value)})`,
        ]
      return step.sequentially
        ? [
            `await ${compileTarget(step.target)}.fill("")`,
            `await ${compileTarget(step.target)}.pressSequentially(${value(step.value)})`,
          ]
        : [`await ${compileTarget(step.target)}.fill(${value(step.value)})`]
    case 'select':
      return [
        `await ${compileTarget(step.target)}.selectOption(${step.options ? `[${step.options.map(value).join(', ')}]` : value(step.option ?? '')})`,
      ]
    case 'check':
      return [`await ${compileTarget(step.target)}.setChecked(${step.checked ? 'true' : 'false'})`]
    case 'press':
      return [
        step.target
          ? `await ${compileTarget(step.target)}.press(${J(step.key)})`
          : `await page.keyboard.press(${J(step.key)})`,
      ]
    case 'wait':
      return [`await page.waitForTimeout(${Number(step.ms)})`]
    case 'goBack':
      return ['await page.goBack()']
    case 'goForward':
      return ['await page.goForward()']
    case 'reload':
      return ['await page.reload()']
    case 'focus':
      return [`await ${compileTarget(step.target)}.focus()`]
    case 'tap': {
      // a device without a touch screen cannot tap: a click there
      const loc = compileTarget(step.target)
      return [`await (test.info().project.use.hasTouch ? ${loc}.tap() : ${loc}.click())`]
    }
    case 'scroll':
      return [
        `await page.evaluate((n) => window.scrollBy(0, n * window.innerHeight), ${step.direction === 'up' ? -step.screens : step.screens})`,
      ]
    case 'waitFor':
      return [
        // the wait fits inside the test's own time limit (0, step by step: no limit to grow)
        `if (test.info().timeout) test.setTimeout(test.info().timeout + ${step.seconds * 1000})`,
        `await ${compileTarget(step.target)}.waitFor({ state: ${J(step.state)}, timeout: ${step.seconds * 1000} })`,
      ]
    case 'expectVisible':
      return [`await expect(${compileTarget(step.target)}).toBeVisible()`]
    case 'expectHidden':
      return [`await expect(${compileTarget(step.target)}).toBeHidden()`]
    case 'expectUrl':
      return [
        `await expect(page).toHaveURL(${step.exact ? `new RegExp(${J(`^https?://[^/]+${escapeRegExp(step.path)}$`)})` : regex(step.path)})`,
      ]
    case 'expectTitle':
      return [`await expect(page).toHaveTitle(${step.exact ? J(step.text) : regex(step.text)})`]
    case 'expectValue': {
      const loc = compileTarget(step.target)
      if (step.values) {
        const secret = step.values.map(secretRefName).find(Boolean)
        return secret
          ? [
              polled(
                `JSON.stringify(await ${loc}.evaluate((el) => [...el.selectedOptions].map((o) => o.value))) === JSON.stringify([${step.values.map(value).join(', ')}])`,
                `values match secret ${secret}`,
              ),
            ]
          : [`await expect(${loc}).toHaveValues([${step.values.map((v) => J(v)).join(', ')}])`]
      }
      const v = step.value ?? ''
      const name = secretRefName(v)
      if (name)
        return [
          polled(`(await ${loc}.inputValue()) === (${value(v)})`, `value matches secret ${name}`),
        ]
      return [`await expect(${loc}).toHaveValue(${J(v)})`]
    }
    case 'expectText': {
      const loc = compileTarget(step.target)
      const name = secretRefName(step.text)
      if (name) {
        const has = step.exact
          ? `(await ${loc}.innerText()).trim() === (${value(step.text)})`
          : `(await ${loc}.innerText()).includes(${value(step.text)})`
        return [polled(has, `text matches secret ${name}`, step.not)]
      }
      return [
        `await expect(${loc})${not(step.not)}.${step.exact ? 'toHaveText' : 'toContainText'}(${J(step.text)})`,
      ]
    }
    case 'expectCount':
      return [
        `await expect(${compileTarget(step.target)})${not(step.not)}.toHaveCount(${Number(step.count)})`,
      ]
    case 'expectAttribute': {
      const loc = compileTarget(step.target)
      const name = secretRefName(step.value)
      if (name)
        return [
          polled(
            `(await ${loc}.getAttribute(${J(step.name)})) === (${value(step.value)})`,
            `attribute matches secret ${name}`,
            step.not,
          ),
        ]
      return [
        `await expect(${loc})${not(step.not)}.toHaveAttribute(${J(step.name)}, ${J(step.value)})`,
      ]
    }
    case 'expectAttached':
    case 'expectEnabled':
    case 'expectDisabled':
    case 'expectChecked':
    case 'expectEditable':
    case 'expectEmpty':
    case 'expectFocused':
    case 'expectInViewport':
      return [
        `await expect(${compileTarget(step.target)})${not(step.not)}.${STATE_MATCHERS[step.action]}()`,
      ]
    case 'expectPageLook':
    case 'expectLook': {
      const opts = [
        ...(step.action === 'expectPageLook' && step.full ? ['fullPage: true'] : []),
        ...(step.mask?.length
          ? [`mask: [${step.mask.map((m) => compileTarget(m)).join(', ')}]`]
          : []),
        TOLERANCE[step.tolerance ?? 'normal'],
      ]
      const subject = step.action === 'expectLook' ? compileTarget(step.target) : 'page'
      return [
        `await expect(${subject}).toHaveScreenshot(${J(lookFile(step.name))}, { ${opts.join(', ')} })`,
      ]
    }
    case 'screenshot':
      // Named by step index only: Playwright names its attachment copy after it, so free text never reaches a file name.
      return [
        step.target
          ? `const { path, contentType } = await shoot((o) => ${compileTarget(step.target)}.screenshot({ ...o${hide} }), ${J(`capture-${i}`)})`
          : `const { path, contentType } = await shoot((o) => page.screenshot({ ...o${step.full ? ', fullPage: true' : ''}${hide} }), ${J(`capture-${i}`)})`,
        `await test.info().attach(${J(`allgreen-capture:${i}`)}, { path, contentType })`,
        "await rm(path) // the report keeps Playwright's copy",
      ]
  }
}

/**
 * Asks Allgreen whether a step may go (a run watched step by step), again and again until it says so: Allgreen
 * answers "ask again" every 25 s, and lets every step go when the run is stopped.
 */
const STEP_GATE = [
  'const gate = async (index, total, phrase) => {',
  '  for (;;) {',
  '    const res = await fetch(process.env.ALLGREEN_STEP_URL ?? "", {',
  '      method: "POST",',
  '      headers: {',
  '        "content-type": "application/json",',
  '        "x-allgreen-token": process.env.ALLGREEN_STEP_TOKEN ?? "",',
  '        "x-allgreen-project": process.env.ALLGREEN_STEP_PROJECT ?? "",',
  '      },',
  '      body: JSON.stringify({ plan: planName, index, total, phrase }),',
  '    }).catch(() => undefined)',
  '    if (res?.ok && (await res.json().catch(() => ({}))).go) return',
  '    // refused or unreachable: not a tight loop',
  '    if (!res?.ok) await new Promise((r) => setTimeout(r, 1000))',
  '  }',
  '}',
  '',
]

/**
 * Records each test's network to `network.har` in its output folder, attached once the context closed it;
 * `failed`: the file of a test that went as expected is deleted instead.
 */
const har = (keep: 'all' | 'failed'): string[] => [
  'test.use({ contextOptions: async ({ contextOptions }, use, testInfo) => {',
  '  const path = testInfo.outputPath("network.har")',
  '  await use({ ...contextOptions, recordHar: { path, content: "embed", mode: "full" } })',
  '  // the context is closed by now: the file is complete',
  ...(keep === 'failed'
    ? [
        '  if (testInfo.status === testInfo.expectedStatus) await rm(path, { force: true })',
        '  else',
      ]
    : []),
  `  ${keep === 'failed' ? '  ' : ''}testInfo.attachments.push({ name: "har", path, contentType: "application/json" })`,
  '} })',
  '',
]

/**
 * Compiles a plan to the source of a `.spec.ts` file. The login plan's spec also saves its session
 * to `metadata.storageStatePath` (set on the setup projects); other specs stay plain Playwright.
 */
export function compilePlan(input: {
  isLoginPlan: boolean
  plan: Plan
  locale: Locale
  importFrom: string
  /** The project's files folder (absolute) on a run; absent: `files/` beside the exported tests' folder. */
  filesDir?: string
  /** Each step waits for Allgreen to let it go (a run watched step by step). */
  stepByStep?: true
  /** The project's banners to close whenever they show. */
  banners?: Project['banners']
  /** The project fails a step in which the page had an error. */
  pageErrors?: true
  /** A screenshot of the page after each step (screenshot steps aside), for the report. */
  everyStep?: true
  /** A filmed run: each step played like a person (never in exported tests). */
  film?: Film
  /** Each test records the page's network to a `.har` file, attached as `har`, kept for every test or a failed one only (never in exported tests). */
  har?: 'all' | 'failed'
}): string {
  const { plan, locale, importFrom, filesDir } = input
  const file = (name: string) =>
    filesDir === undefined
      ? // beside the exported tests' folder, wherever Playwright is started from and whatever the module system
        `join(test.info().project.testDir, "..", "files", ${J(name)})`
      : J(join(filesDir, name))
  const uploads = plan.steps.some((s) => s.action === 'upload')
  const tabs = plan.steps.some(
    (s) => s.action === 'firstTab' || (s.action === 'click' && s.opensTab),
  )
  const dialogs = plan.steps.some((s) => s.action === 'dialog' || s.action === 'expectDialog')
  const fixtures = [tabs ? 'page: firstPage' : 'page', ...(tabs || dialogs ? ['context'] : [])]
  const lines = [
    `import { test, expect } from ${J(importFrom)}`,
    ...(uploads && filesDir === undefined ? ['import { join } from "node:path"'] : []),
    ...(input.everyStep ||
    input.har === 'failed' ||
    plan.steps.some((s) => s.action === 'screenshot')
      ? ['import { rm } from "node:fs/promises"']
      : []),
    '',
    ...(input.har ? har(input.har) : []),
    ...(plan.steps.some((s) => s.action === 'screenshot') ? SHOOT : []),
    ...(input.stepByStep ? [`const planName = ${J(plan.name)}`, ...STEP_GATE] : []),
    `test(${J(plan.name)}, async ({ ${fixtures.join(', ')} }${input.isLoginPlan ? ', testInfo' : ''}) => {`,
    ...(tabs
      ? [
          '  let page = firstPage',
          '  // a tab closed: back to the first one',
          '  context.on("page", (p) => p.on("close", () => { if (page === p) page = firstPage }))',
        ]
      : []),
    ...(dialogs
      ? [
          '  // each "At the next dialog" step answers one; the others are dismissed',
          '  const dialogs: { next: { accept: boolean; answer?: string }[]; last: string } = { next: [], last: "" }',
          '  context.on("dialog", async (d) => {',
          '    // "leave this page?": accepted, as Playwright does without a handler',
          '    if (d.type() === "beforeunload") return d.accept()',
          '    dialogs.last = d.message()',
          '    const how = dialogs.next.shift()',
          '    await (how?.accept ? d.accept(how.answer) : d.dismiss())',
          '  })',
        ]
      : []),
    // a step may wait for the user as long as they like
    ...(input.stepByStep ? ['  test.setTimeout(0)'] : []),
    ...(input.banners?.length
      ? [
          '  // closed whenever they show, in every tab',
          `  const closeBanners = async (p: typeof ${tabs ? 'firstPage' : 'page'}) => {`,
          ...input.banners.map(
            (b) =>
              `    await p.addLocatorHandler(${compileTarget(b.shows, 'p')}, async () => { await ${compileTarget(b.close, 'p')}.click() })`,
          ),
          '  }',
          '  await closeBanners(page)',
          ...(tabs ? ['  context.on("page", (p) => void closeBanners(p))'] : []),
        ]
      : []),
    ...(input.film ? REACH : []),
    ...(input.film?.pointer ? [`  await page.context().addInitScript(${POINTER})`] : []),
    ...(input.pageErrors
      ? [
          '  const pageErrors: string[] = []',
          '  page.context().on("weberror", (e) => pageErrors.push(e.error().message))',
        ]
      : []),
  ]
  plan.steps.forEach((step, i) => {
    if (input.stepByStep)
      lines.push(`  await gate(${i}, ${plan.steps.length}, ${J(stepPhrase(step, locale))})`)
    lines.push(`  await test.step(${J(`[${i}] ${stepPhrase(step, locale)}`)}, async () => {`)
    if (input.film) {
      lines.push(
        `    if (test.info().timeout) test.setTimeout(test.info().timeout + ${FILM_STEP_MS})`,
      )
      // an action's element, and a look check's: checks read the page, they do not reach for it
      const target = 'target' in step ? step.target : undefined
      // waitFor waits for the element itself (maybe to go away): nothing to reach
      if (
        target &&
        step.action !== 'waitFor' &&
        (!step.action.startsWith('expect') || step.action === 'expectLook')
      )
        lines.push(`    await reach(${compileTarget(target)}, ${POINTER_ACTIONS.has(step.action)})`)
    }
    for (const l of compileStep(step, i, file, input.film)) lines.push(`    ${l}`)
    if (input.pageErrors)
      lines.push(
        // a round trip to the page first: an error its last action raised has arrived by then
        '    await page.evaluate(() => 0).catch(() => {})',
        '    if (pageErrors.length) throw new Error("allgreen:pageError " + JSON.stringify(pageErrors[0]))',
      )
    if (input.everyStep && step.action !== 'screenshot')
      lines.push(
        // best effort: a page that cannot be shot (tab closed, dialog open) never fails a step
        '    try {',
        // named by step index only, like captures
        `      const stepShot = test.info().outputPath(${J(`step-${i}.webp`)})`,
        `      await page.screenshot({ path: stepShot, type: "webp", quality: ${SHOT_QUALITY} })`,
        `      await test.info().attach(${J(`allgreen-step:${i}`)}, { path: stepShot, contentType: "image/webp" })`,
        "      await rm(stepShot) // the report keeps Playwright's copy",
        '    } catch {}',
      )
    // time for animations to end on screen
    if (input.film) lines.push(`    await new Promise((r) => setTimeout(r, ${FILM_PAUSE_MS}))`)
    lines.push('  }, { box: true })')
  })
  if (input.isLoginPlan)
    lines.push(
      '  const storageStatePath = testInfo.project.metadata.storageStatePath',
      '  if (storageStatePath) await page.context().storageState({ path: storageStatePath })',
    )
  lines.push('})', '')
  return lines.join('\n')
}
