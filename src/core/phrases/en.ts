import { stepValue } from '../refs.js'
import type { ELEMENT_STATES, Step, Target } from '../schema.js'
import { shown } from './common.js'

const q = (s: string) => `"${s}"`

const ordinal = (n: number): string =>
  `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`

/** Readable noun phrase for a target, e.g. `the 2nd "Add to cart" button in the "Product B" region`. */
export function targetPhrase(target: Target): string {
  let article = ''
  let body: string
  if (target.by === 'role') {
    article = 'the '
    body = [target.name === undefined ? '' : q(target.name), target.role].filter(Boolean).join(' ')
  } else if (
    target.by === 'alt' ||
    target.by === 'title' ||
    target.by === 'testId' ||
    target.by === 'css'
  ) {
    const noun = {
      alt: 'image',
      title: 'element with the tooltip',
      testId: 'element with the test id',
      css: 'element matching',
    }[target.by]
    article = 'the '
    body = `${noun} ${q(target.text)}`
  } else if (target.by === 'placeholder') {
    article = 'the '
    body = `field with placeholder ${q(target.text)}`
  } else {
    body = q(target.text)
  }
  if (target.nth !== undefined) article = `the ${ordinal(target.nth)} `
  if (target.last) article = 'the last '
  const contains = target.hasText === undefined ? '' : ` that contains ${q(target.hasText)}`
  const base = article + body + contains
  const inArea = target.within ? `${base} in ${targetPhrase(target.within)}` : base
  const f = target.frame
  if (!f) return inArea
  return `${inArea} in ${'title' in f ? `the embedded frame ${q(f.title)}` : `the ${ordinal(f.nth)} embedded frame`}`
}

const STATES: Record<(typeof ELEMENT_STATES)[number], [string, string]> = {
  expectAttached: ['is in the page, even hidden', 'is not in the page'],
  expectEnabled: ['is enabled', 'is not enabled'],
  expectDisabled: ['is disabled', 'is not disabled'],
  expectChecked: ['is checked', 'is not checked'],
  expectEditable: ['is editable', 'is not editable'],
  expectEmpty: ['is empty', 'is not empty'],
  expectFocused: ['has the focus', 'does not have the focus'],
  expectInViewport: ['is on screen without scrolling', 'is not on screen without scrolling'],
}

/** Readable phrase for a step; secret values show as `••••` (neither value nor name). */
export function stepPhrase(step: Step): string {
  const t = 'target' in step && step.target ? targetPhrase(step.target) : ''
  const raw = stepValue(step)
  const v = raw === undefined ? '' : shown(raw, q)
  switch (step.action) {
    case 'goto':
      return `Go to ${step.path}`
    case 'click': {
      const how = step.opensTab
        ? ', which opens a new tab'
        : step.download
          ? ' and download a file' +
            (step.download.name === undefined
              ? ''
              : ` whose name contains ${q(step.download.name)}`)
          : ''
      const base = step.double
        ? `Double-click ${t}`
        : step.button === 'right'
          ? `Right-click ${t}`
          : `Click ${t}`
      return base + how
    }
    case 'firstTab':
      return 'Go back to the first tab'
    case 'dialog':
      return `At the next dialog, ${step.accept ? 'accept' : 'dismiss'}${step.answer === undefined ? '' : `, answering ${q(step.answer)}`}`
    case 'expectDialog':
      return `Verify that the last dialog’s message contains ${q(step.text)}`
    case 'hover':
      return `Hover over ${t}`
    case 'scrollTo':
      return `Scroll to ${t}`
    case 'upload':
      return `Upload ${step.files.map(q).join(', ')} in ${t}`
    case 'drag':
      return `Drag ${t} onto ${targetPhrase(step.to)}`
    case 'fill':
      if (step.value === '') return `Clear ${t}`
      return step.sequentially ? `Type ${v} into ${t} key by key` : `Fill ${t} with ${v}`
    case 'select': {
      const vs = step.options ? step.options.map((o) => shown(o, q)).join(', ') : v
      return `Select ${vs} in ${t}`
    }
    case 'check':
      return `${step.checked ? 'Check' : 'Uncheck'} ${t}`
    case 'press':
      return `Press ${q(step.key)}${t ? ` in ${t}` : ''}`
    case 'wait':
      return `Wait ${step.ms} ms`
    case 'goBack':
      return 'Go back'
    case 'goForward':
      return 'Go forward'
    case 'reload':
      return 'Reload the page'
    case 'focus':
      return `Focus ${t}`
    case 'tap':
      return `Tap ${t}`
    case 'scroll': {
      const n = step.screens
      return `Scroll the page ${step.direction} ${n} ${n > 1 ? 'screens' : 'screen'}`
    }
    case 'waitFor':
      return `Wait until ${t} ${step.state === 'hidden' ? 'disappears' : 'appears'} (up to ${step.seconds} s)`
    case 'expectVisible':
      return `Verify that ${t} is visible`
    case 'expectHidden':
      return `Verify that ${t} is not visible`
    case 'expectUrl':
      return step.exact
        ? `Verify that the address is exactly ${step.path}`
        : `Verify that the address contains ${step.path}`
    case 'expectTitle':
      return step.exact
        ? `Verify that the title is exactly ${q(step.text)}`
        : `Verify that the title contains ${q(step.text)}`
    case 'expectValue':
      return step.values
        ? `Verify that ${t} has the values ${step.values.map((o) => shown(o, q)).join(', ')}`
        : `Verify that ${t} has the value ${v}`
    case 'expectText': {
      const text = shown(step.text, q)
      const what = step.exact
        ? [`has exactly the text ${text}`, `does not have exactly the text ${text}`]
        : [`contains the text ${text}`, `does not contain the text ${text}`]
      return `Verify that ${t} ${what[step.not ? 1 : 0]}`
    }
    case 'expectCount': {
      const n = step.count
      return step.not
        ? `Verify that the number of elements matching ${t} is not ${n}`
        : `Verify that ${n} ${n === 1 ? 'element matches' : 'elements match'} ${t}`
    }
    case 'expectAttribute':
      return `Verify that ${t} ${step.not ? 'does not have' : 'has'} the attribute ${q(step.name)} set to ${shown(step.value, q)}`
    case 'expectAttached':
    case 'expectEnabled':
    case 'expectDisabled':
    case 'expectChecked':
    case 'expectEditable':
    case 'expectEmpty':
    case 'expectFocused':
    case 'expectInViewport':
      return `Verify that ${t} ${STATES[step.action][step.not ? 1 : 0]}`
    case 'screenshot': {
      const of = step.target ? ` of ${t}` : step.full ? ' of the whole page' : ''
      return `Take a screenshot${of} ${q(step.name)}`
    }
    case 'expectPageLook':
    case 'expectLook': {
      const what = step.action === 'expectLook' ? t : step.full ? 'the whole page' : 'the page'
      const n = step.mask?.length ?? 0
      const ignoring = n ? ` (ignoring ${n} ${n > 1 ? 'areas' : 'area'})` : ''
      return `Verify that ${what} looks the same as ${q(step.name)}${ignoring}`
    }
  }
}
