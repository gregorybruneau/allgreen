import { ARIA_ROLES, MAX_WITHIN_DEPTH, type Target } from './schema.js'

const Q = '("(?:[^"\\\\]|\\\\.)*")' // a quoted string, \" and \\ escaped
const PARTS: [RegExp, (m: RegExpExecArray, t: Target | undefined) => Target | undefined][] = [
  [
    new RegExp(`internal:role=([a-z]+)(?:\\[name=${Q}([is])\\])?`, 'y'),
    (m, t) => {
      const role = ARIA_ROLES.find((r) => r === m[1])
      if (!role) return undefined
      return {
        by: 'role',
        role,
        ...(m[2] !== undefined && { name: JSON.parse(m[2]) as string }),
        ...(m[3] === 's' && { exact: true }),
        ...(t && { within: t }),
      }
    },
  ],
  [
    new RegExp(`internal:(label|text)=${Q}([is])`, 'y'),
    (m, t) => ({
      by: m[1] as 'label' | 'text',
      text: JSON.parse(m[2]!) as string,
      ...(m[3] === 's' && { exact: true }),
      ...(t && { within: t }),
    }),
  ],
  [
    new RegExp(`internal:attr=\\[(placeholder|alt|title)=${Q}([is])\\]`, 'y'),
    (m, t) => ({
      by: m[1] as 'placeholder' | 'alt' | 'title',
      text: JSON.parse(m[2]!) as string,
      ...(m[3] === 's' && { exact: true }),
      ...(t && { within: t }),
    }),
  ],
  [
    // the default test id attribute only: a project's own would name another
    new RegExp(`internal:testid=\\[data-testid=${Q}[is]\\]`, 'y'),
    (m, t) => ({ by: 'testId', text: JSON.parse(m[1]!) as string, ...(t && { within: t }) }),
  ],
  [
    new RegExp(`internal:has-text=${Q}[is]`, 'y'),
    // after a position or another text, a plan's filter would mean something else
    (m, t) =>
      t && t.nth === undefined && !t.last && t.hasText === undefined
        ? { ...t, hasText: JSON.parse(m[1]!) as string }
        : undefined,
  ],
  [
    /nth=(-?\d+)/y,
    (m, t) => {
      const n = Number(m[1])
      if (!t || n < -1 || t.nth !== undefined || t.last) return undefined
      return n === -1 ? { ...t, last: true } : { ...t, nth: n + 1 }
    },
  ],
]

const depth = (t: Target): number => (t.within ? 1 + depth(t.within) : 0)

/**
 * The element Playwright's `pickLocator` chose, as a plan target, from its selector (`internal:role=button[name="Buy"i]
 * >> nth=0`…); undefined when part of it has no equivalent in a plan (a test id, CSS, a state like `checked`).
 */
export function pickedTarget(selector: string): Target | undefined {
  let target: Target | undefined
  let at = 0
  while (at < selector.length) {
    let matched = false
    for (const [re, apply] of PARTS) {
      re.lastIndex = at
      const m = re.exec(selector)
      if (!m) continue
      try {
        target = apply(m, target)
      } catch {
        return undefined // a quoted value JSON does not read (a raw line break)
      }
      if (!target) return undefined
      at = re.lastIndex
      matched = true
      break
    }
    if (!matched) return undefined
    if (at === selector.length) break
    if (!selector.startsWith(' >> ', at)) return undefined
    at += 4
  }
  return target && depth(target) <= MAX_WITHIN_DEPTH ? target : undefined
}
