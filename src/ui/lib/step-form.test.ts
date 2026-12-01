import { describe, expect, it } from 'vitest'
import { ARIA_ROLES, PlanSchema, type Step } from '../../core/schema.js'
import en from '../i18n/en.js'
import {
  appendRecorded,
  changeAction,
  changeBy,
  emptyStep,
  issuesByStep,
  isShown,
  moveStep,
  STEP_ACTIONS,
  unnamedSecrets,
} from './step-form.js'

const button: Step = { action: 'click', target: { by: 'role', role: 'button', name: 'Buy' } }

describe('emptyStep', () => {
  it.each(STEP_ACTIONS)('makes a %s step with the right fields', (action) => {
    const step = emptyStep(action)
    expect(step.action).toBe(action)
    // only fields the schema knows (it is strict); text fields may still be empty
    const r = PlanSchema.safeParse({ version: 1, name: 'x', steps: [step] })
    const keys = r.success ? [] : r.error.issues.map((i) => i.code)
    expect(keys).not.toContain('unrecognized_keys')
  })
})

describe('screenshot step', () => {
  it('starts with an empty name and is offered after the actions, before the checks', () => {
    expect(emptyStep('screenshot')).toEqual({ action: 'screenshot', name: '' })
    expect(STEP_ACTIONS.indexOf('screenshot')).toBe(STEP_ACTIONS.indexOf('wait') + 1)
    expect(STEP_ACTIONS.indexOf('expectVisible')).toBe(STEP_ACTIONS.indexOf('screenshot') + 1)
  })
})

describe('changeAction', () => {
  it('keeps the target from click to fill and starts an empty value', () => {
    expect(changeAction(button, 'fill')).toEqual({
      action: 'fill',
      target: button.target,
      value: '',
    })
  })

  it('keeps the typed value between fill and select', () => {
    const fill: Step = { ...emptyStep('fill'), value: 'Blue' } as Step
    expect(changeAction(fill, 'select')).toMatchObject({ action: 'select', option: 'Blue' })
  })

  it('keeps the address between go to and check the address', () => {
    expect(changeAction({ action: 'goto', path: '/shop' }, 'expectUrl')).toEqual({
      action: 'expectUrl',
      path: '/shop',
    })
  })

  it('drops fields the new action does not have', () => {
    expect(changeAction(button, 'wait')).toEqual({ action: 'wait', ms: 1000 })
  })
})

describe('changeBy', () => {
  it('drops "exact" for a test id or code, which have none', () => {
    expect(changeBy({ by: 'text', text: 'x', exact: true }, 'css')).toEqual({
      by: 'css',
      text: 'x',
    })
    expect(changeBy({ by: 'text', text: 'x', exact: true }, 'testId')).toEqual({
      by: 'testId',
      text: 'x',
    })
  })

  it('turns a name into the text to look for and keeps which one and the area', () => {
    const within = { by: 'role' as const, role: 'region' as const, name: 'B' }
    expect(changeBy({ by: 'role', role: 'button', name: 'Buy', nth: 2, within }, 'text')).toEqual({
      by: 'text',
      text: 'Buy',
      nth: 2,
      within,
    })
    expect(changeBy({ by: 'label', text: 'Email' }, 'role')).toEqual({
      by: 'role',
      role: 'button',
      name: 'Email',
    })
  })
})

describe('moveStep', () => {
  it('moves one item and leaves the input untouched', () => {
    const steps = ['a', 'b', 'c']
    expect(moveStep(steps, 0, 2)).toEqual(['b', 'c', 'a'])
    expect(moveStep(steps, 2, 1)).toEqual(['a', 'c', 'b'])
    expect(steps).toEqual(['a', 'b', 'c'])
  })
})

describe('issuesByStep', () => {
  it('groups issues by step with the field inside the step', () => {
    const map = issuesByStep([
      { path: 'steps.2.target.name', message: 'm1' },
      { path: 'steps.2.path', message: 'm2' },
      { path: 'steps.0.ms', message: 'm3' },
      { path: 'name', message: 'not a step' },
    ])
    expect(map.get(2)).toEqual([
      { field: 'target.name', message: 'm1' },
      { field: 'path', message: 'm2' },
    ])
    expect(map.get(0)).toEqual([{ field: 'ms', message: 'm3' }])
    expect(map.size).toBe(2)
  })
})

describe('unnamedSecrets', () => {
  it('flags a value switched to a secret without a secret name', () => {
    const fill = emptyStep('fill')
    const named = { ...emptyStep('select'), option: '{{PASSWORD}}' } as Step
    expect(
      unnamedSecrets([
        { step: fill, secret: true },
        { step: named, secret: true },
        { step: fill, secret: false },
        { step: button, secret: true }, // no value field any more
      ]),
    ).toEqual([{ path: 'steps.0.secret', message: 'No secret chosen' }])
  })
})

describe('isShown', () => {
  it.each([
    ['path', true],
    ['secret', true],
    ['target', true],
    ['target.within.within.text', true],
    ['target.nth', true],
    ['target.exact', false],
    ['name', true],
    ['', false],
    ['extra', false],
  ])('%s -> %s', (field, shown) => {
    expect(isShown(field)).toBe(shown)
  })
})

describe('role labels', () => {
  it('every kind of element has a plain label', () => {
    expect(Object.keys(en.roles).sort()).toEqual([...ARIA_ROLES].sort())
  })
})

describe('appendRecorded', () => {
  const home: Step = { action: 'goto', path: '/' }
  it('drops the recorded start when the plan already ends there', () => {
    expect(appendRecorded([home], [{ action: 'goto', path: '/' }, button])).toEqual([home, button])
  })
  it('appends everything otherwise', () => {
    const shop: Step = { action: 'goto', path: '/shop.html' }
    expect(appendRecorded([home], [shop, button])).toEqual([home, shop, button])
    expect(appendRecorded([button], [home])).toEqual([button, home])
  })
})

describe('phase 1 gestures', () => {
  it('start with an element, and drag with a place to drop it', () => {
    expect(emptyStep('hover')).toEqual({ action: 'hover', target: { by: 'role', role: 'button' } })
    expect(emptyStep('scrollTo')).toEqual({ action: 'scrollTo', target: { by: 'text', text: '' } })
    expect(emptyStep('drag')).toEqual({
      action: 'drag',
      target: { by: 'text', text: '' },
      to: { by: 'text', text: '' },
    })
  })
  it('keep the element from one gesture to another', () => {
    const target = { by: 'role', role: 'link', name: 'Menu' } as const
    for (const a of ['hover', 'scrollTo', 'drag', 'click'] as const)
      expect(changeAction({ action: 'hover', target }, a)).toMatchObject({ action: a, target })
  })
})

describe('changeBy keeps which one', () => {
  it('keeps the last one and the text it contains', () => {
    expect(
      changeBy({ by: 'role', role: 'row', name: 'X', last: true, hasText: 'Order' }, 'text'),
    ).toEqual({ by: 'text', text: 'X', last: true, hasText: 'Order' })
  })
})
