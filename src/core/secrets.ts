import { inspect } from 'node:util'
import type { Plan, Project, SecretName, Step } from './schema.js'
import { secretRefName, stepValue } from './refs.js'

export { secretRefName, stepValue }

/** A control character (newline and tab included): a secret value is one line of plain text. */
export const CONTROL_CHAR = /\p{Cc}/u

/** The secrets file cannot be used; the message names the file, never a value. */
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

/**
 * The step and target fields whose values are a fixed word of `schema.ts` (z.enum or z.literal strings), never a
 * user's text: masking a short secret inside one would break the step. Add here any new string enum field.
 */
const FIXED_WORDS = new Set(['action', 'by', 'role', 'button', 'direction', 'state', 'tolerance'])

/** A copy of the step with every secret value masked in its texts (string values only, so the step keeps its shape). */
export function redactStep(step: Step, secrets: Record<string, string>): Step {
  return JSON.parse(
    JSON.stringify(step, (k, v) =>
      typeof v === 'string' && !FIXED_WORDS.has(k) ? redactSecrets(v, secrets) : v,
    ),
  ) as Step
}
