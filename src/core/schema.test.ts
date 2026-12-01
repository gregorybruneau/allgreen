import { describe, expect, it } from 'vitest'
import { PlanSchema, ProjectSchema, TargetSchema, zodIssues } from './schema.js'

const btn = { by: 'role', role: 'button', name: 'Sign in' } as const
const plan = {
  version: 1,
  name: 'Login',
  steps: [
    { action: 'goto', path: '/login' },
    { action: 'fill', target: { by: 'label', text: 'Email' }, value: 'a@b.c' },
    { action: 'fill', target: { by: 'label', text: 'Password' }, value: '{{PASSWORD}}' },
    { action: 'click', target: btn },
    { action: 'expectUrl', path: '/dashboard' },
    { action: 'expectVisible', target: { by: 'text', text: 'Welcome', nth: 1 } },
  ],
}
const project = {
  version: 1,
  name: 'Site',
  baseUrl: 'https://example.com',
  browsers: ['chromium'],
  devices: ['Desktop'],
}

describe('PlanSchema', () => {
  it('accepts a valid plan', () => {
    expect(PlanSchema.safeParse(plan).success).toBe(true)
  })
  it('rejects nth 0, unknown fields, bad path, empty steps', () => {
    const step = (s: unknown) => PlanSchema.safeParse({ ...plan, steps: [s] }).success
    expect(step({ action: 'click', target: { ...btn, nth: 0 } })).toBe(false)
    expect(step({ action: 'click', target: btn, foo: 1 })).toBe(false)
    expect(step({ action: 'goto', path: 'login' })).toBe(false)
    expect(step({ action: 'wait', ms: 30_001 })).toBe(false)
    expect(step({ action: 'click', target: { by: 'role', role: 'nope' } })).toBe(false)
    expect(PlanSchema.safeParse({ ...plan, steps: [] }).success).toBe(false)
  })
  it('rejects an empty page title or choice; a value to type may be empty', () => {
    const step = (s: unknown) => PlanSchema.safeParse({ ...plan, steps: [s] }).success
    expect(step({ action: 'expectTitle', text: '' })).toBe(false)
    expect(step({ action: 'select', target: btn, option: '' })).toBe(false)
    expect(step({ action: 'fill', target: btn, value: '' })).toBe(true)
    expect(step({ action: 'expectValue', target: btn, value: '' })).toBe(true)
  })
  it('accepts a screenshot named 1 to 80 characters', () => {
    const step = (s: unknown) => PlanSchema.safeParse({ ...plan, steps: [s] }).success
    expect(step({ action: 'screenshot', name: 'Cart' })).toBe(true)
    expect(step({ action: 'screenshot', name: 'x'.repeat(80) })).toBe(true)
    expect(step({ action: 'screenshot', name: '' })).toBe(false)
    expect(step({ action: 'screenshot', name: 'x'.repeat(81) })).toBe(false)
  })
  it('reports nested issue paths', () => {
    const r = PlanSchema.safeParse({
      ...plan,
      steps: [{ action: 'click', target: { ...btn, nth: 0 } }],
    })
    expect(r.error?.issues[0]?.path).toEqual(['steps', 0, 'target', 'nth'])
  })
})

describe('TargetSchema within depth', () => {
  const nest = (n: number): unknown =>
    n === 0 ? btn : { by: 'text', text: 'x', within: nest(n - 1) }
  it('allows 3 levels, refuses 4', () => {
    expect(TargetSchema.safeParse(nest(3)).success).toBe(true)
    expect(TargetSchema.safeParse(nest(4)).success).toBe(false)
  })
})

