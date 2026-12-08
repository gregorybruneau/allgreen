import {
  ACTION_TIMEOUT_MS,
  EXPECT_TIMEOUT_MS,
  NAVIGATION_TIMEOUT_MS,
  TEST_TIMEOUT_MS,
} from './constants.js'
import { resolveDevice, supportsBrowser, type DeviceName } from './devices.js'
import type { BrowserName, Project } from './schema.js'

const J = JSON.stringify

/** Lowercase, non-alphanumerics to `-`, trimmed: `'iPhone 15'` gives `'iphone-15'`. */
export function deviceSlug(device: string): string {
  return device
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Name of the Playwright project for a browser x device pair: `'chromium__iphone-15'`. */
export function projectId(browser: BrowserName, device: string): string {
  return `${browser}__${deviceSlug(device)}`
}

/** Name of the setup project (login plan) for a browser x device pair: `'setup__chromium__iphone-15'`. */
export function setupProjectId(browser: BrowserName, device: string): string {
  return `setup__${projectId(browser, device)}`
}

/** Every browser x device pair of the project, flagging the ones the browser cannot emulate. */
export function matrix(
  project: Project,
): { browser: BrowserName; device: DeviceName; supported: boolean }[] {
  return project.browsers.flatMap((browser) =>
    project.devices.map((device) => ({
      browser,
      device,
      supported: supportsBrowser(device, browser),
    })),
  )
}

/** The `use` options of a project's simulated conditions (none: nothing, as before). */
function conditionLines(c: Project['conditions']): string[] {
  if (!c) return []
  return [
    ...(c.locale ? [`    locale: ${J(c.locale)},`] : []),
    ...(c.timezone ? [`    timezoneId: ${J(c.timezone)},`] : []),
    ...(c.colorScheme ? [`    colorScheme: ${J(c.colorScheme)},`] : []),
    ...(c.reducedMotion ? ['    reducedMotion: "reduce",'] : []),
    ...(c.badCertificates ? ['    ignoreHTTPSErrors: true,'] : []),
  ]
}

/** Compiles the project to the source of a `playwright.config.ts` (one Playwright project per supported pair). */
export function compileConfig(input: {
  project: Project
  testDir: string
  outputDir: string
  importFrom: string
  /** JSON report path; omitted, Playwright's default reporter is kept (exported projects). */
  reportFile?: string
  /** A reporter file added next to the JSON one: Allgreen's live progress. */
  liveReporter?: string
  /** Where look checks keep their references (Playwright's `snapshotPathTemplate`). */
  snapshotPathTemplate?: string
  /** `missing`: a look with no reference yet writes it and passes (Allgreen's runs, not an export). */
  updateSnapshots?: 'missing'
  /** Each plan this many times (to see if it is flaky). */
  repeatEach?: number
  /** Milliseconds between two gestures: a run someone watches. */
  slowMo?: number
  /** A filmed run: every test on video at its screen's size, the sign-in plan included. */
  film?: true
  /** A style file that hides the drawn pointer, applied to every look check (a filmed run with the pointer). */
  hidePointer?: string
}): string {
  const { project, testDir, outputDir, importFrom, reportFile } = input
  // one setting for both waits once the user changed it
  const patience = project.run?.patience === undefined ? undefined : project.run.patience * 1000
  const login = project.loginPlan === undefined ? undefined : `**/${project.loginPlan}.spec.ts`
  const pairs = matrix(project).filter((m) => m.supported)
  const projects: string[] = []
  const entry = (
    name: string,
    device: DeviceName,
    browser: BrowserName,
    extra: string[],
    useExtra = '',
  ): void => {
    const spread =
      device === 'Desktop'
        ? `viewport: ${J(project.conditions?.desktopSize ?? resolveDevice('Desktop').viewport)}`
        : `...devices[${J(device)}]`
    const size =
      device === 'Desktop'
        ? (project.conditions?.desktopSize ?? resolveDevice('Desktop').viewport)
        : resolveDevice(device).viewport
    // Playwright's default video fits 800x800: too small to judge a page's look
    // the sign-in plan runs in its setup project, which is its cell in the report: filmed too
    // 60 images a second: smooth animations and scrolling (Chromium; Firefox and WebKit give 25 at most)
    const video = input.film ? `, video: { mode: "on", size: ${J(size)}, fps: 60 }` : ''
    const channel =
      browser === 'chromium' && project.conditions?.chromium
        ? `, channel: ${J(project.conditions.chromium)}`
        : ''
    projects.push(
      [
        '    {',
        `      name: ${J(name)},`,
        ...extra.map((l) => `      ${l}`),
        `      use: { ${spread}, browserName: ${J(browser)}${channel}${useExtra}${video} },`,
        '    },',
      ].join('\n'),
    )
  }
  for (const { browser, device } of pairs) {
    const id = projectId(browser, device)
    // '/' on every OS: an exported config must not carry Windows backslashes.
    const state = `${outputDir}/auth/${id}.json`
    if (login) {
      const setup = setupProjectId(browser, device)
      entry(setup, device, browser, [
        `testMatch: ${J(login)},`,
        `metadata: { storageStatePath: ${J(state)} },`,
      ])
      entry(
        id,
        device,
        browser,
        [`testIgnore: ${J(login)},`, `dependencies: [${J(setup)}],`],
        `, storageState: ${J(state)}`,
      )
    } else entry(id, device, browser, [])
  }
  const auth = project.basicAuth
    ? [
        `    httpCredentials: { username: ${J(project.basicAuth.username)}, password: process.env[${J(`ALLGREEN_${project.basicAuth.passwordSecret}`)}] ?? "", origin: ${J(new URL(project.baseUrl).origin)} },`,
      ]
    : []
  return [
    `import { defineConfig, devices } from ${J(importFrom)}`,
    '',
    'export default defineConfig({',
    `  testDir: ${J(testDir)},`,
    `  outputDir: ${J(`${outputDir}/artifacts`)},`,
    `  retries: ${project.run?.retries ?? 1},`,
    ...(project.run?.maxFailures ? [`  maxFailures: ${project.run.maxFailures},`] : []),
    ...(input.snapshotPathTemplate === undefined
      ? []
      : [`  snapshotPathTemplate: ${J(input.snapshotPathTemplate)},`]),
    ...(input.updateSnapshots ? [`  updateSnapshots: ${J(input.updateSnapshots)},`] : []),
    ...(input.repeatEach ? [`  repeatEach: ${Number(input.repeatEach)},`] : []),
    `  timeout: ${TEST_TIMEOUT_MS},`,
    `  expect: { timeout: ${patience ?? EXPECT_TIMEOUT_MS}${input.hidePointer === undefined ? '' : `, toHaveScreenshot: { stylePath: ${J(input.hidePointer)} }`} },`,
    ...(reportFile === undefined
      ? []
      : [
          `  reporter: [["json", { outputFile: ${J(reportFile)} }]${input.liveReporter ? `, [${J(input.liveReporter)}]` : ''}],`,
        ]),
    '  use: {',
    `    baseURL: ${J(project.baseUrl)},`,
    ...auth,
    ...conditionLines(project.conditions),
    `    actionTimeout: ${patience ?? ACTION_TIMEOUT_MS},`,
    `    navigationTimeout: ${NAVIGATION_TIMEOUT_MS},`,
    '    screenshot: "only-on-failure",',
    '    trace: "retain-on-failure",',
    ...(input.film ? [] : ['    video: "retain-on-failure",']),
    ...(input.slowMo ? [`    launchOptions: { slowMo: ${Number(input.slowMo)} },`] : []),
    '  },',
    '  projects: [',
    projects.join('\n'),
    '  ],',
    '})',
    '',
  ].join('\n')
}
