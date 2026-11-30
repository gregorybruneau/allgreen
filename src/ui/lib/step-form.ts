import type { InjectionKey, Ref } from 'vue'
import type { Step, Target } from '../../core/schema.js'
import { stepValue } from '../../core/refs.js'

/** Every step action, in the order the editor offers them (actions first, then checks). */
export const STEP_ACTIONS = [
  'goto',
  'click',
  'hover',
  'fill',
  'select',
  'check',
  'press',
  'drag',
  'scrollTo',
  'wait',
  'screenshot',
  'expectVisible',
  'expectHidden',
  'expectUrl',
  'expectTitle',
  'expectValue',
] as const satisfies readonly Step['action'][]

const POINTED = ['click', 'hover', 'expectVisible', 'expectHidden'] // aimed at a button or link, not a field

/** A new step of `action` with starting values; texts start empty (the plan check flags those that must not be). */
export function emptyStep(action: Step['action']): Step {
  const target: Target = POINTED.includes(action)
    ? { by: 'role', role: 'button' }
    : { by: 'label', text: '' }
  switch (action) {
    case 'goto':
    case 'expectUrl':
      return { action, path: '/' }
    case 'click':
    case 'hover':
    case 'expectVisible':
    case 'expectHidden':
      return { action, target }
    case 'scrollTo':
      return { action, target: { by: 'text', text: '' } }
    case 'drag':
      return { action, target: { by: 'text', text: '' }, to: { by: 'text', text: '' } }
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
    case 'screenshot':
      return { action, name: '' }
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
  const { nth, exact, within, last, hasText } = target
  const text = target.by === 'role' ? (target.name ?? '') : target.text
  const kept = {
    ...(exact !== undefined && { exact }),
    ...(nth !== undefined && { nth }),
    ...(last && { last }),
    ...(hasText !== undefined && { hasText }),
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

/** Values switched to a secret but with no secret chosen yet (the plan would silently hold an empty value). */
export function unnamedSecrets(
  rows: { step: Step; secret: boolean }[],
): { path: string; message: string }[] {
  return rows.flatMap(({ step, secret }, i) =>
    secret && stepValue(step) === ''
      ? [{ path: `steps.${i}.secret`, message: 'No secret chosen' }]
      : [],
  )
}

/** Whether a step's form shows the field at this path (`target.within.name`); other issues go to the summary. */
export function isShown(field: string): boolean {
  return /^(path|key|ms|text|name|value|option|secret|target(\.within)*(\.(role|name|text|nth))?)$/.test(
    field,
  )
}

/** Secret names for the secret pickers of the editor, and why they could not be loaded (translated), if so. */
/**
 * The project's secret names for the pickers; `withValue` are those that already have a value, undefined while that is
 * not known (then no value is ever asked for: it could overwrite one).
 */
export const SECRETS: InjectionKey<{
  names: Ref<string[]>
  withValue: Ref<string[] | undefined>
  failure: Ref<string>
}> = Symbol('secrets')

/** `steps` then `recorded`, without the recorded start page when the plan already ends on that same page. */
export function appendRecorded(steps: Step[], recorded: Step[]): Step[] {
  const last = steps.at(-1)
  const first = recorded[0]
  const same = last?.action === 'goto' && first?.action === 'goto' && last.path === first.path
  return [...steps, ...(same ? recorded.slice(1) : recorded)]
}
