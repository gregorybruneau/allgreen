import type { Plan, Project } from '../core/schema.js'

const KEY = 'allgreen.token'

/** An API refusal: HTTP status, the body's `error` code and `message`, and its other fields. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: Record<string, unknown> = {},
  ) {
    super(message)
  }
}

/** The server never answered (stopped, or the connection dropped). */
export class NetworkError extends Error {}

/** What is wrong in one project file, as the API reports it. */
export type FileIssues = { file: string; issues: { path: string; message: string }[] }

/** `GET /api/project`: the project and/or why it is invalid (both: fixable in the form), its version and every plan. */
export type ProjectInspection = {
  project: Project | null
  projectError?: FileIssues
  projectVersion?: string
  plans: (
    | ({ slug: string; version: string } & ({ plan: Plan } | { error: FileIssues }))
    // a copy or placeholder a sync service left in plans/, not a plan
    | { slug: string; leftover: 'conflictCopy' | 'notDownloaded'; of: string }
  )[]
}

/** The project open in the app (`GET /api/app` and every `/api/app/…` change answer `{ open }`). */
export type AppOpen = { dir: string; name?: string }

/** One entry of `GET /api/app/projects`, most recently opened first. */
export type AppProject = {
  dir: string
  name?: string
  lastOpenedAt?: string
  key: string
  status: 'ok' | 'missing'
  synced?: 'iCloud' | 'OneDrive' | 'Dropbox' | 'Google Drive' | 'maybe iCloud'
  planCount?: number
  lastRun?: { id: string; ok: boolean }
}

let shown: string | undefined
/** The project this page shows (app mode): sent with each project call, so a server with another one open refuses it. */
export function showProject(dir: string | undefined): void {
  shown = dir
}

let gone: (() => void) | undefined
/** `f` runs when the server answers that the project this page worked on is no longer open (app mode). */
export function onProjectGone(f: () => void): void {
  gone = f
}

/** Moves the session token from the address (`?token=`, first load) to `sessionStorage`. Call before the router starts. */
export function captureToken(): void {
  const url = new URL(location.href)
  const token = url.searchParams.get('token')
  if (token === null) return
  sessionStorage.setItem(KEY, token)
  url.searchParams.delete('token')
  history.replaceState(history.state, '', url.href)
}

const token = () => sessionStorage.getItem(KEY) ?? ''

function request(method: string, path: string, body?: unknown, raw?: Blob): Promise<Response> {
  return fetch(path, {
    method,
    headers: {
      'x-allgreen-token': token(),
      ...(shown !== undefined &&
        !path.startsWith('/api/app') && { 'x-allgreen-project': encodeURIComponent(shown) }),
      ...(body !== undefined && { 'content-type': 'application/json' }),
      ...(raw && { 'content-type': 'application/octet-stream' }),
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
    ...(raw && { body: raw }),
  }).catch(() => {
    throw new NetworkError()
  })
}

async function parsed(res: Response): Promise<unknown> {
  const text = await res.text()
  try {
    return text ? JSON.parse(text) : undefined
  } catch {
    return undefined // not an API answer (a proxy page, say)
  }
}

function refusal(res: Response, data: unknown): ApiError {
  const { error, message, ...details } = (data ?? {}) as Record<string, unknown>
  if (error === 'noProjectOpen' || error === 'projectChanged') gone?.()
  return new ApiError(
    res.status,
    typeof error === 'string' ? error : 'internal',
    typeof message === 'string' ? message : res.statusText,
    details,
  )
}

/** Calls the local API with the session token; resolves to the parsed answer (undefined if empty), throws {@link ApiError}. */
export async function api<T>(
  method: string,
  path: string,
  body?: unknown,
  /** Bytes to send as they are (a file) instead of a JSON body. */
  raw?: Blob,
): Promise<T> {
  const res = await request(method, path, body, raw)
  const data = await parsed(res)
  if (res.ok) return data as T
  throw refusal(res, data)
}

/** POSTs `body` and saves the file the API answers with in the browser's downloads; resolves to its name. */
export async function download(path: string, body: unknown): Promise<string> {
  const res = await request('POST', path, body)
  if (!res.ok) throw refusal(res, await parsed(res))
  const named = /filename\*=UTF-8''([^;]+)/.exec(res.headers.get('content-disposition') ?? '')
  const name = named ? decodeURIComponent(named[1]!) : 'download'
  const url = URL.createObjectURL(await res.blob())
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000) // the browser has started saving it by then
  return name
}

/** Address of a run's file (screenshot, trace), with the token since `<img>` cannot send headers. */
export function fileUrl(runId: string, path: string): string {
  const rel = path.split('/').map(encodeURIComponent).join('/')
  return `/api/runs/${encodeURIComponent(runId)}/files/${rel}?token=${encodeURIComponent(token())}`
}

/**
 * Splits an `invalid` answer's issues between the form `fields` (an issue path `devices.2` goes to `devices`) and
 * the `other` issues. The first message per field wins.
 */
export function fieldErrors(
  e: ApiError,
  fields: string[],
): { fields: Record<string, string>; other: FileIssues['issues'] } {
  const files = (e.details.errors ?? [e.details]) as Partial<FileIssues>[]
  const result = { fields: {} as Record<string, string>, other: [] as FileIssues['issues'] }
  for (const issue of files.flatMap((f) => f.issues ?? [])) {
    const { path, message } = issue
    const field = fields.find((f) => path === f || path.startsWith(`${f}.`))
    if (field) result.fields[field] ??= message
    else result.other.push(issue)
  }
  return result
}

/** Keeps `file` in the open project's files; resolves to the name it is kept under. */
export async function uploadFile(file: File): Promise<string> {
  const { name } = await api<{ name: string }>(
    'POST',
    `/api/files?name=${encodeURIComponent(file.name)}`,
    undefined,
    file,
  )
  return name
}
