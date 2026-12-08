import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { compileConfig, deviceSlug, matrix, projectId, setupProjectId } from './config.js'
import type { Project } from './schema.js'

const base: Project = {
  version: 1,
  name: 'P',
  baseUrl: 'https://x.test',
  browsers: ['chromium', 'firefox'],
  devices: ['Desktop', 'iPhone 15'],
}
const cfg = (project: Project): string =>
  compileConfig({
    project,
    testDir: '/t/tests',
    outputDir: '/t/out',
    importFrom: '@playwright/test',
    reportFile: '/t/out/r.json',
  })

describe('config', () => {
  it('films every test at the screen size when a run is filmed', () => {
    const src = compileConfig({
      project: {
        ...base,
        loginPlan: 'login',
        conditions: { desktopSize: { width: 1600, height: 1000 } },
      },
      testDir: '/t/tests',
      outputDir: '/t/out',
      importFrom: '@playwright/test',
      film: true,
      hidePointer: '/t/out/generated/pointer.css',
    })
    const line = (name: string) =>
      src
        .split('\n')
        .slice(src.split('\n').findIndex((l) => l.includes(`name: "${name}"`)))
        .find((l) => l.includes('use:'))
    expect(line('chromium__desktop')).toContain(
      'video: { mode: "on", size: {"width":1600,"height":1000}, fps: 60 }',
    )
    const phone = line('chromium__iphone-15')
    expect(phone).toMatch(/video: \{ mode: "on", size: \{"width":\d+,"height":\d+\}, fps: 60 \}/)
    expect(phone).not.toContain('1600')
    // the sign-in plan's cell comes from its setup project
    expect(line('setup__chromium__desktop')).toContain(
      'video: { mode: "on", size: {"width":1600,"height":1000}, fps: 60 }',
    )
    // look checks take a style file only: the drawn pointer kept out of them
    expect(src).toContain('toHaveScreenshot: { stylePath: "/t/out/generated/pointer.css" }')
    expect(src).not.toContain('retain-on-failure",\n    video') // no global video line fights it
    expect(src).not.toContain('video: "retain-on-failure"')
  })
  it('keeps videos of failures only otherwise', () => {
    const src = cfg({ ...base, loginPlan: 'login' })
    expect(src).toContain('video: "retain-on-failure"')
    expect(src).not.toContain('mode: "on"')
  })
  it('slugs device names', () => {
    expect(deviceSlug('iPhone 15')).toBe('iphone-15')
    expect(deviceSlug('Desktop')).toBe('desktop')
  })
  it('names Playwright projects from browser and device', () => {
    expect(projectId('chromium', 'iPhone 15')).toBe('chromium__iphone-15')
    expect(setupProjectId('chromium', 'iPhone 15')).toBe('setup__chromium__iphone-15')
  })
  it('emits outputDir-based paths with / as written, on every OS', () => {
    const src = compileConfig({
      project: { ...base, loginPlan: 'login' },
      testDir: './tests',
      outputDir: './test-results',
      importFrom: '@playwright/test',
    })
    expect(src).toContain('outputDir: "./test-results/artifacts"')
    expect(src).toContain('"./test-results/auth/chromium__desktop.json"')
    expect(src).not.toContain('\\')
  })
  it('firefox with a mobile device is not applicable', () => {
    expect(matrix(base)).toContainEqual({
      browser: 'firefox',
      device: 'iPhone 15',
      supported: false,
    })
    expect(matrix(base)).toHaveLength(4)
    const src = cfg(base)
    expect(src).not.toContain('firefox__iphone-15')
    expect(src).toContain('"chromium__iphone-15"')
    expect(src).toContain('"firefox__desktop"')
  })
  it('sets timeouts, retries, reporter and puts browserName after the device spread', () => {
    const src = cfg(base)
    for (const s of [
      'retries: 1',
      'timeout: 120000',
      'actionTimeout: 10000',
      'navigationTimeout: 30000',
      'screenshot: "only-on-failure"',
      'trace: "retain-on-failure"',
      'video: "retain-on-failure"',
      '"/t/out/r.json"',
    ])
      expect(src).toContain(s)
    expect(src).toContain('viewport: {"width":1440,"height":900}')
    expect(src).toContain('use: { ...devices["iPhone 15"], browserName: "chromium" }')
    expect(ts.transpileModule(src, { reportDiagnostics: true }).diagnostics).toEqual([])
  })
  it('reads basic auth password from the environment', () => {
    const src = cfg({ ...base, basicAuth: { username: 'u"x', passwordSecret: 'PW' } })
    expect(src).toContain(
      'httpCredentials: { username: "u\\"x", password: process.env["ALLGREEN_PW"] ?? "", origin: "https://x.test" }',
    )
  })
  it('quotes the basic auth secret name even if a project bypassed the schema', () => {
    const src = cfg({
      ...base,
      basicAuth: { username: 'u', passwordSecret: 'X; process.exit(1); //' },
    })
    expect(src).toContain('process.env["ALLGREEN_X; process.exit(1); //"]')
  })
  it('adds a setup project per browser x device and depends on it', () => {
    const src = cfg({ ...base, loginPlan: 'login' })
    expect(src).toContain('"setup__chromium__desktop"')
    expect(src).toContain('dependencies: ["setup__chromium__desktop"]')
    expect(src).toContain('testIgnore: "**/login.spec.ts"')
    expect(src).toContain('testMatch: "**/login.spec.ts"')
    expect(src).toContain('/t/out/auth/chromium__desktop.json')
    expect(src).toContain('storageState')
    expect(src).not.toContain('setup__firefox__iphone-15')
  })
})

