import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
import { devices } from '@playwright/test'
import { ZodError } from 'zod'
import {
  createPlan,
  deletePlan,
  inspectProject,
  PlanNotFoundError,
  savePlan,
  saveProject,
  secretStatus,
  setSecret,
  VersionConflictError,
} from '../core/project-write.js'
import { initProject, ProjectFileError, ProjectLoadError } from '../core/project-files.js'
import {
  NoRecordingError,
  OffSitePathError,
  RecorderLaunchError,
  RecordingInProgressError,
  type Recorder,
} from '../core/recorder.js'
import { BrowsersMissingError, MissingSecretsError, RUN_ID } from '../core/run.js'
import { readRun } from '../core/runs-history.js'
import type { SecretName } from '../core/schema.js'
import { loadSecrets, redactSecrets, SecretsFileError } from '../core/secrets.js'
import { RunInProgressError, type runRegistry } from './runs.js'
import { decodePath, sendFile } from './static.js'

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

const fileError = (e: ProjectFileError) => ({ file: e.file, issues: e.issues })
const errno = (e: unknown) => (e as NodeJS.ErrnoException | undefined)?.code

/** Maps any thrown error to an HTTP status and a `{ error, message, ...details }` body; never a stack. Logs nothing. An internal message is whole: {@link describeWithSecrets} redacts then cuts it. */
export function describeError(e: unknown): {
  status: number
  body: { error: string; message: string }
} {
  const message = e instanceof Error ? e.message : String(e)
  const r = (status: number, error: string, details: object = {}) => ({
    status,
    body: { error, message, ...details },
  })
  if (e instanceof HttpError) return r(e.status, e.code)
  if (e instanceof VersionConflictError) return r(409, 'conflict', { file: e.file })
  if (e instanceof RunInProgressError) return r(409, 'runInProgress', { runId: e.runId })
  if (e instanceof RecordingInProgressError) return r(409, 'recordingInProgress')
  if (e instanceof NoRecordingError) return r(404, 'noRecording')
  if (e instanceof OffSitePathError) return r(422, 'offSitePath')
  if (e instanceof RecorderLaunchError)
    return {
      status: 500,
      body: { error: 'recorderFailedToStart', message: 'Could not open a browser window' },
    }
  if (e instanceof ProjectFileError) return r(422, 'invalid', fileError(e))
  if (e instanceof ProjectLoadError) return r(422, 'invalid', { errors: e.errors.map(fileError) })
  if (e instanceof ZodError)
    return r(422, 'invalid', {
      issues: e.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    })
  if (e instanceof MissingSecretsError) return r(422, 'missingSecrets', { names: e.names })
  if (e instanceof BrowsersMissingError) return r(422, 'browsersMissing', { browsers: e.browsers })
  if (e instanceof SecretsFileError)
    return {
      status: 422,
      body: { error: 'secretsUnreadable', message: 'The secrets file cannot be read' },
    }
  if (e instanceof PlanNotFoundError || errno(e) === 'ENOENT') return r(404, 'notFound')
  if (errno(e) === 'EEXIST') return r(409, 'exists')
  return { status: 500, body: { error: 'internal', message } } // cut to one line once redacted
}

/** {@link describeError} with an internal message redacted of the project's secret values, then cut to its first line (generic if they cannot be read). */
export async function describeWithSecrets(
  dir: string,
  e: unknown,
): Promise<ReturnType<typeof describeError>> {
  const d = describeError(e)
  if (d.body.error !== 'internal') return d
  const secrets = await loadSecrets(dir).catch(() => undefined)
  // redacted before the cut: a value spanning lines would otherwise leave its first fragment unmatched
  const message = secrets
    ? (redactSecrets(d.body.message, secrets).split('\n')[0] ?? '')
    : 'Internal error'
  // Only the redacted line: the raw error or its stack could carry a secret value to the terminal.
  console.error(`Allgreen server error (${e instanceof Error ? e.name : typeof e}): ${message}`)
  return { ...d, body: { ...d.body, message } }
}

const tooLarge = () => new HttpError(413, 'tooLarge', 'The request body is over 1 MB')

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

type Ctx = { dir: string; runs: ReturnType<typeof runRegistry>; recording: Recording }
type Reply = { status?: number; body?: unknown } | 'sent'
type Route = [
  method: string,
  path: RegExp,
  handle: (
    ctx: Ctx,
    params: string[],
    body: () => Promise<Record<string, unknown>>,
    res: ServerResponse,
  ) => Promise<Reply>,
]

