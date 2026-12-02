import { describe, expect, it } from 'vitest'
import { reportModel, stepOutcomes } from './report-model.js'
import type { Cell, RunResult } from './results.js'

const cell = (over: Partial<Cell> = {}): Cell => ({
  plan: 'a',
  browser: 'chromium',
  device: 'Desktop',
  status: 'passed',
  durationMs: 1,
  ...over,
})
const fail = (stepIndex: number | null) => ({
  stepIndex,
  code: 'timeout' as const,
  params: {},
  raw: '',
})
const run = (cells: Cell[], extra: Partial<RunResult> = {}): RunResult => ({
  version: 1,
  id: 'r',
  startedAt: '2026-12-02T10:00:00Z',
  finishedAt: '2026-12-02T10:01:00Z',
  projectName: 'Shop',
  cells,
  summary: { passed: 0, failed: 0, flaky: 0, notRun: 0, notApplicable: 0, ok: true },
  ...extra,
})
const P = ['passed', 'passed', 'passed', 'passed']

describe('stepOutcomes', () => {
  it('passed', () => expect(stepOutcomes(cell(), 4)).toEqual(P))
  it('failed at a step', () =>
    expect(stepOutcomes(cell({ status: 'failed', failure: fail(2) }), 4)).toEqual([
      'passed',
      'passed',
      'failed',
      'notRun',
    ]))
  it('failed without a step', () =>
    expect(stepOutcomes(cell({ status: 'failed', failure: fail(null) }), 4)).toEqual(P))
  it('not run', () =>
    expect(stepOutcomes(cell({ status: 'notRun' }), 4)).toEqual(Array(4).fill('notRun')))
  it('flaky with a kept failure', () =>
    expect(stepOutcomes(cell({ status: 'flaky', failure: fail(1) }), 4)).toEqual([
      'passed',
      'failed',
      'notRun',
      'notRun',
    ]))
  it('flaky without a failure', () => expect(stepOutcomes(cell({ status: 'flaky' }), 4)).toEqual(P))
})

describe('reportModel', () => {
  const steps = [{ action: 'goto', url: 'https://x.test' }] as never
  it("uses the run's copy of the plans, not the current files", () => {
    const m = reportModel(run([cell()], { plans: [{ slug: 'a', name: 'Plan A', steps }] }), 'en')
    expect(m.stepsRecorded).toBe(true)
    expect(m.plans[0]!.name).toBe('Plan A')
    expect(m.plans[0]!.steps).toHaveLength(1)
    expect(m.plans[0]!.cells[0]!.outcomes).toEqual(['passed'])
  })
  it('an older run without plans', () => {
    const m = reportModel(
      run([cell({ captures: [{ stepIndex: 0, name: 'n', path: 'p.png' }] })]),
      'en',
    )
    expect(m.stepsRecorded).toBe(false)
    expect(m.plans[0]!.name).toBe('a')
    expect(m.plans[0]!.steps).toBeUndefined()
    expect(m.plans[0]!.cells[0]!.captures).toHaveLength(1)
  })
  it('plan status is the worst of its cells; not applicable cells are dropped', () => {
    const m = reportModel(
      run([
        cell(),
        cell({ browser: 'firefox', status: 'flaky' }),
        cell({ browser: 'webkit', status: 'notApplicable' }),
        cell({ device: 'iPhone 13', status: 'notRun' }),
      ]),
      'en',
    )
    expect(m.plans[0]!.status).toBe('notRun')
    expect(m.plans[0]!.cells).toHaveLength(3)
    expect(m.browsers).toEqual(['Chromium', 'Firefox'])
    expect(m.devices).toEqual(['Computer', 'iPhone 13'])
  })
  it('columns split by four', () => {
    const cells = Array.from({ length: 9 }, (_, i) => cell({ device: `D${i}` }))
    expect(reportModel(run(cells), 'en').plans[0]!.columnGroups).toEqual([
      [0, 1, 2, 3],
      [4, 5, 6, 7],
      [8],
    ])
  })
  it('failedPlans counts plans with a failed or notRun cell', () => {
    const m = reportModel(
      run([
        cell({ plan: 'a', status: 'failed' }),
        cell({ plan: 'b', status: 'notRun' }),
        cell({ plan: 'c', status: 'flaky' }),
      ]),
      'en',
    )
    expect([m.failedPlans, m.totalPlans]).toEqual([2, 3])
  })
  it('a reference inside a value shows as ••••', () => {
    const s = [{ action: 'fill', target: { text: 'Password' }, value: 'x {{PASS}}' }] as never
    const phrase = reportModel(run([cell()], { plans: [{ slug: 'a', name: 'A', steps: s }] }), 'en')
      .plans[0]!.steps![0]!
    expect(phrase).toContain('x ••••')
    expect(phrase).not.toContain('{{PASS}}')
  })
  it('a step it cannot phrase does not stop the report', () => {
    const s = [{ action: 'cli••••' }] as never
    const m = reportModel(run([cell()], { plans: [{ slug: 'a', name: 'A', steps: s }] }), 'en')
    expect(m.plans[0]!.steps).toEqual([''])
  })
})
