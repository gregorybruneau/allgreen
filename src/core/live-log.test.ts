import { expect, test } from 'vitest'
import { withLine } from './run-registry.js'
import type { LiveLine } from './run.js'

const at = (s: number) => `2026-12-02T10:00:0${s}Z`
const step = (n: number, s: number, ms?: number): LiveLine => ({
  at: at(s),
  plan: 'checkout',
  browser: 'chromium',
  device: 'Desktop',
  kind: 'step',
  step: n,
  steps: 3,
  text: `step ${n}`,
  ...(ms !== undefined && { ms }),
})

test('a step that ended takes the place of its start, keeping when it started', () => {
  let log: LiveLine[] = []
  log = withLine(log, step(0, 1))
  log = withLine(log, step(1, 2))
  log = withLine(log, step(0, 3, 400))
  expect(log).toEqual([{ ...step(0, 1), ms: 400 }, step(1, 2)])
})

test('another browser or a new try adds a line; the log keeps the latest lines only', () => {
  const firefox = { ...step(0, 1, 400), browser: 'firefox' } as const
  expect(withLine([step(0, 1)], firefox)).toHaveLength(2)
  const full = Array.from({ length: 200 }, (_, i) => step(i, 1))
  expect(withLine(full, step(999, 2)).at(-1)).toMatchObject({ step: 999 })
  expect(withLine(full, step(999, 2)).length).toBeLessThanOrEqual(200)
})
