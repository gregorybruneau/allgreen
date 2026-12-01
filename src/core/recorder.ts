import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, type Browser, type Page } from '@playwright/test'
import { projectId } from './config.js'
import { resolveDevice } from './devices.js'
import { loadProject } from './project-files.js'
import { setSecret } from './project-write.js'
import { listProjectFiles } from './files.js'
import { pickedTarget } from './picked.js'
import { convertAction, type SkipReason } from './recorded.js'
import { startRecording } from './recorder-api.js'
import { BrowsersMissingError } from './results.js'
import { listRuns } from './runs-history.js'
import {
  SecretNameSchema,
  type Project,
  type SecretName,
  type Step,
  type Target,
} from './schema.js'
import type { ProjectStore } from './store.js'

export { BrowsersMissingError }

/** What the recording session shows: steps so far (typed values masked) and actions that could not become steps. */
export type RecordingView = {
  status: 'recording' | 'finished'
  startedAt: string
  /** Id of the run whose saved sign-in the browser started with. */
  signedInFrom?: string
  steps: Step[]
  skipped: { reason: SkipReason; action: string; hint?: string }[]
}

/** One browser recording session at a time. `page()` is for tests only (driving the page without a window). */
export type Recorder = {
  start(store: ProjectStore, opts: { path: string }): Promise<RecordingView>
  view(): RecordingView | null
  finish(store: ProjectStore): Promise<RecordingView & { newSecrets: SecretName[] }>
  /** Opens a window on `path` until the user clicks an element: its target, or `cancelled`. */
  pick(
    store: ProjectStore,
    opts: { path: string },
  ): Promise<{ target: Target } | { cancelled: true }>
  cancelPick(): Promise<void>
  close(): Promise<void>
  page(): Page | undefined
}

/** The element picked has no equivalent in a plan (a test id, a technical selector): `described` says what it was. */
export class CannotNameError extends Error {
  constructor(readonly described: string) {
    super('This element cannot be named in a plan yet')
    this.name = 'CannotNameError'
  }
}

/** A recording session is already open. */
export class RecordingInProgressError extends Error {
  constructor() {
    super('A recording is already in progress')
    this.name = 'RecordingInProgressError'
  }
}

/** There is no recording session to finish. */
export class NoRecordingError extends Error {
  constructor() {
    super('No recording in progress')
    this.name = 'NoRecordingError'
  }
}

/** The browser could not be opened; Playwright's message is not relayed, as it may hold a typed value. */
export class RecorderLaunchError extends Error {
  constructor() {
    super('could not open a browser window')
    this.name = 'RecorderLaunchError'
  }
}

/** The start path resolves to a page outside the project's site (`//host`, or `/\t/host` once the URL parser drops the tab). */
export class OffSitePathError extends Error {
  constructor() {
    super("The page must be on the project's site")
    this.name = 'OffSitePathError'
  }
}

const MASK = '••••'
const AUTH_ID = projectId('chromium', 'Desktop')

/** A converted action; `secret` marks a fill typed in a password field. */
type Entry = { step: Step; secret?: boolean } | { skip: SkipReason; action: string; hint?: string }

type Session = {
  status: RecordingView['status']
  startedAt: string
  signedInFrom?: string
  entries: Entry[]
  browser?: Browser
  page?: Page
  closing?: Promise<void>
  finishing?: Promise<RecordingView & { newSecrets: SecretName[] }>
}

/** A secret name from the field's visible name: `'Card number'` gives `'CARD_NUMBER'`. */
function secretNameFor(step: Step & { action: 'fill' }): SecretName {
  const t = step.target
  const name = (t.by === 'role' ? (t.name ?? '') : t.text)
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
  if (!name) return 'PASSWORD'
  return SecretNameSchema.parse(/^[A-Z]/.test(name) ? name : `FIELD_${name}`)
}

// Runs in every page: tells the recorder whether the focused element is a password field.
// composedPath()[0] is the real element, also inside a shadow root (e.target is retargeted to the host there).
// Typing in a password field reports it again, so a missed or stale focus flag cannot leave it unmarked.
// A field once seen as a password stays one: "show password" switches it to type=text while it is typed in.
const FOCUS_SCRIPT = `{
  const seen = new WeakSet()
  const isPassword = (e) => {
    const t = e.composedPath()[0]
    if (!(t instanceof HTMLInputElement)) return false
    if (t.type === 'password' || /\\b(current|new)-password\\b/.test(t.autocomplete)) seen.add(t)
    return seen.has(t)
  }
  new MutationObserver((records) => {
    for (const r of records) if (r.oldValue?.toLowerCase() === 'password') seen.add(r.target)
  }).observe(document, { subtree: true, attributeFilter: ['type'], attributeOldValue: true })
  addEventListener('focusin', (e) => window.__allgreenField(isPassword(e)), true)
  addEventListener('input', (e) => { if (isPassword(e)) window.__allgreenField(true) }, true)
}`

