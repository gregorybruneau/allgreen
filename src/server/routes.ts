import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
import { devices } from '@playwright/test'
import { describeFileError, describeWithSecrets } from '../core/describe.js'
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
import { initProject } from '../core/project-files.js'
import { RecordingInProgressError, type Recorder } from '../core/recorder.js'
import { RUN_ID } from '../core/run.js'
import type { runRegistry } from '../core/run-registry.js'
import { readRun, runFiles } from '../core/runs-history.js'
import type { SecretName } from '../core/schema.js'
import type { ProjectStore } from '../core/store.js'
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

/**
 * Maps any thrown error to an HTTP status and a `{ error, message, ...details }` body: the server's own refusals, then
 * the core's {@link describeWithSecrets} (secret values redacted, paths relative to the project's folder).
 */
export async function describeHttp(
  store: ProjectStore,
  e: unknown,
): Promise<{ status: number; body: { error: string; message: string } }> {
  if (e instanceof HttpError)
    return { status: e.status, body: { error: e.code, message: e.message } }
  const { status, code, message, details } = await describeWithSecrets(store, e)
  return { status, body: { error: code, message, ...details } }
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

type Ctx = {
  dir: string
  store: ProjectStore
  runs: ReturnType<typeof runRegistry>
  recording: Recording
}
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
    const { status, body } = await describeHttp(ctx.store, e)
    send(res, status, body)
  }
}
