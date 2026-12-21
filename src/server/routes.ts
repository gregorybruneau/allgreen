import { spawn, type ChildProcess } from 'node:child_process'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { copyFile, mkdir, mkdtemp, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { basename, extname, isAbsolute, join } from 'node:path'
import { devices } from '@playwright/test'
import { z } from 'zod'
import { BrowserInstallError, type BrowserTools } from '../core/browsers.js'
import { addProject, listProjects, relocateProject, removeProject } from '../core/app-projects.js'
import { describeFileError, describeWithSecrets } from '../core/describe.js'
import { mcpbBundle } from '../core/mcpb.js'
import {
  createPlan,
  deletePlan,
  inspectProject,
  PlanNotFoundError,
  savePlan,
  saveProject,
  secretStatus,
  setSecret,
} from '../core/project-write.js'
import { addProjectFile, listProjectFiles } from '../core/files.js'
import { acceptAllLooks, acceptLook } from '../core/looks.js'
import { initProject, loadProject } from '../core/project-files.js'
import { RecordingInProgressError, type Recorder } from '../core/recorder.js'
import type { Film } from '../core/compile.js'
import { playwrightPaths, playwrightVersion, RUN_ID, type Watch } from '../core/run.js'
import { RunInProgressError, type runRegistry } from '../core/run-registry.js'
import { isNewer, VERSION, type Release } from '../core/updates.js'
import { readRun, runFiles } from '../core/runs-history.js'
import {
  BrowserNameSchema,
  FileNameSchema,
  type BrowserName,
  type SecretName,
} from '../core/schema.js'
import type { Keyring, ProjectStore } from '../core/store.js'
import type { SyncEnv } from '../core/synced.js'
import { exportZip } from '../core/export.js'
import { exportReport, type ReportFormat } from '../core/report.js'
import { isLocale, LOCALES, type Locale } from '../core/locales.js'
import type { appEvents } from './app-events.js'
import { appTools } from './app-mcp.js'
import { callTool, jsonResult } from '../mcp/protocol.js'
import { APP_HINTS } from '../mcp/tools/app-tools.js'
import { supportsBrowser, type DeviceName } from '../core/devices.js'
import { decodePath, sendFile } from './static.js'
import { FILES } from './security.js'

const MAX_BODY = 1024 * 1024

/** An error answered with its own status and code. */
class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message)
  }
}

/** A project route was called in app mode with no project open. */
export class NoProjectOpenError extends Error {
  constructor() {
    super('No project is open')
    this.name = 'NoProjectOpenError'
  }
}

/**
 * Maps any thrown error to an HTTP status and a `{ error, message, ...details }` body: the server's own refusals, then
 * the core's {@link describeWithSecrets} (secret values redacted, paths relative to the project's folder, if any).
 */
export async function describeHttp(
  store: ProjectStore | undefined,
  e: unknown,
): Promise<{ status: number; body: { error: string; message: string } }> {
  if (e instanceof NoProjectOpenError)
    return { status: 409, body: { error: 'noProjectOpen', message: e.message } }
  if (e instanceof HttpError)
    return { status: e.status, body: { error: e.code, message: e.message } }
  const { status, code, message, details } = await describeWithSecrets(store, e)
  return { status, body: { error: code, message, ...details } }
}

const tooLarge = () => new HttpError(413, 'tooLarge', 'The request body is over 1 MB')
/** The largest file a plan may upload. */
const MAX_FILE = 50 * 1024 * 1024
const fileTooLarge = () => new HttpError(413, 'fileTooLarge', 'The file is over 50 MB')

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  if (!/^application\/json\s*(;|$)/i.test(req.headers['content-type'] ?? ''))
    throw new HttpError(
      415,
      'unsupportedMediaType',
      'Send a JSON body (Content-Type: application/json)',
    )
  // Answered before reading: leaving the stream mid-body would reset the connection instead of sending the 413.
  if (Number(req.headers['content-length']) > MAX_BODY) throw tooLarge()
  let size = 0
  const chunks: Buffer[] = []
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length
    if (size > MAX_BODY) throw tooLarge() // chunked body: the connection may be reset instead
    chunks.push(chunk)
  }
  let body: unknown
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    // fixed message: the parser's would quote the body, which may hold a secret value
    throw new HttpError(400, 'badRequest', 'The request body is not valid JSON')
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body))
    throw new HttpError(400, 'badRequest', 'The request body must be a JSON object')
  return body as Record<string, unknown>
}

function str(body: Record<string, unknown>, key: string): string {
  const v = body[key]
  if (typeof v !== 'string') throw new HttpError(400, 'badRequest', `"${key}" must be a string`)
  return v
}

/**
 * The server's recording: the recorder, the plan (slug) that owns its session, and the last finished result, kept
 * until that plan's editor acknowledges it has appended the steps (or the next start).
 */