describe('ProjectSchema', () => {
  it('accepts a valid project', () => {
    expect(
      ProjectSchema.safeParse({
        ...project,
        basicAuth: { username: 'u', passwordSecret: 'PASS_1' },
        loginPlan: 'login',
      }).success,
    ).toBe(true)
  })
  it('points credentials in baseUrl to basicAuth', () => {
    const r = ProjectSchema.safeParse({ ...project, baseUrl: 'https://user:pw@example.com' })
    expect(r.error?.issues[0]?.message).toContain('basicAuth')
  })
  it.each([
    ['file url', { baseUrl: 'file:///etc' }],
    ['credentials in the url', { baseUrl: 'https://user:pw@example.com' }],
    ['a username in the url', { baseUrl: 'https://user@example.com' }],
    ['duplicate browsers', { browsers: ['chromium', 'chromium'] }],
    ['empty devices', { devices: [] }],
    ['bad secret', { basicAuth: { username: 'u', passwordSecret: 'pass' } }],
    ['bad slug', { loginPlan: 'Login Plan' }],
    ['unknown field', { foo: 1 }],
  ])('rejects %s', (_n, patch) => {
    expect(ProjectSchema.safeParse({ ...project, ...patch }).success).toBe(false)
  })
})

describe('zodIssues', () => {
  const issues = (target: unknown) => {
    const r = PlanSchema.safeParse({ ...plan, steps: [{ action: 'click', target }] })
    return r.success ? [] : zodIssues(r.error)
  }
  it('points at the empty text of a target, not at the whole target', () => {
    expect(issues({ by: 'text', text: '' })).toEqual([
      { path: 'steps.0.target.text', message: expect.any(String) },
    ])
  })
  it('points inside a nested area at any depth', () => {
    const target = {
      ...btn,
      within: { by: 'role', role: 'region', within: { by: 'label', text: '' } },
    }
    expect(issues(target).map((i) => i.path)).toEqual(['steps.0.target.within.within.text'])
  })
})

describe('phase 1 gestures', () => {
  const t = { by: 'text', text: 'X' } as const
  const ok = (step: unknown) =>
    PlanSchema.safeParse({ version: 1, name: 'P', steps: [step] }).success
  it('accepts the new gestures', () => {
    expect(ok({ action: 'click', target: t, double: true })).toBe(true)
    expect(ok({ action: 'click', target: t, button: 'right' })).toBe(true)
    expect(ok({ action: 'hover', target: t })).toBe(true)
    expect(ok({ action: 'scrollTo', target: t })).toBe(true)
    expect(ok({ action: 'drag', target: t, to: { by: 'text', text: 'Bin' } })).toBe(true)
    expect(ok({ action: 'fill', target: t, value: 'a', sequentially: true })).toBe(true)
    expect(ok({ action: 'select', target: t, options: ['a', 'b'] })).toBe(true)
  })
  it('refuses what makes no sense', () => {
    expect(ok({ action: 'click', target: t, double: true, button: 'right' })).toBe(false)
    expect(ok({ action: 'select', target: t, options: ['a'] })).toBe(false)
    expect(ok({ action: 'select', target: t, option: 'a', options: ['a', 'b'] })).toBe(false)
    expect(ok({ action: 'select', target: t })).toBe(false)
    expect(ok({ action: 'drag', target: t })).toBe(false)
  })
})

describe('the last one, the one that contains', () => {
  it('accepts last and a text to contain, refuses last with a position', () => {
    expect(
      TargetSchema.safeParse({ by: 'role', role: 'row', last: true, hasText: 'Order 42' }).success,
    ).toBe(true)
    expect(TargetSchema.safeParse({ by: 'role', role: 'row', last: true, nth: 2 }).success).toBe(
      false,
    )
    expect(TargetSchema.safeParse({ by: 'role', role: 'row', hasText: '' }).success).toBe(false)
  })
})

