import type { ZodError } from 'zod'
import type { Step, Target } from '../../core/schema.js'
import { stepValue } from '../../core/refs.js'

/** Every step action, in the order the editor offers them (actions first, then checks). */
export const STEP_ACTIONS = [
  'goto',
  'click',
  'fill',
  'select',
  'check',
  'press',
  'wait',
  'expectVisible',
  'expectHidden',
  'expectUrl',
  'expectTitle',
  'expectValue',
] as const satisfies readonly Step['action'][]

const POINTED = ['click', 'expectVisible', 'expectHidden'] // aimed at a button or link, not a field

/** A new step of `action` with starting values (empty texts are caught by the plan check). */
export function emptyStep(action: Step['action']): Step {
  const target: Target = POINTED.includes(action)
    ? { by: 'role', role: 'button' }
    : { by: 'label', text: '' }
  switch (action) {
    case 'goto':
    case 'expectUrl':
      return { action, path: '/' }
    case 'click':
    case 'expectVisible':
    case 'expectHidden':
      return { action, target }
    case 'fill':
    case 'expectValue':
      return { action, target, value: '' }
    case 'select':
      return { action, target, option: '' }
    case 'check':
      return { action, target, checked: true }
    case 'press':
      return { action, key: 'Enter' }
    case 'wait':
      return { action, ms: 1000 }
    case 'expectTitle':
      return { action, text: '' }
  }
}

/** `step` as a step of `action`: keeps its target, typed value and address when the new action has them. */
export function changeAction(step: Step, action: Step['action']): Step {
  const next = emptyStep(action)
  if ('target' in step && step.target && ('target' in next || action === 'press'))
    Object.assign(next, { target: step.target })
  const value = stepValue(step)
  if (value !== undefined && 'value' in next) next.value = value
  if (value !== undefined && 'option' in next) next.option = value
  if ('path' in step && 'path' in next) next.path = step.path
  return next
}

/** `target` recognized another way (`by`): the name becomes the text and back; which one and the area stay. */
export function changeBy(target: Target, by: Target['by']): Target {
  const { nth, exact, within } = target
  const text = target.by === 'role' ? (target.name ?? '') : target.text
  const kept = {
    ...(exact !== undefined && { exact }),
    ...(nth !== undefined && { nth }),
    ...(within && { within }),
  }
  return by === 'role'
    ? { by, role: 'button', ...(text && { name: text }), ...kept }
    : { by, text, ...kept }
}

/** A copy of `items` with the one at `from` moved to `to`. */
export function moveStep<T>(items: T[], from: number, to: number): T[] {
  const copy = [...items]
  copy.splice(to, 0, ...copy.splice(from, 1))
  return copy
}

/** Issues of `steps.N.…` grouped by step N, with the field path inside the step (`target.name`). */
export function issuesByStep(
  issues: { path: string; message: string }[],
): Map<number, { field: string; message: string }[]> {
  const map = new Map<number, { field: string; message: string }[]>()
  for (const { path, message } of issues) {
    const m = /^steps\.(\d+)(?:\.(.*))?$/.exec(path)
    if (!m) continue
    const n = Number(m[1])
    map.set(n, [...(map.get(n) ?? []), { field: m[2] ?? '', message }])
  }
  return map
}

type Issue = ZodError['issues'][number]

/** Leaf of a failed target: the branch with the fewest issues, at any depth (not the generic "Invalid input"). */
function leaf(issue: Issue, prefix: PropertyKey[]): { path: string; message: string } {
  const path = [...prefix, ...issue.path]
  if (issue.code === 'invalid_union') {
    const best = [...issue.errors].sort((a, b) => a.length - b.length)[0]?.[0]
    if (best) return leaf(best, path)
  }
  return { path: path.map(String).join('.'), message: issue.message }
}

/** A failed plan check as `{ path, message }` issues, with dotted paths as the server reports them. */
export function planIssues(error: ZodError): { path: string; message: string }[] {
  return error.issues.map((i) => leaf(i, []))
}
