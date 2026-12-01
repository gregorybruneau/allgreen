import { SecretNameSchema, type SecretName, type Step } from './schema.js'

/** Returns the secret name when `value` is exactly `{{NAME}}`, otherwise undefined (any other text is literal). */
export function secretRefName(value: string): SecretName | undefined {
  const m = /^\{\{(.*)\}\}$/.exec(value)
  const parsed = SecretNameSchema.safeParse(m?.[1])
  return parsed.success ? parsed.data : undefined
}

/** A typed name as a secret name (`api token` → `API_TOKEN`), or undefined when it still is not a valid one. */
export function toSecretName(typed: string): SecretName | undefined {
  const parsed = SecretNameSchema.safeParse(
    typed
      .trim()
      .toUpperCase()
      .replace(/[\s-]+/g, '_'),
  )
  return parsed.success ? parsed.data : undefined
}

/** The user-typed value of a step (fill value, select option, expected value), if it has one. */
export function stepValue(step: Step): string | undefined {
  return step.action === 'fill' ||
    step.action === 'expectValue' ||
    step.action === 'expectAttribute'
    ? step.value
    : step.action === 'select'
      ? step.option
      : undefined
}
