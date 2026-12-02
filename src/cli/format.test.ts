import { expect, test } from 'vitest'
import type { Cell, RunResult } from '../core/run.js'
import { summarize } from '../core/results.js'
import type { LoadedProject } from '../core/project-files.js'
import { describeError, formatLive, formatRun } from './format.js'

const plans: LoadedProject['plans'] = [
  {
    slug: 'checkout',
    plan: {
      version: 1,
      name: 'Checkout',
      steps: [
        { action: 'goto', path: '/shop.html' },
        { action: 'click', target: { by: 'role', role: 'button', name: 'Pay' } },
      ],
    },
  },
  {
    slug: 'login',
    plan: { version: 1, name: 'Sign in', steps: [{ action: 'goto', path: '/login.html' }] },
  },
]
const cells: Cell[] = [
  {
    plan: 'checkout',
    browser: 'chromium',
    device: 'Desktop',
    status: 'failed',
    durationMs: 900,
    failure: {
      stepIndex: 1,
      code: 'ambiguous',
      params: { count: 2 },
      raw: '',
      screenshot: 'test-results/pay/shot.png',
    },
  },
  {
    plan: 'checkout',
    browser: 'firefox',
    device: 'iPhone 15',
    status: 'notApplicable',
    durationMs: 0,
  },
  { plan: 'login', browser: 'chromium', device: 'Desktop', status: 'passed', durationMs: 500 },
  { plan: 'login', browser: 'firefox', device: 'iPhone 15', status: 'flaky', durationMs: 1500 },
]
const result: RunResult = {
  version: 1,
  id: '2026-01-01T00-00-00-000Z',
  startedAt: '',
  finishedAt: '',
  projectName: 'Demo shop',
  cells,
  summary: summarize(cells),
}

test('formats the grid and failures in English', () => {
  expect(formatRun(result, plans, 'en', false)).toMatchInlineSnapshot(`
    "Demo shop

              chromium Desktop  firefox iPhone 15
    checkout  ✗                 n/a
    login     ✓                 ~

    1 passed, 1 failed, 1 flaky, 1 n/a

    ✗ checkout (chromium Desktop)
      Step 2: Click the "Pay" button
      2 elements match: say which one (its position, or the area it is in).
      Screenshot: .allgreen/runs/2026-01-01T00-00-00-000Z/test-results/pay/shot.png
    "
  `)
})

test('formats the grid and failures in French', () => {
  expect(formatRun(result, plans, 'fr', false)).toMatchInlineSnapshot(`
    "Demo shop

              chromium Desktop  firefox iPhone 15
    checkout  ✗                 n/a
    login     ✓                 ~

    1 réussis, 1 échoués, 1 instables, 1 n/a

    ✗ checkout (chromium Desktop)
      Étape 2: Cliquer sur le bouton « Pay »
      2 éléments correspondent : précisez lequel (sa position, ou la zone où il se trouve).
      Capture: .allgreen/runs/2026-01-01T00-00-00-000Z/test-results/pay/shot.png
    "
  `)
})

test('colour adds ANSI codes only when asked', () => {
  expect(formatRun(result, plans, 'en', false)).not.toContain('\u001b[')
  expect(formatRun(result, plans, 'en', true)).toContain('\u001b[')
})

test('an unknown failure prints the first lines of the raw error, indented', () => {
  const raw = [
    'Error: locator.fill: Element is not an <input>',
    'Call log:',
    '  - a',
    '  - b',
    '  - c',
    '  - d',
    '  - e',
  ].join('\n')
  const unknown: Cell = {
    plan: 'login',
    browser: 'chromium',
    device: 'Desktop',
    status: 'failed',
    durationMs: 1,
    failure: { stepIndex: 0, code: 'unknown', params: {}, raw },
  }
  const text = formatRun(
    { ...result, cells: [unknown], summary: summarize([unknown]) },
    plans,
    'en',
    false,
  )
  expect(text).toContain(
    [
      '  The step failed with an unexpected error (details below).',
      '    Error: locator.fill: Element is not an <input>',
      '    Call log:',
      '      - a',
      '      - b',
      '      - c',
      '',
    ].join('\n'),
  )
  expect(text).not.toContain('- d')
})

test('describeError prints a run error in full, capped, without a stack', () => {
  const output = Array.from({ length: 30 }, (_, i) => `line ${i + 1}`).join('\n')
  const e = new Error(`Playwright produced no report:\n${output}`)
  const text = describeError(e)
  expect(text.split('\n')[0]).toBe('Playwright produced no report:')
  expect(text).toContain('line 1\n')
  expect(text.split('\n')).toHaveLength(20)
  expect(text).not.toContain('    at ')
})

test('formatLive prints a step, a retry and an end, with the plan on its browser and device', () => {
  const at = '2026-12-02T10:00:00Z'
  const where = { at, plan: 'checkout', browser: 'chromium', device: 'Desktop' } as const
  const time = new Date(at).toLocaleTimeString('fr')
  expect(
    formatLive({ ...where, kind: 'step', step: 2, steps: 5, text: 'Cliquer' }, 'fr', false),
  ).toBe(`${time}  checkout (chromium Desktop)  Étape 3/5: Cliquer`)
  expect(formatLive({ ...where, kind: 'retry', ms: 3240 }, 'fr', false)).toBe(
    `${time}  ~ checkout (chromium Desktop) échec, nouvel essai (3,2s)`,
  )
  expect(formatLive({ ...where, kind: 'failed', ms: 500 }, 'fr', true)).toContain(
    '\u001b[31m✗ checkout',
  )
})
