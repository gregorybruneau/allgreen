import type { Cell, RunResult } from '../../core/results.js'
import type { BrowserName } from '../../core/schema.js'

/** A run as a table: one column per browser x device, one row per plan. */
export type Grid = {
  columns: { browser: BrowserName; device: string }[]
  rows: { slug: string; name: string; cells: (Cell | undefined)[] }[]
}

/**
 * Lays a run's cells out as a table: columns in the project's browser x device order, rows by plan file name. A pair
 * or plan the project no longer has (or every one, without `project`) comes after, in the order the run made it. A
 * plan is named from `planNames`, else by its file name; a missing cell is `undefined`.
 */
export function toGrid(
  result: RunResult,
  planNames: Record<string, string>,
  project?: { browsers: BrowserName[]; devices: string[] },
): Grid {
  const key = (c: { browser: string; device: string }) => `${c.browser}|${c.device}`
  const wanted = (project?.browsers ?? []).flatMap((browser) =>
    project?.devices.map((device) => key({ browser, device })),
  )
  const rank = (list: (string | undefined)[], k: string) => {
    const i = list.indexOf(k)
    return i < 0 ? list.length : i
  }
  // a stable sort: what has no rank keeps the run's order
  const columns = [...new Map(result.cells.map((c) => [key(c), c])).values()]
    .sort((a, b) => rank(wanted, key(a)) - rank(wanted, key(b)))
    .map(({ browser, device }) => ({ browser, device }))
  const known = Object.keys(planNames).sort()
  const slugs = [...new Set(result.cells.map((c) => c.plan))].sort(
    (a, b) => rank(known, a) - rank(known, b),
  )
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

/** A column's header, named as the project page names browsers: `WebKit · iPhone 15`; `desktop` names the Desktop device. */
export const columnLabel = (col: Grid['columns'][number], desktop = 'Desktop'): string =>
  `${BROWSERS[col.browser]} · ${col.device === 'Desktop' ? desktop : col.device}`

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