describe('phase 1 checks', () => {
  const t = { by: 'text', text: 'X' } as const
  const ok = (step: unknown) =>
    PlanSchema.safeParse({ version: 1, name: 'P', steps: [step] }).success
  it('accepts every element check, with its opposite', () => {
    for (const action of [
      'expectAttached',
      'expectEnabled',
      'expectDisabled',
      'expectChecked',
      'expectEditable',
      'expectEmpty',
      'expectFocused',
      'expectInViewport',
    ])
      expect(ok({ action, target: t, not: true }), action).toBe(true)
    expect(ok({ action: 'expectText', target: t, text: 'Hi', exact: true, not: true })).toBe(true)
    expect(ok({ action: 'expectCount', target: t, count: 0 })).toBe(true)
    expect(ok({ action: 'expectAttribute', target: t, name: 'href', value: '/x' })).toBe(true)
    expect(ok({ action: 'expectUrl', path: '/x', exact: true })).toBe(true)
    expect(ok({ action: 'expectTitle', text: 'T', exact: true })).toBe(true)
    expect(ok({ action: 'expectValue', target: t, values: ['a', 'b'] })).toBe(true)
  })
  it('refuses what makes no sense', () => {
    expect(ok({ action: 'expectVisible', target: t, not: true })).toBe(false)
    expect(ok({ action: 'expectHidden', target: t, not: true })).toBe(false)
    expect(ok({ action: 'expectCount', target: t, count: -1 })).toBe(false)
    expect(ok({ action: 'expectText', target: t, text: '' })).toBe(false)
    expect(ok({ action: 'expectAttribute', target: t, name: '', value: 'x' })).toBe(false)
    expect(ok({ action: 'expectValue', target: t, value: 'a', values: ['b'] })).toBe(false)
    expect(ok({ action: 'expectValue', target: t })).toBe(false)
  })
})

describe('looks', () => {
  const t = { by: 'text', text: 'X' } as const
  const ok = (...steps: unknown[]) => PlanSchema.safeParse({ version: 1, name: 'P', steps }).success
  it('accepts a page look, an element look and screenshots of the whole page or an element', () => {
    expect(
      ok({ action: 'expectPageLook', name: 'Home', full: true, mask: [t], tolerance: 'strict' }),
    ).toBe(true)
    expect(ok({ action: 'expectLook', target: t, name: 'Cart', tolerance: 'loose' })).toBe(true)
    expect(ok({ action: 'screenshot', name: 'All', full: true })).toBe(true)
    expect(ok({ action: 'screenshot', name: 'One', target: t })).toBe(true)
  })
  it('refuses what makes no sense', () => {
    expect(ok({ action: 'screenshot', name: 'x', full: true, target: t })).toBe(false)
    expect(ok({ action: 'expectPageLook', name: '' })).toBe(false)
    expect(ok({ action: 'expectPageLook', name: 'x', tolerance: 'normal' })).toBe(false)
  })
  it('refuses two looks whose file names would be the same', () => {
    expect(
      ok(
        { action: 'expectPageLook', name: 'Mon en-tête' },
        { action: 'expectLook', target: t, name: 'mon en tête' },
      ),
    ).toBe(false)
    expect(
      ok({ action: 'expectPageLook', name: 'A' }, { action: 'expectPageLook', name: 'B' }),
    ).toBe(true)
  })
})

describe('a look’s name', () => {
  it('stays short enough for Playwright to keep it whole in its file names', () => {
    const ok = (name: string) =>
      PlanSchema.safeParse({ version: 1, name: 'P', steps: [{ action: 'expectPageLook', name }] })
        .success
    expect(ok('x'.repeat(56))).toBe(true)
    expect(ok('Page d accueil apres connexion avec le panier plein et promo')).toBe(false)
  })
})

describe('run settings', () => {
  const p = (run: unknown) => ProjectSchema.safeParse({ ...project, run }).success
  it('accepts retries, patience and a stop after failures', () => {
    expect(p({ retries: 0, patience: 30, maxFailures: 3 })).toBe(true)
    expect(p({})).toBe(true)
  })
  it('refuses values out of range', () => {
    expect(p({ retries: 3 })).toBe(false)
    expect(p({ patience: 0 })).toBe(false)
    expect(p({ patience: 61 })).toBe(false)
    expect(p({ maxFailures: 0 })).toBe(false)
  })
})

describe('phase 2a', () => {
  const t = { by: 'text', text: 'X' } as const
  const ok = (step: unknown) =>
    PlanSchema.safeParse({ version: 1, name: 'P', steps: [step] }).success
  it('accepts the new steps and ways to name an element', () => {
    for (const action of ['goBack', 'goForward', 'reload'])
      expect(ok({ action }), action).toBe(true)
    expect(ok({ action: 'focus', target: t })).toBe(true)
    expect(ok({ action: 'tap', target: t })).toBe(true)
    expect(ok({ action: 'scroll', direction: 'down', screens: 2 })).toBe(true)
    expect(ok({ action: 'waitFor', target: t, state: 'hidden', seconds: 30 })).toBe(true)
    for (const by of ['alt', 'title', 'testId', 'css'])
      expect(TargetSchema.safeParse({ by, text: 'x' }).success, by).toBe(true)
  })
  it('refuses values out of range', () => {
    expect(ok({ action: 'scroll', direction: 'left', screens: 1 })).toBe(false)
    expect(ok({ action: 'scroll', direction: 'down', screens: 0 })).toBe(false)
    expect(ok({ action: 'waitFor', target: t, state: 'visible', seconds: 121 })).toBe(false)
  })
})

