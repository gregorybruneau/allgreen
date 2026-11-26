import type { Cell, RunResult } from '../../core/results.js'
import type { BrowserName } from '../../core/schema.js'

/** A run as a table: one column per browser x device, one row per plan. */
export type Grid = {
  columns: { browser: BrowserName; device: string }[]
  rows: { slug: string; name: string; cells: (Cell | undefined)[] }[]
}

/**
 * Lays a run's cells out as a table, columns and rows in the order the run produced them (the project may have
 * changed since). A plan is named from `planNames`, else by its file name; a missing cell is `undefined`.
 */
export function toGrid(result: RunResult, planNames: Record<string, string>): Grid {
  const key = (c: { browser: string; device: string }) => `${c.browser}|${c.device}`
  const columns = [...new Map(result.cells.map((c) => [key(c), c])).values()].map(
    ({ browser, device }) => ({ browser, device }),
  )
  const slugs = [...new Set(result.cells.map((c) => c.plan))]
  return {
    columns,
    rows: slugs.map((slug) => ({
      slug,
      name: planNames[slug] ?? slug,
      cells: columns.map((col) => result.cells.find((c) => c.plan === slug && key(c) === key(col))),
    })),
  }
}

const BROWSERS: Record<BrowserName, string> = {
  chromium: 'Chromium',
  firefox: 'Firefox',
  webkit: 'WebKit',
}

/** A column's header, named as the project page names browsers: `WebKit · iPhone 15`. */
export const columnLabel = (col: Grid['columns'][number]): string =>
  `${BROWSERS[col.browser]} · ${col.device}`

/** Plans (not cells) with a failure; the others with a cell not run; and those with a cell passed only on a retry. */
export function planCounts(grid: Grid): { failed: number; notRun: number; flaky: number } {
  const has = (r: Grid['rows'][number], s: Cell['status']) => r.cells.some((c) => c?.status === s)
  const count = (keep: (r: Grid['rows'][number]) => boolean) => grid.rows.filter(keep).length
  return {
    failed: count((r) => has(r, 'failed')),
    notRun: count((r) => !has(r, 'failed') && has(r, 'notRun')),
    flaky: count((r) => has(r, 'flaky')),
  }
}
