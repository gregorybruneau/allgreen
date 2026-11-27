import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { inspect } from 'node:util'
import type { Plan, Project, SecretName } from './schema.js'
import { secretRefName, stepValue } from './refs.js'

export { secretRefName, stepValue }

const SECRETS_FILE = 'allgreen/secrets.local.json'

/** A control character (newline and tab included): a secret value is one line of plain text. */
export const CONTROL_CHAR = /\p{Cc}/u

/** `secrets.local.json` cannot be used; the message names the file, never a value. */
export class SecretsFileError extends Error {
  constructor(
    public readonly file: string,
    reason: string,
  ) {
    super(`${file} ${reason}`)
    this.name = 'SecretsFileError'
  }
}

/** Sorted unique secret names referenced by the project's basic auth and the plans' step values. */
export function secretRefs(project: Project, plans: Plan[]): SecretName[] {
  const names = new Set<SecretName>()
  if (project.basicAuth) names.add(project.basicAuth.passwordSecret)
  for (const plan of plans)
    for (const step of plan.steps) {
      const v = stepValue(step)
      const name = v === undefined ? undefined : secretRefName(v)
      if (name) names.add(name)
    }
  return [...names].sort()
}

/**
 * Reads `<dir>/allgreen/secrets.local.json`; a missing file gives `{}`, a malformed one (or a value with a control
 * character, which Node would echo when refusing it) throws a {@link SecretsFileError}.
 */
export async function loadSecrets(dir: string): Promise<Record<string, string>> {
  const file = join(dir, SECRETS_FILE)
  let text: string
  try {
    text = await readFile(file, 'utf8')
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return {}
    throw e
  }
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new SecretsFileError(file, 'is not valid JSON')
  }
  if (
    typeof data !== 'object' ||
    data === null ||
    Array.isArray(data) ||
    !Object.values(data).every((v) => typeof v === 'string')
  )
    throw new SecretsFileError(file, 'must be a JSON object whose values are all strings')
  if (Object.values(data).some((v: string) => CONTROL_CHAR.test(v)))
    throw new SecretsFileError(file, 'has a value with a line break or another control character')
  return data as Record<string, string>
}

/** The referenced secrets that have no value. */
export function missingSecrets(refs: SecretName[], values: Record<string, string>): SecretName[] {
  return refs.filter((r) => !Object.hasOwn(values, r))
}

/** Environment variables (`ALLGREEN_<NAME>`) the generated tests read secrets from. */
export function secretEnv(values: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(values).map(([k, v]) => [`ALLGREEN_${k}`, v]))
}

/**
 * Replaces every non-empty secret value in `text` (raw, JSON-escaped as Playwright's call log prints it, escaped as
 * Node's own errors quote it, or URL-encoded) with `••••`.
 */
export function redactSecrets(text: string, values: Record<string, string>): string {
  return Object.values(values)
    .filter(Boolean)
    .flatMap((v) => [
      v,
      JSON.stringify(v).slice(1, -1),
      inspect(v).slice(1, -1),
      encodeURIComponent(v),
    ])
    .sort((a, b) => b.length - a.length) // longest first: a secret containing another is masked whole
    .reduce((t, v) => t.split(v).join('••••'), text)
}