export type Recording = {
  recorder: Recorder
  plan?: string
  result?: Awaited<ReturnType<Recorder['finish']>> & { plan: string }
}

/** An open project: its folder, store, runs and recording (`name` from the app's list, in app mode). */
export type Ctx = {
  /** Opened by the desktop app: its secrets live in the keychain, never in a file of the folder. */
  app?: true
  /** Opens the file manager on a file (the desktop app only). */
  reveal?: (file: string, folder?: boolean) => void
  /** Where the desktop app saves a run's file the user downloads (their Downloads folder). */
  downloads?: string
  /** The trace viewers opened from this server (shared by its projects): closed with it. */
  viewers: Set<ChildProcess>
  dir: string
  name?: string
  store: ProjectStore
  runs: ReturnType<typeof runRegistry>
  recording: Recording
  /** The file last exported or saved to Downloads: the one file "Show in its folder" may show after it. */
  exportedTo?: string
}

/**
 * The server's state: the open project (always one, outside app mode), and in app mode the app's data folder,
 * keyring, a way to make a project's context, and the queue its changes go through one at a time.
 */
export type State = {
  project?: Ctx
  app?: {
    dataDir: string
    keyring: Keyring
    browsers: BrowserTools
    /** The browsers install: running now, its last progress, or how the last one failed. */
    install: {
      running: boolean
      /** Stops the install running now (the server closes). */
      stop?: AbortController
      progress?: { name: string; percent: number }
      failure?: { cause: string; tail: string[] }
    }
    /** The machine `synced` is judged against (default: this one's); tests stand in another. */
    syncEnv?: SyncEnv
    /** The live projects, one per folder (real path), shared by the window and the assistant. */
    contexts: Map<string, Ctx>
    /** `dir`'s live project, made on first use (its name refreshed when given). */
    live(dir: string, name?: string): Ctx
    queue: Promise<unknown>
    /** What the window is told (it asks with `GET /api/app/events`). */
    events: ReturnType<typeof appEvents>
    /** The window's language, as it last said: the assistant's runs use it. */
    locale: Locale
    /** How long the assistant waits for the window to show a page (tests shorten it). */
    showWaitMs?: number
    /** How to run this Allgreen again, for `allgreen mcp --app` (unknown in tests). */
    launch?: { node: string; main: string }
    /** Asks for the latest published version; its answer is kept for the server's life. */
    latest: () => Promise<Release | undefined>
    newer?: Promise<Release | undefined>
  }
}
type App = NonNullable<State['app']>

type Reply = { status?: number; body?: unknown } | 'sent'
type Route<C = Ctx> = [
  method: string,
  path: RegExp,
  handle: (
    ctx: C,
    params: string[],
    body: () => Promise<Record<string, unknown>>,
    res: ServerResponse,
  ) => Promise<Reply>,
]

const DEVICES = [
  { name: 'Desktop', mobile: false },
  ...Object.entries(devices).map(([name, d]) => ({ name, mobile: d.isMobile })),
]