/** Creates the recorder; `headless` hides the browser window (tests). */
export function createRecorder(opts: { headless?: boolean } = {}): Recorder {
  let session: Session | null = null

  const closeBrowser = (s: Session) =>
    s.browser ? (s.closing ??= s.browser.close().catch(() => {})) : Promise.resolve()
  const end = (s: Session) => {
    s.status = 'finished'
    void closeBrowser(s)
  }

  const view = (s: Session): RecordingView => ({
    status: s.status,
    startedAt: s.startedAt,
    ...(s.signedInFrom ? { signedInFrom: s.signedInFrom } : {}),
    // every typed value is hidden until the session is finished: a keystroke may be part of a password
    steps: s.entries.flatMap((e) =>
      'step' in e ? [e.step.action === 'fill' ? { ...e.step, value: MASK } : e.step] : [],
    ),
    skipped: s.entries.flatMap((e) =>
      'skip' in e
        ? [{ reason: e.skip, action: e.action, ...(e.hint ? { hint: e.hint } : {}) }]
        : [],
    ),
  })

  let picking: { browser?: Browser; page?: Page; cancelled?: true } | null = null
  const launch = () =>
    chromium.launch({
      headless: opts.headless ?? false,
      handleSIGINT: false, // Ctrl-C is the CLI's: it cleans up (e.g. the demo's temp copy) before exiting
    })
  const launchError = (e: unknown) =>
    e instanceof Error && e.message.includes("Executable doesn't exist")
      ? new BrowsersMissingError(['chromium'])
      : new RecorderLaunchError()

  /** What a browser window on the project needs: the page to open, credentials, the last signed-in session. */
  async function prepare(store: ProjectStore, path: string) {
    const { project } = await loadProject(store.dir)
    const origin = new URL(project.baseUrl).origin
    const url = new URL(path, project.baseUrl)
    if (url.origin !== origin) throw new OffSitePathError()
    const secrets = await store.secrets.load()
    let storageState: string | undefined
    let signedInFrom: string | undefined
    if (project.loginPlan)
      for (const run of await listRuns(store)) {
        const file = join(store.runsDir, run.id, 'auth', `${AUTH_ID}.json`)
        if (existsSync(file)) {
          storageState = file
          signedInFrom = run.id
          break
        }
      }
    return { project, origin, url, secrets, storageState, signedInFrom }
  }
  const contextOptions = (
    project: Project,
    origin: string,
    secrets: Record<string, string>,
    storageState: string | undefined,
  ) => ({
    viewport: resolveDevice('Desktop').viewport,
    ...(project.basicAuth && {
      httpCredentials: {
        username: project.basicAuth.username,
        password: secrets[project.basicAuth.passwordSecret] ?? '',
        origin, // never sent to another site the page links to
      },
    }),
    ...(storageState && { storageState }),
  })

  return {
    async start(store, { path }) {
      if (session || picking) throw new RecordingInProgressError()
      const s: Session = { status: 'recording', startedAt: new Date().toISOString(), entries: [] }
      session = s
      try {
        const { project, origin, url, secrets, storageState, signedInFrom } = await prepare(
          store,
          path,
        )
        if (signedInFrom) s.signedInFrom = signedInFrom
        const files = await listProjectFiles(store.dir) // an upload of one of them becomes a step
        try {
          s.browser = await launch()
          if (session !== s) throw new RecorderLaunchError() // closed while launching
          s.browser.on('disconnected', () => end(s))
          const context = await s.browser.newContext(
            contextOptions(project, origin, secrets, storageState),
          )
          let passwordFocused = false
          await context.exposeBinding('__allgreenField', (_src, isPassword: unknown) => {
            passwordFocused = isPassword === true
          })
          await context.addInitScript(FOCUS_SCRIPT)
          let mainPage = ''
          let lastPage = ''
          // the tab the last "opens a new tab" click opened, and whether one is still to come
          let tab = ''
          let tabComing = false
          let lastCounted = false
          // shortcut: an action made while Playwright re-attaches its recorder after a navigation is not recorded, upgrade: install the recorder before the page's first input
          await startRecording(context, (kind, _page, action) => {
            if (action.name === 'openPage' && !mainPage) mainPage = action.pageGuid
            // the first action in a new tab after such a click: that tab is followed
            if (tabComing && action.pageGuid !== mainPage && action.pageGuid !== tab) {
              tab = action.pageGuid
              tabComing = false
            }
            let c = convertAction(action, { baseUrl: project.baseUrl, mainPage, files, tab })
            // the page it opened on, reported late as a navigation: the plan is already there
            if (
              c &&
              'step' in c &&
              c.step.action === 'goto' &&
              !s.entries.length &&
              action.pageGuid === mainPage &&
              c.step.path === url.pathname + url.search + url.hash
            )
              c = null
            const prev = kind === 'updated' && lastCounted ? s.entries.pop() : undefined
            lastCounted = c !== null
            if (!c) return
            // back in the first tab after acting in one a click opened: the plan goes back too
            if (kind === 'added' && action.name !== 'openPage') {
              if (action.pageGuid === mainPage && lastPage && lastPage !== mainPage) {
                s.entries.push({ step: { action: 'firstTab' } })
                tab = '' // left for the first one: no longer followed
              }
              if ('step' in c) lastPage = action.pageGuid
            }
            if ('step' in c && c.step.action === 'click' && c.step.opensTab) tabComing = true
            const entry: Entry =
              'step' in c && c.step.action === 'fill'
                ? {
                    step: c.step,
                    secret: passwordFocused || (prev && 'step' in prev && prev.secret) || false,
                  }
                : c
            s.entries.push(entry)
          })
          context.on('page', (p) =>
            p.on('close', () => {
              if (!context.pages().length) end(s)
            }),
          )
          s.page = await context.newPage()
          await s.page.goto(url.href)
        } catch (e) {
          throw launchError(e)
        }
        return view(s)
      } catch (e) {
        await closeBrowser(s)
        if (session === s) session = null
        throw e
      }
    },

    async pick(store, { path }) {
      if (session || picking) throw new RecordingInProgressError()
      const p: { browser?: Browser; page?: Page; cancelled?: true } = {}
      picking = p
      try {
        const { project, origin, url, secrets, storageState } = await prepare(store, path)
        let page: Page
        try {
          p.browser = await launch()
          // cancelled or closed while it launched: nothing opens
          if (p.cancelled) return { cancelled: true }
          const context = await p.browser.newContext(
            contextOptions(project, origin, secrets, storageState),
          )
          page = p.page = await context.newPage()
          await page.goto(url.href)
        } catch (e) {
          // "Cancel", or the window closed, while it opens: a cancel, not a failure
          if (p.cancelled || p.page?.isClosed()) return { cancelled: true }
          throw launchError(e)
        }
        if (p.cancelled) return { cancelled: true } // cancelled before the window was up
        // the window closed or "Cancel": nothing chosen
        const chosen = await page.pickLocator().catch(() => undefined)
        if (!chosen) return { cancelled: true }
        // shortcut: Playwright's own selector string (not public); a rename makes every pick "cannot name", the
        // pick test catches it on an upgrade
        const selector = (chosen as unknown as { _selector?: unknown })._selector
        const target = typeof selector === 'string' ? pickedTarget(selector) : undefined
        if (!target) throw new CannotNameError(chosen.toString())
        return { target }
      } finally {
        if (picking === p) picking = null
        await p.browser?.close().catch(() => {})
      }
    },

    async cancelPick() {
      if (!picking) return
      picking.cancelled = true
      await picking.browser?.close().catch(() => {})
    },

    view: () => (session ? view(session) : null),

    finish(store) {
      const s = session
      if (!s) return Promise.reject(new NoRecordingError())
      // a second "Finish" gets the same result instead of writing secrets twice
      s.finishing ??= (async () => {
        await closeBrowser(s)
        s.status = 'finished'
        const values = await store.secrets.load()
        const newSecrets: SecretName[] = []
        const steps: Step[] = []
        for (const e of s.entries) {
          if (!('step' in e)) continue
          const step = { ...e.step } // entries keep raw values, so a failed finish can be retried
          steps.push(step)
          if (step.action !== 'fill' || !step.value) continue
          const value = step.value
          let name = Object.keys(values)
            .sort()
            .find((k) => values[k] === value)
          if (!name && e.secret) {
            const base = secretNameFor(step)
            name = base
            for (let i = 2; Object.hasOwn(values, name); i++) name = `${base}_${i}`
            await setSecret(store, name, value)
            values[name] = value
            newSecrets.push(name)
          }
          if (name) step.value = `{{${name}}}`
        }
        return { ...view(s), steps, newSecrets }
      })().then(
        (out) => {
          if (session === s) session = null
          return out
        },
        (e: unknown) => {
          s.finishing = undefined // the session stays, to retry or close()
          throw e
        },
      )
      return s.finishing
    },

    async close() {
      const s = session
      session = null
      if (s) await closeBrowser(s)
      await this.cancelPick()
    },

    page: () => session?.page ?? picking?.page,
  }
}
