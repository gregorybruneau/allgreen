import { nextTick } from 'vue'
import { ApiError, NetworkError } from './api.js'
import { appState } from './app-mode.js'

/** The translation functions errors need (vue-i18n's `useI18n()` or `i18n.global`). */
export type Translate = {
  t: (key: string, named?: Record<string, unknown>) => string
  te: (key: string) => boolean
}

const CODES: Record<string, string> = {
  forbidden: 'errors.forbidden',
  notFound: 'errors.notFound',
  exists: 'errors.exists',
  tooLarge: 'errors.tooLarge',
  badRequest: 'errors.request',
  unsupportedMediaType: 'errors.request',
  runInProgress: 'errors.runInProgress',
  conflict: 'conflict.text',
  invalid: 'errors.invalid',
  secretsUnreadable: 'errors.secretsUnreadable',
  keychainUnavailable: 'errors.keychainUnavailable',
  keychainEntryUnreadable: 'errors.keychainEntryUnreadable',
  recordingInProgress: 'errors.recordingInProgress',
  noRecording: 'errors.noRecording',
  recorderFailedToStart: 'errors.recorderFailedToStart',
  offSitePath: 'errors.offSitePath',
  referenceNewer: 'errors.referenceNewer',
  cannotName: 'errors.cannotName',
  exportNotEmpty: 'errors.exportNotEmpty',
  noProjectOpen: 'projects.gone',
  projectChanged: 'projects.gone',
}

/** A failed call in plain, translated words with the next step; the raw text only for an unexpected error. */
export function errorText(e: unknown, { t, te }: Translate): string {
  const app = appState.value !== undefined // the desktop app has no terminal to point to
  if (e instanceof NetworkError) return t(app ? 'errors.appNetwork' : 'errors.network')
  if (e instanceof ApiError) {
    if (e.code === 'missingFiles')
      return t('errors.missingFiles', { names: ((e.details.names as string[]) ?? []).join(', ') })
    if (e.code === 'missingSecrets')
      return t('errors.missingSecrets', { names: ((e.details.names as string[]) ?? []).join(', ') })
    if (e.code === 'browsersMissing')
      return t(app ? 'errors.appBrowsersMissing' : 'errors.browsersMissing', {
        browsers: ((e.details.browsers as string[]) ?? []).join(', '),
      })
    if (e.code === 'projectRefused') {
      const key = `projects.refused.${String(e.details.reason)}`
      return te(key) ? t(key, { path: String(e.details.path) }) : e.message
    }
    const key = CODES[e.code]
    if (key) return t(app && e.code === 'forbidden' ? 'errors.appForbidden' : key)
  }
  return t('errors.internal', { message: e instanceof Error ? e.message : String(e) })
}

/**
 * One issue of a project file (or a plan file with `scope` `plan`): the field's own message if it has one, else the
 * setting named in plain words.
 */
export function issueText(
  issue: { path: string; message: string },
  { t, te }: Translate,
  scope: 'project' | 'plan' = 'project',
): string {
  if (!issue.path) return t('project.unreadable')
  const key = `${scope}.invalid.${issue.path
    .split('.')
    .filter((p) => !/^\d+$/.test(p))
    .pop()}`
  if (te(key)) return t(key)
  // a plan path counts steps from 0: never shown as such
  return scope === 'plan'
    ? t('plan.invalid.other')
    : t('errors.field', { field: issue.path.split('.').join(' › ') })
}

/** One issue of a plan file, prefixed with its step number (from 1) when it is inside a step. */
export function planIssueText(issue: { path: string; message: string }, i18n: Translate): string {
  const m = /^steps\.(\d+)\./.exec(issue.path)
  const text = issueText(issue, i18n, 'plan')
  return m ? i18n.t('plan.stepIssue', { n: Number(m[1]) + 1, text }) : text
}

const CONTROL = ':is(input, button, select, textarea, [tabindex])'

/**
 * After a failed save: moves the keyboard to the first wrong control (a group marks its own boxes), else to the
 * failure alert (`data-failure`).
 */
export async function focusFailure(): Promise<void> {
  await nextTick()
  const el =
    document.querySelector<HTMLElement>(`main [aria-invalid="true"]${CONTROL}`) ??
    document.querySelector<HTMLElement>('main [data-failure]')
  el?.focus()
}