const routes: Route<Ctx>[] = [
  [
    'GET',
    /^\/api\/project$/,
    async ({ dir }) => {
      const i = await inspectProject(dir)
      return {
        body: {
          ...i,
          ...(i.projectError && { projectError: describeFileError(i.projectError, dir) }),
          plans: i.plans.map((p) =>
            'error' in p ? { ...p, error: describeFileError(p.error, dir) } : p,
          ),
        },
      }
    },
  ],
  [
    'POST',
    /^\/api\/project\/init$/,
    async ({ dir, app }, _, body) => {
      const b = await body()
      await initProject(dir, {
        name: str(b, 'name'),
        baseUrl: str(b, 'baseUrl'),
        ...(isLocale(b.locale) && { locale: b.locale }),
        ...(app && { secretsFile: false }),
      })
      return { status: 204 }
    },
  ],
  [
    'PUT',
    /^\/api\/project$/,
    async ({ dir }, _, body) => {
      const b = await body()
      return { body: await saveProject(dir, b.project, str(b, 'version')) }
    },
  ],
  [
    'POST',
    /^\/api\/plans$/,
    async ({ dir }, _, body) => ({ body: await createPlan(dir, str(await body(), 'name')) }),
  ],
  [
    'GET',
    /^\/api\/plans\/([^/]+)$/,
    async ({ dir }, [slug]) => {
      const entry = (await inspectProject(dir)).plans.find((p) => p.slug === slug)
      if (!entry || 'leftover' in entry) throw new PlanNotFoundError([slug ?? ''])
      if ('error' in entry) throw entry.error
      return { body: { plan: entry.plan, version: entry.version } }
    },
  ],
  [
    'PUT',
    /^\/api\/plans\/([^/]+)$/,
    async ({ dir }, [slug], body) => {
      const b = await body()
      return { body: await savePlan(dir, slug ?? '', b.plan, str(b, 'version')) }
    },
  ],
  [
    'DELETE',
    /^\/api\/plans\/([^/]+)$/,
    async ({ dir, recording }, [slug]) => {
      await deletePlan(dir, slug ?? '')
      // a recording for a deleted plan has no editor left to collect it: it would block every other plan
      if (recording.result?.plan === slug) recording.result = undefined
      if (recording.plan === slug && recording.recorder.view()) await recording.recorder.close()
      return { status: 204 }
    },
  ],
  ['GET', /^\/api\/files$/, async ({ dir }) => ({ body: await listProjectFiles(dir) })],
  [
    'POST',
    /^\/api\/files$/,
    async ({ dir }, _, __, res) => {
      // a file of any kind: its bytes as the body, its name in the address
      const req = res.req
      const name = new URL(req.url ?? '/', 'http://x').searchParams.get('name') ?? ''
      if (!FileNameSchema.safeParse(name).success)
        throw new HttpError(400, 'badRequest', 'Send a file name, not a path')
      if (Number(req.headers['content-length']) > MAX_FILE) throw fileTooLarge()
      const chunks: Buffer[] = []
      let size = 0
      for await (const chunk of req as AsyncIterable<Buffer>) {
        size += chunk.length
        if (size > MAX_FILE) throw fileTooLarge()
        chunks.push(chunk)
      }
      return { body: { name: await addProjectFile(dir, name, Buffer.concat(chunks)) } }
    },
  ],
  ['GET', /^\/api\/secrets$/, async ({ store }) => ({ body: await secretStatus(store) })],
  [
    'PUT',
    /^\/api\/secrets\/([^/]+)$/,
    async ({ store }, [name], body) => {
      await setSecret(store, name as SecretName, str(await body(), 'value'))
      return { status: 204 }
    },
  ],
  ['GET', /^\/api\/devices$/, async () => ({ body: DEVICES })],
  [
    'POST',
    /^\/api\/runs$/,
    async ({ runs, dir }, _, body, res) => {
      const { plans, locale, repeat, watch, everyStep, film, har } = await body()
      if (!isLocale(locale))
        throw new HttpError(400, 'badRequest', `"locale" must be one of ${LOCALES.join(', ')}`)
      if (
        repeat !== undefined &&
        !(typeof repeat === 'number' && Number.isInteger(repeat) && repeat >= 2 && repeat <= 10)
      )
        throw new HttpError(400, 'badRequest', '"repeat" must be a whole number from 2 to 10')
      if (everyStep !== undefined && everyStep !== true)
        throw new HttpError(400, 'badRequest', '"everyStep" must be true when given')
      if (everyStep && (repeat !== undefined || watch !== undefined))
        throw new HttpError(
          400,
          'badRequest',
          'A screenshot at each step is not repeated or watched',
        )
      if (
        film !== undefined &&
        !(typeof film === 'object' && film !== null && typeof (film as Film).pointer === 'boolean')
      )
        throw new HttpError(
          400,
          'badRequest',
          '"film" must be { pointer: true or false } when given',
        )
      if (film && (repeat !== undefined || watch !== undefined || everyStep !== undefined))
        throw new HttpError(
          400,
          'badRequest',
          'A filmed run is not repeated, watched or shot at each step',
        )
      if (har !== undefined && har !== true)
        throw new HttpError(400, 'badRequest', '"har" must be true when given')
      if (watch !== undefined) await checkWatch(dir, plans, watch, repeat)
      if (
        plans !== undefined &&
        !(Array.isArray(plans) && plans.every((p) => typeof p === 'string'))
      )
        throw new HttpError(400, 'badRequest', '"plans" must be a list of plan names')
      return {
        body: {
          id: await runs.start({
            plans,
            locale,
            ...(repeat !== undefined && { repeat }),
            ...(watch !== undefined && { watch: watch as Watch }),
            ...(everyStep && { everyStep: true as const }),
            ...(film !== undefined && { film: { pointer: (film as Film).pointer } }),
            ...(har && { har: true as const }),
            // a step-by-step run's steps ask this server, as this page does
            ...((watch as Watch | undefined)?.stepByStep && {
              gate: {
                base: `http://${res.req.headers.host ?? ''}`,
                token: String(res.req.headers['x-allgreen-token'] ?? ''),
                project: encodeURIComponent(dir),
              },
            }),
          }),
        },
      }
    },
  ],
  [
    'POST',
    /^\/api\/recording$/,
    async ({ store, recording }, _, body) => {
      const b = await body()
      const path = str(b, 'path')
      const plan = str(b, 'plan')
      // a page of the project's site only: `//host` or `\\host` would leave it
      if (!/^\/(?![/\\])/.test(path))
        throw new HttpError(400, 'badRequest', '"path" must start with a single /')
      if (recording.recorder.view()) throw new RecordingInProgressError()
      const before = { plan: recording.plan, result: recording.result }
      Object.assign(recording, { plan, result: undefined }) // set before the launch: a poll meanwhile names its plan
      try {
        return { body: { ...(await recording.recorder.start(store, { path })), plan } }
      } catch (e) {
        Object.assign(recording, before)
        throw e
      }
    },
  ],
  [
    'POST',
    /^\/api\/export$/,
    async (ctx, _, body, res) => {
      const b = await body()
      const opts = { ...(isLocale(b.locale) && { locale: b.locale }) }
      if (b.download === true) return download(res, (to) => exportZip(ctx.dir, to, opts))
      const to = str(b, 'to')
      if (!isAbsolute(to)) throw new HttpError(400, 'badRequest', '"to" must be a full folder path')
      const done = await exportZip(ctx.dir, to, opts)
      ctx.exportedTo = done.file
      return { body: done }
    },
  ],
  [
    'POST',
    /^\/api\/runs\/([^/]+)\/report$/,
    async (ctx, [id], body, res) => {
      if (!RUN_ID.test(id ?? '')) throw new HttpError(404, 'notFound', 'No such run')
      const b = await body()
      const format = b.format
      if (format !== 'html' && format !== 'pdf')
        throw new HttpError(400, 'badRequest', '"format" must be html or pdf')
      if (!isLocale(b.locale))
        throw new HttpError(400, 'badRequest', `"locale" must be one of ${LOCALES.join(', ')}`)
      const opts = {
        format: format as ReportFormat,
        locale: b.locale,
        failuresOnly: b.failuresOnly === true,
      }
      if (b.download === true)
        return download(res, (to) => exportReport(ctx.store, id ?? '', { ...opts, to }))
      const to = str(b, 'to')
      if (!isAbsolute(to)) throw new HttpError(400, 'badRequest', '"to" must be a full folder path')
      const done = await exportReport(ctx.store, id ?? '', { ...opts, to })
      ctx.exportedTo = done.file
      return { body: done }
    },
  ],
  [
    'POST',
    /^\/api\/export\/reveal$/,
    async ({ reveal, exportedTo }) => {
      // the desktop app has a file manager to open, and only on the folder just exported
      if (!reveal || !exportedTo) throw new HttpError(404, 'notFound', 'Nothing exported')
      reveal(exportedTo)
      return { status: 202, body: {} }
    },
  ],
  [
    'POST',
    /^\/api\/pick$/,
    async ({ store, recording }, _, body) => {
      const path = str(await body(), 'path')
      // a page of the project's site only: `//host` or `\\host` would leave it
      if (!/^\/(?![/\\])/.test(path))
        throw new HttpError(400, 'badRequest', '"path" must start with a single /')
      return { body: await recording.recorder.pick(store, { path }) }
    },
  ],
  [
    'POST',
    /^\/api\/pick\/cancel$/,
    async ({ recording }) => {
      await recording.recorder.cancelPick()
      return { status: 204 }
    },
  ],
  [
    'GET',
    /^\/api\/recording$/,
    async ({ recording: { recorder, plan, result } }) => {
      const view = recorder.view()
      if (view) return { body: { ...view, plan } }
      // values only come from "finish": here just whose result is waiting
      return { body: result ? { status: 'finished', plan: result.plan } : { status: 'idle' } }
    },
  ],
  [
    'POST',
    /^\/api\/recording\/finish$/,
    async ({ store, recording }) => {
      // a repeated finish (lost answer, page left meanwhile) gets the same result
      if (!recording.recorder.view() && recording.result) return { body: recording.result }
      const r = await recording.recorder.finish(store)
      recording.result = { ...r, plan: recording.plan ?? '' }
      return { body: recording.result }
    },
  ],
  [
    'POST',
    /^\/api\/recording\/ack$/,
    async ({ recording }, _, body) => {
      if (recording.result?.plan === str(await body(), 'plan')) recording.result = undefined
      return { status: 204 }
    },
  ],
  ['GET', /^\/api\/runs$/, async ({ runs }) => ({ body: await runs.list() })],
  [
    'POST',
    /^\/api\/runs\/([^/]+)\/stop$/,
    async ({ runs }, [id]) => {
      // answered once the run has ended (interrupted), so the project can be left right away
      if (runs.running() === id) await runs.abort()
      return { status: 204 }
    },
  ],
  [
    'GET',
    /^\/api\/runs\/([^/]+)$/,
    async ({ runs }, [id]) => {
      if (!RUN_ID.test(id ?? '')) throw new HttpError(404, 'notFound', 'No such run')
      return { body: await runs.status(id ?? '') }
    },
  ],
  [
    'DELETE',
    /^\/api\/runs\/([^/]+)$/,
    async ({ runs }, [id]) => {
      if (!RUN_ID.test(id ?? '')) throw new HttpError(404, 'notFound', 'No such run')
      await runs.remove(id ?? '')
      return { status: 204 }
    },
  ],
  [
    'POST',
    /^\/api\/runs\/([^/]+)\/trace$/,
    async ({ app, store, viewers }, [id], body) => {
      // the desktop app has no terminal to run `show-trace` in
      if (!app || !RUN_ID.test(id ?? '')) throw new HttpError(404, 'notFound', 'No such run')
      const file = str(await body(), 'file')
      const named = await readRun(store, id ?? '').then(runFiles, (): string[] => [])
      if (!named.includes(file) || !file.endsWith('.zip'))
        throw new HttpError(404, 'notFound', 'No such file')
      const child = spawn(
        process.execPath,
        [playwrightPaths().cli, 'show-trace', join(store.runsDir, id ?? '', file)],
        // its own group on Unix, for killTree
        { stdio: 'ignore', windowsHide: true, detached: process.platform !== 'win32' },
      )
      viewers.add(child)
      child.on('error', () => {}) // no viewer is no reason to fail the server
      child.on('close', () => viewers.delete(child))
      return { status: 202, body: {} }
    },
  ],
  [
    'POST',
    /^\/api\/runs\/reveal$/,
    async ({ store, reveal }) => {
      // the desktop app has a file manager to open: the folder of every run, made if no run has been yet
      if (!reveal) throw new HttpError(404, 'notFound', 'No file manager')
      await mkdir(store.runsDir, { recursive: true })
      reveal(store.runsDir, true)
      return { status: 202, body: {} }
    },
  ],
  [
    'POST',
    /^\/api\/runs\/([^/]+)\/reveal$/,
    async ({ store, reveal }, [id], body) => {
      // the desktop app has a file manager to open
      if (!reveal || !RUN_ID.test(id ?? '')) throw new HttpError(404, 'notFound', 'No such run')
      const file = str(await body(), 'file')
      // only a file the report names, by exact path: the run folder also holds signed-in sessions
      const named = await readRun(store, id ?? '').then(runFiles, (): string[] => [])
      if (!named.includes(file)) throw new HttpError(404, 'notFound', 'No such file')
      reveal(join(store.runsDir, id ?? '', file))
      return { status: 202, body: {} }
    },
  ],
  [
    'POST',
    /^\/api\/runs\/([^/]+)\/save$/,
    async (ctx, [id], body) => {
      // the desktop app's window cannot say where a download went: it saves to Downloads, then can show it
      const { store, downloads } = ctx
      if (!downloads || !RUN_ID.test(id ?? '')) throw new HttpError(404, 'notFound', 'No such run')
      const b = await body()
      const file = str(b, 'file')
      const named = await readRun(store, id ?? '').then(runFiles, (): string[] => [])
      if (!named.includes(file)) throw new HttpError(404, 'notFound', 'No such file')
      // a plain name of the same kind as the file: never a path, never another kind of file
      const name = str(b, 'name')
      if (!/^[\w.-]+$/.test(name) || name.startsWith('.') || extname(name) !== extname(file))
        throw new HttpError(400, 'badRequest', '"name" must be a plain file name of the same kind')
      await mkdir(downloads, { recursive: true })
      const stem = name.slice(0, -extname(name).length)
      let saved = join(downloads, name)
      for (
        let n = 1;
        await stat(saved).then(
          () => true,
          () => false,
        );
        n++
      )
        saved = join(downloads, `${stem} (${n})${extname(name)}`)
      await copyFile(join(store.runsDir, id ?? '', file), saved)
      ctx.exportedTo = saved
      return { body: { name: basename(saved) } }
    },
  ],
  [
    'POST',
    /^\/api\/runs\/([^/]+)\/next$/,
    async ({ runs }, [id], body) => {
      // a step of a step-by-step run asks to go: held until the user lets it (or "ask again" after a while)
      const b = await body()
      const step = {
        plan: str(b, 'plan').slice(0, 200),
        index: Number(b.index),
        total: Number(b.total),
        phrase: str(b, 'phrase').slice(0, 500),
      }
      if (!Number.isInteger(step.index) || !Number.isInteger(step.total) || step.index < 0)
        throw new HttpError(400, 'badRequest', '"index" and "total" must be whole numbers')
      return { body: await runs.next(id ?? '', step) }
    },
  ],
  [
    'POST',
    /^\/api\/runs\/([^/]+)\/go$/,
    async ({ runs }, [id], body) => {
      const b = await body()
      runs.go(id ?? '', {
        all: b.all === true,
        ...(typeof b.plan === 'string' &&
          Number.isInteger(b.index) && { step: { plan: b.plan, index: b.index as number } }),
      })
      return { status: 204 }
    },
  ],
  [
    'POST',
    /^\/api\/runs\/([^/]+)\/accept$/,
    async ({ store }, [id], body) => {
      if (!RUN_ID.test(id ?? '')) throw new HttpError(404, 'notFound', 'No such run')
      const b = await body()
      const browser = str(b, 'browser')
      if (!BrowserNameSchema.safeParse(browser).success)
        throw new HttpError(400, 'badRequest', '"browser" must be a browser')
      await acceptLook(
        store,
        id ?? '',
        { plan: str(b, 'plan'), browser: browser as BrowserName, device: str(b, 'device') },
        str(b, 'name'),
      )
      return { status: 204 }
    },
  ],
  [
    'POST',
    /^\/api\/runs\/([^/]+)\/accept-all$/,
    async ({ store }, [id]) => {
      if (!RUN_ID.test(id ?? '')) throw new HttpError(404, 'notFound', 'No such run')
      return { body: { accepted: await acceptAllLooks(store, id ?? '') } }
    },
  ],
  [
    'GET',
    /^\/api\/runs\/([^/]+)\/files\/(.+)$/,
    async ({ store }, [id, rel], _, res) => {
      if (!RUN_ID.test(id ?? '')) throw new HttpError(404, 'notFound', 'No such run')
      const named = await readRun(store, id ?? '').then(runFiles, (): string[] => [])
      const runDir = join(store.runsDir, id ?? '')
      if (
        named.includes(rel ?? '') &&
        (await sendFile(res, runDir, rel, { 'cache-control': 'no-store' }))
      )
        return 'sent'
      throw new HttpError(404, 'notFound', 'No such file')
    },
  ],
]