describe('look references', () => {
  it('a run reads and writes them in the project, writing the missing ones', () => {
    const src = compileConfig({
      project: base,
      testDir: '/r/generated',
      outputDir: '/r',
      importFrom: '@playwright/test',
      snapshotPathTemplate:
        '/p/allgreen/references/{testFileBaseName}/{arg}-{projectName}-{platform}{ext}',
      updateSnapshots: 'missing',
    })
    expect(src).toContain(
      '  snapshotPathTemplate: "/p/allgreen/references/{testFileBaseName}/{arg}-{projectName}-{platform}{ext}",',
    )
    expect(src).toContain('  updateSnapshots: "missing",')
  })
  it('an export keeps Playwright’s own rule for missing ones', () => {
    const src = compileConfig({
      project: base,
      testDir: './tests',
      outputDir: './test-results',
      importFrom: '@playwright/test',
      snapshotPathTemplate: './references/{testFileBaseName}/{arg}-{projectName}-{platform}{ext}',
    })
    expect(src).not.toContain('updateSnapshots')
  })
})

describe('run settings', () => {
  it('keep today’s values when unset', () => {
    const src = cfg(base)
    expect(src).toContain('  retries: 1,')
    expect(src).toContain('  expect: { timeout: 5000 },')
    expect(src).toContain('    actionTimeout: 10000,')
    expect(src).not.toContain('maxFailures')
  })
  it('follow the project’s settings, patience for actions and checks alike', () => {
    const src = cfg({ ...base, run: { retries: 2, patience: 20, maxFailures: 3 } })
    expect(src).toContain('  retries: 2,')
    expect(src).toContain('  expect: { timeout: 20000 },')
    expect(src).toContain('    actionTimeout: 20000,')
    expect(src).toContain('  maxFailures: 3,')
  })
})

describe('a repeated run', () => {
  it('repeats each plan', () => {
    const src = compileConfig({
      project: base,
      testDir: '/t',
      outputDir: '/o',
      importFrom: '@playwright/test',
      repeatEach: 5,
    })
    expect(src).toContain('  repeatEach: 5,')
  })
})

describe('a watched run', () => {
  it('slows the browser down', () => {
    const src = compileConfig({
      project: base,
      testDir: '/t',
      outputDir: '/o',
      importFrom: '@playwright/test',
      slowMo: 300,
    })
    expect(src).toContain('launchOptions: { slowMo: 300 }')
  })
})

describe('simulated conditions', () => {
  it('sets the language, time zone, look, motion, certificate and screen size for every plan', () => {
    const src = cfg({
      ...base,
      conditions: {
        locale: 'fr-FR',
        timezone: 'Europe/Paris',
        colorScheme: 'dark',
        reducedMotion: true,
        badCertificates: true,
        desktopSize: { width: 1920, height: 1080 },
      },
    })
    expect(src).toContain('    locale: "fr-FR",')
    expect(src).toContain('    timezoneId: "Europe/Paris",')
    expect(src).toContain('    colorScheme: "dark",')
    expect(src).toContain('    reducedMotion: "reduce",')
    expect(src).toContain('    ignoreHTTPSErrors: true,')
    expect(src).toContain('viewport: {"width":1920,"height":1080}')
    // a phone keeps its own screen
    expect(src).toContain('...devices["iPhone 15"]')
  })
  it('runs Chromium in the Chrome or Edge installed on the computer', () => {
    const src = cfg({ ...base, conditions: { chromium: 'msedge' } })
    expect(src).toMatch(/browserName: "chromium", channel: "msedge"/)
    expect(src).not.toMatch(/browserName: "firefox", channel/)
  })
  it('keeps a project without conditions as it was', () => {
    const src = cfg(base)
    for (const word of ['locale', 'timezoneId', 'colorScheme', 'channel', 'ignoreHTTPSErrors'])
      expect(src).not.toContain(word)
  })
})
