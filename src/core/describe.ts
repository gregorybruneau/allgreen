import { isAbsolute, relative, resolve, sep } from 'node:path'
import { ZodError } from 'zod'
import { AppProjectError } from './app-projects.js'
import { PlanNotFoundError, VersionConflictError } from './project-write.js'
import { ProjectFileError, ProjectLoadError } from './project-files.js'
import {
  NoRecordingError,
  OffSitePathError,
  RecorderLaunchError,
  RecordingInProgressError,
} from './recorder.js'
import { LookError } from './looks.js'
import { CannotNameError } from './recorder.js'
import { BrowsersMissingError, MissingFilesError, MissingSecretsError } from './run.js'
import { RunNotDoneError } from './report.js'
import { RunInProgressError } from './run-registry.js'
import { redactSecrets, SecretsFileError } from './secrets.js'
import { SecretsUnavailableError, type ProjectStore } from './store.js'

/** What a front end tells of an error: an HTTP-like status, a stable code, a message and code-specific details. */
export type ErrorDescription = {
  status: number
  code: string
  message: string
  details: Record<string, unknown>
}

const errno = (e: unknown) => (e as NodeJS.ErrnoException | undefined)?.code

/** `file` relative to `dir` with `/` separators. */
const relativeTo = (dir: string, file: string) => relative(dir, file).split(sep).join('/')

/** A project file's error as front ends show it: its path relative to `dir`, and its issues. */
export function describeFileError(
  e: ProjectFileError,
  dir: string,
): { file: string; issues: ProjectFileError['issues'] } {
  return { file: relativeTo(dir, e.file), issues: e.issues }
}

/** `message` without the project's absolute path: `<dir>/x` becomes `x`, `<dir>` alone `.` (either separator). */
export function withoutDir(message: string, dir: string): string {
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const full = resolve(dir)
  return [...new Set([dir, full, full.split(sep).join('/')])].reduce(
    (m, d) =>
      m
        .replace(new RegExp(`${esc(d)}[\\\\/]`, 'g'), '')
        .replace(new RegExp(`${esc(d)}(?![\\w.-])`, 'g'), '.'),
    message,
  )
}

/**
 * Maps any thrown error to its description; never a stack. Logs nothing. With `dir`, no message or detail names the
 * project's absolute path: file paths are relative to it (with `/`). An internal message is whole:
 * {@link describeWithSecrets} redacts then cuts it.
 */
export function describeError(e: unknown, dir?: string): ErrorDescription {
  // a label (the system keychain) is not a path
  const rel = (file: string) =>
    dir === undefined || !isAbsolute(file) ? file : relativeTo(dir, file)
  const files =
    e instanceof ProjectFileError || e instanceof VersionConflictError
      ? [e.file]
      : e instanceof ProjectLoadError
        ? e.errors.map((x) => x.file)
        : []
  const raw = files.reduce(
    (m, f) => m.replaceAll(f, rel(f)),
    e instanceof Error ? e.message : String(e),
  )
  const message = dir === undefined ? raw : withoutDir(raw, dir)
  const r = (status: number, code: string, details: Record<string, unknown> = {}) => ({
    status,
    code,
    message,
    details,
  })
  const fileError = (x: ProjectFileError) => ({ file: rel(x.file), issues: x.issues })
  if (e instanceof VersionConflictError) return r(409, 'conflict', { file: rel(e.file) })
  if (e instanceof RunInProgressError) return r(409, 'runInProgress', { runId: e.runId })
  if (e instanceof RecordingInProgressError) return r(409, 'recordingInProgress')
  if (e instanceof NoRecordingError) return r(404, 'noRecording')
  if (e instanceof OffSitePathError) return r(422, 'offSitePath')
  if (e instanceof AppProjectError)
    return r(422, 'projectRefused', { reason: e.reason, path: e.path })
  if (e instanceof RecorderLaunchError)
    return {
      status: 500,
      code: 'recorderFailedToStart',
      message: 'Could not open a browser window',
      details: {},
    }
  if (e instanceof ProjectFileError) return r(422, 'invalid', fileError(e))
  if (e instanceof ProjectLoadError) return r(422, 'invalid', { errors: e.errors.map(fileError) })
  if (e instanceof ZodError)
    return r(422, 'invalid', {
      issues: e.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    })
  if (e instanceof MissingSecretsError) return r(422, 'missingSecrets', { names: e.names })
  if (e instanceof CannotNameError) return r(422, 'cannotName', { described: e.described })
  if (e instanceof LookError) return r(e.code === 'notFound' ? 404 : 409, e.code, {})
  if (e instanceof MissingFilesError) return r(422, 'missingFiles', { names: e.names })
  if (e instanceof RunNotDoneError) return r(409, 'runNotDone')
  if (e instanceof BrowsersMissingError) return r(422, 'browsersMissing', { browsers: e.browsers })
  if (e instanceof SecretsFileError)
    return {
      status: 422,
      code: 'secretsUnreadable',
      message: 'The secrets file cannot be read',
      details: {},
    }
  if (e instanceof SecretsUnavailableError)
    return r(422, e.unreadable ? 'keychainEntryUnreadable' : 'keychainUnavailable')
  if (e instanceof PlanNotFoundError || errno(e) === 'ENOENT') return r(404, 'notFound')
  if (errno(e) === 'EEXIST') return r(409, 'exists')
  return r(500, 'internal') // cut to one line once redacted
}

/**
 * {@link describeError} with an internal message redacted of the project's secret values, then cut to its first line
 * (generic if they cannot be read); that line is logged to stderr.
 */
export async function describeWithSecrets(
  store: ProjectStore | undefined,
  e: unknown,
): Promise<ErrorDescription> {
  const d = describeError(e, store?.dir)
  if (d.code !== 'internal') return d
  const secrets = store ? await store.secrets.load().catch(() => undefined) : {} // no project: no secrets
  // redacted before the cut: a value spanning lines would otherwise leave its first fragment unmatched
  const message = secrets
    ? (redactSecrets(d.message, secrets).split('\n')[0] ?? '')
    : 'Internal error'
  // Only the redacted line: the raw error or its stack could carry a secret value to the terminal.
  console.error(`Allgreen error (${e instanceof Error ? e.name : typeof e}): ${message}`)
  return { ...d, message }
}
