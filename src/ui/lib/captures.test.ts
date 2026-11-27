import { describe, expect, it } from 'vitest'
import type { Cell, RunResult } from '../../core/results.js'
import { groupCaptures } from './captures.js'
import { toGrid } from './grid.js'

const cell = (
  plan: string,
  browser: Cell['browser'],
  device: string,
  captures?: Cell['captures'],
): Cell => ({
  plan,
  browser,
  device,
  status: 'passed',
  durationMs: 0,
  ...(captures && { captures }),
})
const shot = (plan: string, col: string, stepIndex: number, name: string) => ({
  stepIndex,
  name,
  path: `${plan}-${col}/capture-${stepIndex}.png`,
})

describe('groupCaptures', () => {
  it('groups by plan (grid row order), then by step, with images in column order', () => {
    const result = {
      cells: [
        cell('zeta', 'chromium', 'Desktop', [shot('zeta', 'c', 1, 'Home')]),
        cell('zeta', 'webkit', 'Desktop', [shot('zeta', 'w', 1, 'Home')]),
        // failed before its capture: no image for webkit · Desktop
        cell('alpha', 'chromium', 'Desktop', [
          shot('alpha', 'c', 2, 'Cart'),
          shot('alpha', 'c', 4, 'Cart'), // same name, another step: kept apart
        ]),
        cell('alpha', 'webkit', 'Desktop'),
        cell('none', 'chromium', 'Desktop'), // a plan without captures has no group
      ],
    } as RunResult
    const chromium = { browser: 'chromium', device: 'Desktop' }
    const webkit = { browser: 'webkit', device: 'Desktop' }
    expect(groupCaptures(toGrid(result, { zeta: 'Zeta' }))).toEqual([
      {
        slug: 'zeta',
        plan: 'Zeta',
        shots: [
          {
            stepIndex: 1,
            name: 'Home',
            images: [
              { column: chromium, path: 'zeta-c/capture-1.png' },
              { column: webkit, path: 'zeta-w/capture-1.png' },
            ],
          },
        ],
      },
      {
        slug: 'alpha',
        plan: 'alpha',
        shots: [
          {
            stepIndex: 2,
            name: 'Cart',
            images: [{ column: chromium, path: 'alpha-c/capture-2.png' }],
          },
          {
            stepIndex: 4,
            name: 'Cart',
            images: [{ column: chromium, path: 'alpha-c/capture-4.png' }],
          },
        ],
      },
    ])
  })

  it("follows the grid's columns: the project's matrix order, not the run's", () => {
    const result = {
      cells: [
        cell('p', 'chromium', 'Desktop', [shot('p', 'c', 0, 'Home')]),
        cell('p', 'webkit', 'Desktop', [shot('p', 'w', 0, 'Home')]),
      ],
    } as RunResult
    const grid = toGrid(result, {}, { browsers: ['webkit', 'chromium'], devices: ['Desktop'] })
    expect(groupCaptures(grid)[0]?.shots[0]?.images.map((i) => i.column.browser)).toEqual([
      'webkit',
      'chromium',
    ])
  })
})