/**
 * Makes a file in a fresh temporary folder and sends it as a download (a browser saves it in its own downloads
 * folder); the temporary folder goes once it is sent.
 */
async function download(
  res: ServerResponse,
  make: (folder: string) => Promise<{ file: string }>,
): Promise<'sent'> {
  const folder = await mkdtemp(join(tmpdir(), 'allgreen-download-'))
  try {
    const { file } = await make(folder)
    const data = await readFile(file)
    res
      .writeHead(200, {
        'content-type': 'application/octet-stream',
        'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(basename(file))}`,
        'cache-control': 'no-store',
      })
      .end(data)
    return 'sent'
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
}

/** A watched run: one plan, on one browser and one device of the project, not repeated. */
async function checkWatch(dir: string, plans: unknown, watch: unknown, repeat: unknown) {
  const refuse = (why: string) => new HttpError(400, 'badRequest', why)
  if (!Array.isArray(plans) || plans.length !== 1) throw refuse('Watch one plan')
  if (repeat !== undefined) throw refuse('A watched run is not repeated')
  const w = (typeof watch === 'object' && watch) as Record<string, unknown>
  const { project } = await loadProject(dir)
  if (!w || !project.browsers.includes(w.browser as BrowserName))
    throw refuse('Watch one of the project’s browsers')
  if (!project.devices.includes(w.device as string))
    throw refuse('Watch one of the project’s devices')
  if (!supportsBrowser(w.device as DeviceName, w.browser as BrowserName))
    throw refuse('This browser cannot run on this device')
  if (w.stepByStep !== undefined && w.stepByStep !== true) throw refuse('"stepByStep" must be true')
  if (Object.keys(w).some((k) => !['browser', 'device', 'stepByStep'].includes(k)))
    throw refuse('Unknown watch option')
}

const absolute = z.string().refine(isAbsolute, 'Must be an absolute path')
const AddBody = z.object({
  dir: absolute,
  // checked by the project's own schema, whose issues name the form's fields
  create: z
    .object({ name: z.string(), baseUrl: z.string(), locale: z.enum(LOCALES).optional() })
    .optional(),
})
const RelocateBody = z.object({ from: absolute, to: absolute })
const RemoveBody = z.object({ dir: absolute, deleteData: z.boolean() })
const ShownBody = z.object({ id: z.number().int(), shown: z.boolean() })

/** Refuses while the open project has a run going. */
const idle = (project: Ctx | undefined) => {
  const id = project?.runs.running()
  if (id) throw new RunInProgressError(id)
}

/** Makes `next` the open project, then stops the previous one's recording. Synchronous up to that stop: call right after {@link idle}. */
async function replace(state: State, next: Ctx | undefined) {
  const old = state.project
  state.project = next
  await old?.recording.recorder.close()
}

const opened = ({ project }: State) => ({
  open: project ? { dir: project.dir, ...(project.name && { name: project.name }) } : null,
})

/** Runs one change to the open project or the list after the previous one has finished. */
function serial(app: App, change: () => Promise<void>): Promise<void> {
  const run = app.queue.then(change)
  app.queue = run.catch(() => {})
  return run
}

/** Lists (or creates) the project in `dir` and opens it; the project already open stays as it is. */
async function open(state: State, app: App, b: z.infer<typeof AddBody>) {
  idle(state.project) // before anything is written
  const entry = await addProject(app.dataDir, b.dir, { create: b.create })
  if (entry.dir === state.project?.dir) return void (state.project.name = entry.name)
  idle(state.project)
  await replace(state, app.live(entry.dir, entry.name))
}

const INSTALLING = 'The browsers are being installed'

/**
 * The assistant's tools that write to a project: queued with the window's changes of the list. Not show_in_app: it
 * waits for the window, whose switch of project goes through that queue.
 */
const QUEUED_TOOLS = new Set(['save_plan', 'run_plans', 'stop_run'])

const appRoutes: Route<State & { app: App }>[] = [
  [
    'GET',
    /^\/api\/app\/browsers$/,
    async ({ app }) => {
      const { running, progress, failure } = app.install
      if (running) return { body: { state: 'installing', missing: [], progress } }
      if (failure) return { body: { state: 'failed', missing: [], failure } }
      const packages = await app.browsers.status()
      const missing = packages.filter((p) => !p.installed).map((p) => p.name)
      if (missing.length) return { body: { state: 'missing', missing } }
      // the browsers only, not the tools installed with them; Playwright names each with its version
      const installed = packages.filter((p) => p.browser).map((p) => p.name)
      return { body: { state: 'ready', missing, installed, playwright: playwrightVersion() } }
    },
  ],
  [
    'POST',
    /^\/api\/app\/browsers\/install$/,
    async ({ app }) => {
      const { install } = app
      if (install.running) throw new HttpError(409, 'installInProgress', INSTALLING)
      const stop = new AbortController()
      Object.assign(install, { running: true, stop, progress: undefined, failure: undefined })
      app.browsers
        .install({ signal: stop.signal, onProgress: (p) => (install.progress = p) })
        .catch((e) => {
          // a failure with no cause (the tool itself broke) still says so, without its message
          install.failure =
            e instanceof BrowserInstallError
              ? { cause: e.cause, tail: e.tail }
              : { cause: 'unknown', tail: [] }
        })
        .finally(() => (install.running = false))
      return { status: 202 }
    },
  ],
  ['GET', /^\/api\/app$/, async (state) => ({ body: opened(state) })],
  [
    'GET',
    /^\/api\/app\/update$/,
    async ({ app }) => {
      // asked once: a newer version than this one, or nothing
      app.newer ??= app.latest().then((r) => (r && isNewer(r.version, VERSION) ? r : undefined))
      const newer = await app.newer
      return { body: { current: VERSION, ...(newer && { latest: newer }) } }
    },
  ],
  [
    'POST',
    /^\/api\/app\/events\/shown$/,
    async ({ app }, _, body) => {
      const { id, shown } = ShownBody.parse(await body())
      app.events.answer(id, shown)
      return { status: 204 }
    },
  ],
  [
    'GET',
    /^\/api\/app\/assistant$/,
    async ({ app }) => {
      if (!app.launch) throw new HttpError(404, 'notFound', 'Unknown here')
      return {
        body: {
          command: app.launch.node,
          args: [app.launch.main, 'mcp', '--app', '--data-dir', app.dataDir],
        },
      }
    },
  ],
  [
    'POST',
    /^\/api\/app\/assistant\/mcpb$/,
    async ({ app }) => {
      if (!app.launch) throw new HttpError(404, 'notFound', 'Unknown here')
      const { version } = JSON.parse(
        await readFile(new URL('../../package.json', import.meta.url), 'utf8'),
      ) as { version: string }
      const bundle = mcpbBundle(
        {
          command: app.launch.node,
          args: [app.launch.main, 'mcp', '--app', '--data-dir', app.dataDir],
        },
        { version, platform: app.syncEnv?.platform ?? process.platform },
      )
      // where the user looks for what they just got; double-clicked from there
      const dir = join(app.syncEnv?.home ?? homedir(), 'Downloads')
      await mkdir(dir, { recursive: true })
      const path = join(dir, 'Allgreen.mcpb')
      await writeFile(path, bundle)
      return { body: { path } }
    },
  ],
  [
    'POST',
    /^\/api\/app\/mcp$/,
    async (state, _, body) => {
      const b = await body()
      const name = str(b, 'name')
      const tools = appTools(state, (change) => serial(state.app, change))
      if (!tools.some((t) => t.name === name)) throw new HttpError(404, 'notFound', 'No such tool')
      if (state.app.install.running && name === 'run_plans')
        return {
          body: jsonResult(
            { error: 'installInProgress', message: INSTALLING, hint: APP_HINTS.installInProgress },
            true,
          ),
        }
      if (!QUEUED_TOOLS.has(name)) return { body: await callTool(tools, name, b.arguments) }
      // after the window's list changes (remove, relocate): never a run or a write on a project just taken out
      let result: Awaited<ReturnType<typeof callTool>> | undefined
      await serial(state.app, async () => void (result = await callTool(tools, name, b.arguments)))
      return { body: result }
    },
  ],
  [
    'GET',
    /^\/api\/app\/events$/,
    async ({ app }, _, __, res) => {
      const q = new URL(res.req.url ?? '/', 'http://x').searchParams
      const locale = q.get('locale')
      if (isLocale(locale)) app.locale = locale
      const since = Number(q.get('since'))
      // first call: no history, just where to start from
      if (!q.has('since') || !Number.isInteger(since))
        return { body: { seq: app.events.seq(), events: [] } }
      const gone = new AbortController()
      res.once('close', () => gone.abort())
      return { body: await app.events.after(since, gone.signal) }
    },
  ],
  [
    'GET',
    /^\/api\/app\/projects$/,
    async ({ app }) => ({ body: await listProjects(app.dataDir, app.syncEnv) }),
  ],
  [
    'POST',
    /^\/api\/app\/projects$/,
    async (state, _, body) => {
      const b = AddBody.parse(await body())
      await serial(state.app, () => open(state, state.app, b))
      return { body: opened(state) }
    },
  ],
  [
    'POST',
    /^\/api\/app\/open$/,
    async (state, _, body) => {
      const { dir } = AddBody.pick({ dir: true }).parse(await body())
      await serial(state.app, () => open(state, state.app, { dir }))
      return { body: opened(state) }
    },
  ],
  [
    'POST',
    /^\/api\/app\/relocate$/,
    async (state, _, body) => {
      const { from, to } = RelocateBody.parse(await body())
      const { app } = state
      await serial(app, async () => {
        // the project is closed while its data moves: no run may start in the old place meanwhile
        const live = app.contexts.get(from)
        idle(live)
        const was = state.project === live ? live : undefined
        if (was) await replace(state, undefined)
        app.contexts.delete(from)
        let dir = from
        try {
          await relocateProject(app.dataDir, from, to, app.keyring)
          dir = await realpath(to)
        } finally {
          if (was) state.project = app.live(dir, was.name)
        }
      })
      return { body: opened(state) }
    },
  ],
  [
    'POST',
    /^\/api\/app\/remove$/,
    async (state, _, body) => {
      const { dir, deleteData } = RemoveBody.parse(await body())
      const { app } = state
      await serial(app, async () => {
        idle(app.contexts.get(dir))
        if (state.project?.dir === dir) await replace(state, undefined)
        app.contexts.delete(dir)
        await removeProject(app.dataDir, dir, { deleteData }, app.keyring)
      })
      return { body: opened(state) }
    },
  ],
]

/** The route matching the request, with its decoded path parameters. */
function find<C>(list: Route<C>[], req: IncomingMessage, pathname: string) {
  for (const [method, path, handle] of list) {
    const m = path.exec(pathname)
    if (!m || method !== req.method) continue
    const params = m.slice(1).map(decodePath)
    if (params.includes(undefined)) throw new HttpError(404, 'notFound', 'Bad path encoding')
    return { handle, params: params as string[] }
  }
}

const send = (res: ServerResponse, status: number, body?: unknown) => {
  if (body === undefined) return void res.writeHead(status).end()
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(body))
}

