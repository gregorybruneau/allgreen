import { describe, expect, it } from 'vitest'
import type { Cell, RunResult } from '../../core/results.js'
import { planCounts, toGrid } from './grid.js'

const cell = (plan: string, browser: Cell['browser'], device: string, status: Cell['status']) =>
  ({ plan, browser, device, status, durationMs: 0 }) as Cell
const result = (cells: Cell[]) => ({ cells }) as RunResult

describe('toGrid', () => {
  // login ran everywhere; cart is missing on webkit · Desktop (an older or partial result)
  const cells = [
    cell('login', 'chromium', 'Desktop', 'passed'),
    cell('login', 'firefox', 'Desktop', 'passed'),
    cell('login', 'firefox', 'iPhone 15', 'notApplicable'),
    cell('login', 'webkit', 'Desktop', 'passed'),
    cell('cart', 'chromium', 'Desktop', 'failed'),
    cell('cart', 'firefox', 'Desktop', 'flaky'),
    cell('cart', 'firefox', 'iPhone 15', 'notApplicable'),
  ]

  it('has one column per browser x device, in the order the run used', () => {
    expect(toGrid(result(cells), {}).columns).toEqual([
      { browser: 'chromium', device: 'Desktop' },
      { browser: 'firefox', device: 'Desktop' },
      { browser: 'firefox', device: 'iPhone 15' },
      { browser: 'webkit', device: 'Desktop' },
    ])
  })

  it('has one row per plan, named, with undefined where a cell is missing', () => {
    const { rows } = toGrid(result(cells), { login: 'Sign in' })
    expect(rows.map((r) => [r.slug, r.name])).toEqual([
      ['login', 'Sign in'],
      ['cart', 'cart'], // a plan deleted since: its file name
    ])
    expect(rows[1]?.cells.map((c) => c?.status)).toEqual([
      'failed',
      'flaky',
      'notApplicable',
      undefined,
    ])
    expect(rows[0]?.cells[2]?.status).toBe('notApplicable')
  })
})

describe('planCounts', () => {
  it('counts plans, not cells: failed ones, the others not run, and any passed on a retry', () => {
    const grid = toGrid(
      result([
        cell('a', 'chromium', 'Desktop', 'failed'),
        cell('a', 'webkit', 'Desktop', 'failed'),
        cell('b', 'chromium', 'Desktop', 'notRun'),
        cell('c', 'chromium', 'Desktop', 'failed'),
        cell('c', 'webkit', 'Desktop', 'notRun'),
        cell('c', 'firefox', 'Desktop', 'flaky'),
        cell('d', 'chromium', 'Desktop', 'flaky'),
      ]),
      {},
    )
    expect(planCounts(grid)).toEqual({ failed: 2, notRun: 1, flaky: 2 })
  })
})
