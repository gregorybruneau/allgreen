import { ARIA_ROLES, MAX_WITHIN_DEPTH, StepSchema, type Step, type Target } from './schema.js'

/** One link of the locator chain Playwright's recorder reports, parent first (`next` is the child). */
export type RecordedLocator = {
  kind: string
  body: unknown
  options?: Record<string, unknown>
  next?: RecordedLocator
}

/** An action as Playwright's recorder reports it (only the fields we read). */
export type RecordedAction = {
  name: string
  url?: string
  text?: string
  key?: string
  modifiers?: number
  clickCount?: number
  button?: string
  options?: string[]
  /** File names (not paths) of a file input. */
  files?: string[]
  pageGuid: string
  signals: unknown[]
  locator?: RecordedLocator
}

/** Why an action could not become a step. */
export type SkipReason =
  'otherButton' | 'uploadFile' | 'unnamedElement' | 'otherTab' | 'otherSite' | 'unsupported'

/** A step, a skipped action (with the element's visible name when known), or `null` for an action ignored on purpose. */
export type Converted = { step: Step } | { skip: SkipReason; action: string; hint?: string } | null

// Key order Playwright uses for modifier prefixes; bit values are the recorder's.
const MODIFIERS: [number, string][] = [
  [2, 'Control'],
  [1, 'Alt'],
  [8, 'Shift'],
  [4, 'Meta'],
]

const chain = (l: RecordedLocator | undefined): RecordedLocator[] =>
  l ? [l, ...chain(l.next)] : []

/** The visible name or text of the last link that has one. */
function hintOf(locator: RecordedLocator | undefined): string | undefined {
  for (const l of chain(locator).reverse()) {
    const v =
      l.kind === 'role'
        ? l.options?.name
        : ['label', 'text', 'placeholder', 'alt', 'title'].includes(l.kind)
          ? l.body
          : undefined
    if (typeof v === 'string' && v) return v
  }
  return undefined
}

/** The element as a target, or `undefined` when part of the chain has no equivalent in a plan. */
function toTarget(locator: RecordedLocator): Target | undefined {
  let target: Target | undefined
  let levels = 0
  for (const { kind, body, options = {} } of chain(locator)) {
    if (kind === 'last') {
      if (!target) return undefined
      target.last = true
      continue
    }
    if (kind === 'nth' || kind === 'first') {
      if (!target || (kind === 'nth' && !(typeof body === 'number' && body >= 0))) return undefined
      target.nth = kind === 'first' ? 1 : (body as number) + 1
      continue
    }
    const exact = options.exact === true ? { exact: true } : {}
    const within = target ? { within: target } : {}
    if (target && ++levels > MAX_WITHIN_DEPTH) return undefined
    if (kind === 'role') {
      const attrs = options.attrs
      const role = ARIA_ROLES.find((r) => r === body)
      if (!role || (Array.isArray(attrs) && attrs.length > 0)) return undefined
      const name = typeof options.name === 'string' ? { name: options.name } : {}
      target = { by: 'role', role, ...name, ...exact, ...within }
    } else if (
      kind === 'label' ||
      kind === 'text' ||
      kind === 'placeholder' ||
      kind === 'alt' ||
      kind === 'title' ||
      kind === 'test-id'
    ) {
      if (typeof body !== 'string' || !body) return undefined
      target =
        kind === 'test-id'
          ? { by: 'testId', text: body, ...within } // a test id is always exact
          : { by: kind, text: body, ...exact, ...within }
    } else return undefined
  }
  return target
}

/**
 * Converts one recorded browser action into a plan step. Never throws: an action with no
 * equivalent comes back as a skip with a reason, and `null` marks actions dropped on purpose.
 */
export function convertAction(
  action: RecordedAction,
  /** `files`: the project's files, those an upload may name. */
  ctx: { baseUrl: string; mainPage: string; files?: string[]; tab?: string },
): Converted {
  if (action.name === 'openPage') return null
  const hint = hintOf(action.locator)
  const skip = (reason: SkipReason): Converted => ({
    skip: reason,
    action: action.name,
    ...(hint ? { hint } : {}),
  })
  // the first tab, or the one the last "opens a new tab" click opened: the plan follows no other
  if (action.pageGuid !== ctx.mainPage && action.pageGuid !== ctx.tab) return skip('otherTab')
  const signalled = (name: string) =>
    action.signals.some((s) => (s as { name?: unknown } | null)?.name === name)

  const build = (): Step | Converted => {
    if (action.name === 'click' && action.clickCount === 0) return null // the duplicate click of an Enter submit
    const target = action.locator ? toTarget(action.locator) : undefined
    const needTarget = action.name !== 'navigate' && action.name !== 'press'
    if (action.locator && !target) return skip('unnamedElement')
    if (needTarget && !target) return skip('unsupported')
    switch (action.name) {
      case 'navigate': {
        const url = action.url ?? ''
        if (url === 'about:blank') return null
        if (!URL.canParse(url) || new URL(url).origin !== new URL(ctx.baseUrl).origin)
          return skip('otherSite')
        const u = new URL(url)
        return { action: 'goto', path: u.pathname + u.search + u.hash }
      }
      case 'click':
        if (action.modifiers || (action.button !== 'left' && action.button !== 'right'))
          return skip('otherButton')
        return {
          action: 'click',
          target: target!,
          ...((action.clickCount ?? 1) >= 2 &&
            action.button === 'left' && { double: true as const }),
          ...(action.button === 'right' && { button: 'right' as const }),
          // Playwright tells after the click, as an update of it
          // a link that opens a tab only to download: the file is what counts
          ...(signalled('download')
            ? { download: {} }
            : signalled('popup') && { opensTab: true as const }),
        }
      case 'setInputFiles': {
        // the recorder gives the files' names only: a file the project already has, or one to choose by hand
        const files = action.files ?? []
        if (!files.length || files.some((f) => !ctx.files?.includes(f))) return skip('uploadFile')
        return { action: 'upload', target: target!, files }
      }
      case 'fill':
        return { action: 'fill', target: target!, value: action.text ?? '' }
      case 'select': {
        const options = action.options ?? []
        if (!options.length) return skip('unsupported')
        return options.length === 1
          ? { action: 'select', target: target!, option: options[0]! }
          : { action: 'select', target: target!, options }
      }
      case 'check':
      case 'uncheck':
        return { action: 'check', target: target!, checked: action.name === 'check' }
      case 'press': {
        const mods = MODIFIERS.filter(([bit]) => (action.modifiers ?? 0) & bit).map(
          ([, n]) => `${n}+`,
        )
        return {
          action: 'press',
          key: mods.join('') + (action.key ?? ''),
          ...(target ? { target } : {}),
        }
      }
      default:
        return skip('unsupported')
    }
  }

  const built = build()
  if (built === null || 'skip' in built) return built
  const parsed = StepSchema.safeParse(built)
  return parsed.success ? { step: parsed.data } : skip('unsupported')
}
