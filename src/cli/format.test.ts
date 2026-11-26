import { expect, test } from 'vitest'
import type { Cell, RunResult } from '../core/run.js'
import { summarize } from '../core/results.js'
import type { LoadedProject } from '../core/project-files.js'
import { formatRun } from './format.js'

const plans: LoadedProject['plans'] = [
  { slug: 'checkout', plan: { version: 1, name: 'Checkout', steps: [{ action: 'goto', path: '/shop.html' }, { action: 'click', target: { by: 'role', role: 'button', name: 'Pay' } }] } },
  { slug: 'login', plan: { version: 1, name: 'Sign in', steps: [{ action: 'goto', path: '/login.html' }] } },
]
const cells: Cell[] = [
  { plan: 'checkout', browser: 'chromium', device: 'Desktop', status: 'failed', durationMs: 900, failure: { stepIndex: 1, code: 'ambiguous', params: { count: 2 }, raw: '', screenshot: 'test-results/pay/shot.png' } },
  { plan: 'checkout', browser: 'firefox', device: 'iPhone 15', status: 'notApplicable', durationMs: 0 },
  { plan: 'login', browser: 'chromium', device: 'Desktop', status: 'passed', durationMs: 500 },
  { plan: 'login', browser: 'firefox', device: 'iPhone 15', status: 'flaky', durationMs: 1500 },
]
const result: RunResult = {
  version: 1, id: '2026-01-01T00-00-00-000Z', startedAt: '', finishedAt: '', projectName: 'Demo shop',
  cells, summary: summarize(cells),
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
      2 elements match this target: say which one (its position or the region it is in).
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
      2 éléments correspondent à cette cible : précisez lequel (sa position ou la région où il se trouve).
      Capture: .allgreen/runs/2026-01-01T00-00-00-000Z/test-results/pay/shot.png
    "
  `)
})

test('colour adds ANSI codes only when asked', () => {
  expect(formatRun(result, plans, 'en', false)).not.toContain('\u001b[')
  expect(formatRun(result, plans, 'en', true)).toContain('\u001b[')
})