const DEVICES = [
  { name: 'Desktop', mobile: false },
  ...Object.entries(devices).map(([name, d]) => ({ name, mobile: d.isMobile })),
]

const routes: Route[] = [
  [
    'GET',
    /^\/api\/project$/,
    async ({ dir }) => {
      const i = await inspectProject(dir)
      return {
        body: {
          ...i,
          ...(i.projectError && { projectError: fileError(i.projectError) }),
          plans: i.plans.map((p) => ('error' in p ? { ...p, error: fileError(p.error) } : p)),
        },
      }
    },
  ],
  [
    'POST',
    /^\/api\/project\/init$/,
    async ({ dir }, _, body) => {
      const b = await body()
      await initProject(dir, { name: str(b, 'name'), baseUrl: str(b, 'baseUrl') })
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
      if (!entry) throw new PlanNotFoundError([slug ?? ''])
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
  ['GET', /^\/api\/secrets$/, async ({ dir }) => ({ body: await secretStatus(dir) })],
  [
    'PUT',
    /^\/api\/secrets\/([^/]+)$/,
    async ({ dir }, [name], body) => {
      await setSecret(dir, name as SecretName, str(await body(), 'value'))
      return { status: 204 }
    },
  ],
  ['GET', /^\/api\/devices$/, async () => ({ body: DEVICES })],
  [
    'POST',
    /^\/api\/runs$/,
    async ({ runs }, _, body) => {
      const { plans, locale } = await body()
      if (locale !== 'en' && locale !== 'fr')
        throw new HttpError(400, 'badRequest', '"locale" must be "en" or "fr"')
      if (
        plans !== undefined &&
        !(Array.isArray(plans) && plans.every((p) => typeof p === 'string'))
      )
        throw new HttpError(400, 'badRequest', '"plans" must be a list of plan names')
      return { body: { id: await runs.start({ plans, locale }) } }
    },
  ],
  [
    'POST',
    /^\/api\/recording$/,
    async ({ dir, recording }, _, body) => {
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
        return { body: { ...(await recording.recorder.start(dir, { path })), plan } }
      } catch (e) {
        Object.assign(recording, before)
        throw e
      }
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
    async ({ dir, recording }) => {
      // a repeated finish (lost answer, page left meanwhile) gets the same result
      if (!recording.recorder.view() && recording.result) return { body: recording.result }
      const r = await recording.recorder.finish(dir)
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
    'GET',
    /^\/api\/runs\/([^/]+)$/,
    async ({ runs }, [id]) => {
      if (!RUN_ID.test(id ?? '')) throw new HttpError(404, 'notFound', 'No such run')
      return { body: await runs.status(id ?? '') }
    },
  ],
  [
    'GET',
    /^\/api\/runs\/([^/]+)\/files\/(.+)$/,
    async ({ dir }, [id, rel], _, res) => {
      if (!RUN_ID.test(id ?? '')) throw new HttpError(404, 'notFound', 'No such run')
      // only what the report links to: the run folder also holds signed-in session state
      const named = await readRun(dir, id ?? '').then(
        (r) =>
          r.cells.flatMap((c) => [
            c.failure?.screenshot,
            c.failure?.trace,
            c.failure?.video,
            ...(c.captures ?? []).map((x) => x.path),
          ]),
        (): (string | undefined)[] => [],
      )
      const runDir = join(dir, '.allgreen', 'runs', id ?? '')
      if (
        named.includes(rel) &&
        (await sendFile(res, runDir, rel, { 'cache-control': 'no-store' }))
      )
        return 'sent'
      throw new HttpError(404, 'notFound', 'No such file')
    },
  ],
]

const send = (res: ServerResponse, status: number, body?: unknown) => {
  if (body === undefined) return void res.writeHead(status).end()
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(body))
}

/** Answers one `/api/*` request (already authorised) with the matching core call. */
export async function handleApi(
  ctx: Ctx,
  req: IncomingMessage,
  res: ServerResponse,
  pathname: string,
): Promise<void> {
  try {
    for (const [method, path, handle] of routes) {
      const m = path.exec(pathname)
      if (!m || method !== req.method) continue
      const params = m.slice(1).map(decodePath)
      if (params.includes(undefined)) throw new HttpError(404, 'notFound', 'Bad path encoding')
      const reply = await handle(ctx, params as string[], () => readBody(req), res)
      if (reply !== 'sent') send(res, reply.status ?? 200, reply.body)
      return
    }
    throw new HttpError(404, 'notFound', 'No such API route')
  } catch (e) {
    const { status, body } = await describeWithSecrets(ctx.dir, e)
    send(res, status, body)
  }
}
