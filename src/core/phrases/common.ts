import { secretRefName } from '../refs.js'

/** What a secret shows as: neither its value nor its name. */
export const MASK = '••••'

/** `value` quoted with `q`, or the mask when it refers to a secret. */
export const shown = (value: string, q: (s: string) => string): string =>
  secretRefName(value) ? MASK : q(value)

/** One language's phrases for a plan's steps and elements. */
export type PhraseBook = {
  targetPhrase(target: import('../schema.js').Target): string
  stepPhrase(step: import('../schema.js').Step): string
}