describe('phase 2b', () => {
  const t = { by: 'text', text: 'X' } as const
  const ok = (step: unknown) =>
    PlanSchema.safeParse({ version: 1, name: 'P', steps: [step] }).success
  it('accepts tabs, downloads, dialogs and frames', () => {
    expect(ok({ action: 'click', target: t, opensTab: true })).toBe(true)
    expect(ok({ action: 'click', target: t, download: {} })).toBe(true)
    expect(ok({ action: 'click', target: t, download: { name: 'report' } })).toBe(true)
    expect(ok({ action: 'firstTab' })).toBe(true)
    expect(ok({ action: 'dialog', accept: true, answer: 'Bob' })).toBe(true)
    expect(ok({ action: 'dialog', accept: false })).toBe(true)
    expect(ok({ action: 'expectDialog', text: 'Sure?' })).toBe(true)
    expect(TargetSchema.safeParse({ ...t, frame: { title: 'Payment' } }).success).toBe(true)
    expect(TargetSchema.safeParse({ ...t, frame: { nth: 2 } }).success).toBe(true)
  })
  it('refuses what makes no sense', () => {
    expect(ok({ action: 'click', target: t, opensTab: true, download: {} })).toBe(false)
    expect(ok({ action: 'expectDialog', text: '' })).toBe(false)
    expect(ok({ action: 'dialog', accept: false, answer: 'x' })).toBe(false)
    expect(TargetSchema.safeParse({ ...t, frame: { nth: 0 } }).success).toBe(false)
    expect(TargetSchema.safeParse({ ...t, frame: {} }).success).toBe(false)
  })
})

describe('phase 2c', () => {
  const base = {
    version: 1,
    name: 'P',
    baseUrl: 'https://x.test',
    browsers: ['chromium'],
    devices: ['Desktop'],
  }
  const t = { by: 'role', role: 'button', name: 'Accept' } as const
  it('takes banners to close and page errors that fail', () => {
    expect(
      ProjectSchema.safeParse({
        ...base,
        banners: [{ shows: { by: 'text', text: 'We use cookies' }, close: t }],
        pageErrors: true,
      }).success,
    ).toBe(true)
    expect(ProjectSchema.safeParse({ ...base, banners: [{ shows: t }] }).success).toBe(false)
    expect(ProjectSchema.safeParse({ ...base, pageErrors: false }).success).toBe(false)
  })
})

describe('simulated conditions', () => {
  const base = {
    version: 1,
    name: 'P',
    baseUrl: 'https://x.test',
    browsers: ['chromium'],
    devices: ['Desktop'],
  }
  const ok = (conditions: unknown) => ProjectSchema.safeParse({ ...base, conditions }).success
  it('takes real languages, time zones and screen sizes', () => {
    expect(ok({ locale: 'fr-FR', timezone: 'Europe/Paris', colorScheme: 'dark' })).toBe(true)
    expect(ok({ locale: 'de', timezone: 'UTC', desktopSize: { width: 1920, height: 1080 } })).toBe(
      true,
    )
    expect(ok({ chromium: 'chrome', reducedMotion: true, badCertificates: true })).toBe(true)
  })
  it('refuses what a browser would not understand', () => {
    expect(ok({ locale: 'french' })).toBe(false)
    expect(ok({ timezone: 'Europe/Nowhere' })).toBe(false)
    expect(ok({ desktopSize: { width: 100, height: 1080 } })).toBe(false)
    expect(ok({ chromium: 'opera' })).toBe(false)
    expect(ok({ colorScheme: 'blue' })).toBe(false)
  })
})