/**
 * Answers one `/api/*` request (already authorised) with the matching core call: the app's routes in app mode
 * (`/api/app…`), else the open project's (`409 noProjectOpen` when none is).
 */
export async function handleApi(
  state: State,
  req: IncomingMessage,
  res: ServerResponse,
  pathname: string,
): Promise<void> {
  const { app, project } = state
  let store = project?.store // app routes: messages keep the paths they name
  try {
    const body = () => readBody(req)
    const appRoute = app && find(appRoutes, req, pathname)
    if (app?.install.running && req.method === 'POST' && pathname === '/api/runs')
      throw new HttpError(409, 'installInProgress', INSTALLING)
    let reply: Reply
    if (app && appRoute) {
      store = undefined
      // the state itself, not a copy: app routes replace its open project
      reply = await appRoute.handle(state as State & { app: App }, appRoute.params, body, res)
    } else {
      const route = find(routes, req, pathname)
      if (!route) throw new HttpError(404, 'notFound', 'No such API route')
      if (!project) throw new NoProjectOpenError()
      // app mode: a page acts only on the project it shows, which another tab may have switched away from. Run
      // files are exempt: `<img>` cannot send the header, and they are read-only and served by the open project only
      const shown = req.headers['x-allgreen-project']
      if (app && shown !== encodeURIComponent(project.dir) && !FILES.test(pathname))
        throw new HttpError(409, 'projectChanged', 'Another project is open now')
      // checked once the body is in, right before the handler acts (synchronously: a run or recording claims its
      // slot before any await), so a project switched meanwhile gets no run, recording or write it would not track
      const current = async () => {
        const b = await body()
        if (state.project !== project)
          throw new HttpError(409, 'projectChanged', 'Another project was opened meanwhile')
        return b
      }
      reply = await route.handle(project, route.params, current, res)
    }
    if (reply !== 'sent') send(res, reply.status ?? 200, reply.body)
  } catch (e) {
    const { status, body } = await describeHttp(store, e)
    send(res, status, body)
  }
}
