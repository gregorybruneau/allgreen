import type { InjectionKey, Ref } from 'vue'
import type { Step, Target } from '../../core/schema.js'
import { stepValue } from '../../core/refs.js'

/** Every step action, in the order the editor offers them (actions first, then checks). */
export const STEP_ACTIONS = [
  'goto',
  'goBack',
  'goForward',
  'reload',
  'firstTab',
  'click',
  'tap',
  'hover',
  'focus',
  'fill',
  'select',
  'check',
  'press',
  'upload',
  'drag',
  'scrollTo',
  'scroll',
  'dialog',
  'waitFor',
  'wait',
  'screenshot',
  'expectVisible',
  'expectHidden',
  'expectAttached',
  'expectText',
  'expectCount',
  'expectEnabled',
  'expectDisabled',
  'expectChecked',
  'expectEditable',
  'expectEmpty',
  'expectFocused',
  'expectInViewport',
  'expectAttribute',
  'expectLook',
  'expectUrl',
  'expectTitle',
  'expectDialog',
  'expectPageLook',
  'expectValue',
] as const satisfies readonly Step['action'][]

/** The checks, as the editor groups them: what is checked of an element, of the page, of a field. */
export const CHECK_FAMILIES = {
  element: [
    'expectVisible',
    'expectHidden',
    'expectAttached',
    'expectText',
    'expectCount',
    'expectEnabled',
    'expectDisabled',
    'expectChecked',
    'expectEditable',
    'expectEmpty',
    'expectFocused',
    'expectInViewport',
    'expectAttribute',
    'expectLook',
  ],
  page: ['expectUrl', 'expectTitle', 'expectDialog', 'expectPageLook'],
  field: ['expectValue'],
} as const satisfies Record<string, readonly Step['action'][]>
export type CheckFamily = keyof typeof CHECK_FAMILIES

/** The family of a check, or undefined for an action. */
export const familyOf = (action: Step['action']): CheckFamily | undefined =>
  (Object.keys(CHECK_FAMILIES) as CheckFamily[]).find((f) =>
    (CHECK_FAMILIES[f] as readonly string[]).includes(action),
  )

/** The checks with an opposite ("is not…"): not visible / hidden, each the opposite of the other. */
export const NEGATABLE: readonly Step['action'][] = CHECK_FAMILIES.element.filter(
  (a) => a !== 'expectVisible' && a !== 'expectHidden' && a !== 'expectLook',
)

const POINTED = ['click', 'tap', 'hover', 'expectVisible', 'expectHidden'] // aimed at a button or link, not a field

/** A new step of `action` with starting values; texts start empty (the plan check flags those that must not be). */
export function emptyStep(action: Step['action']): Step {
  const target: Target = POINTED.includes(action)
    ? { by: 'role', role: 'button' }
    : { by: 'label', text: '' }
  switch (action) {
    case 'goto':
    case 'expectUrl':
      return { action, path: '/' }
    case 'goBack':
    case 'goForward':
    case 'reload':
    case 'firstTab':
      return { action }
    case 'dialog':
      return { action, accept: true }
    case 'expectDialog':
      return { action, text: '' }
    case 'focus':
      return { action, target }
    case 'scroll':
      return { action, direction: 'down', screens: 1 }
    case 'waitFor':
      return { action, target: { by: 'text', text: '' }, state: 'visible', seconds: 10 }
    case 'click':
    case 'tap':
    case 'hover':
    case 'expectVisible':
    case 'expectHidden':
      return { action, target }
    case 'expectPageLook':
      return { action, name: '' }
    case 'expectLook':
      return { action, target: { by: 'role', role: 'region' }, name: '' }
    case 'upload':
      return { action, target: { by: 'label', text: '' }, files: [] }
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
    case 'expectText':
      return { action, target: { by: 'text', text: '' }, text: '' }
    case 'expectCount':
      return { action, target: { by: 'text', text: '' }, count: 1 }
    case 'expectAttribute':
      return { action, target: { by: 'role', role: 'link' }, name: 'href', value: '' }
    case 'expectAttached':
    case 'expectEnabled':
    case 'expectDisabled':
    case 'expectChecked':
    case 'expectEditable':
    case 'expectEmpty':
    case 'expectFocused':
    case 'expectInViewport':
      return { action, target: { by: 'label', text: '' } }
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
  // the opposite stays the opposite from one check of an element to another
  if ('not' in step && step.not && NEGATABLE.includes(action)) Object.assign(next, { not: true })
  return next
}

/** `target` recognized another way (`by`): the name becomes the text and back; which one and the area stay. */
export function changeBy(target: Target, by: Target['by']): Target {
  const { nth, within, last, hasText } = target
  const exact = by === 'testId' || by === 'css' ? undefined : target.exact // neither has it
  const text = target.by === 'role' ? (target.name ?? '') : target.text
  const kept = {
    ...(exact !== undefined && { exact }),
    ...(nth !== undefined && { nth }),
    ...(last && { last }),
    ...(hasText !== undefined && { hasText }),
    ...(within && { within }),
    ...(target.frame && { frame: target.frame }),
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
  return /^(path|key|ms|screens|seconds|answer|download\.name|text|name|value|option|secret|target(\.within)*(\.(role|name|text|nth))?)$/.test(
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
