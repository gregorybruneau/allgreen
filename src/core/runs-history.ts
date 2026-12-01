import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { RunResult } from './results.js'
import { RUN_ID, runStartedAt } from './run.js'
import type { ProjectStore } from './store.js'

/** One past run. A run folder without `result.json` was interrupted. */
export type RunSummary = {
  id: string
  startedAt: string
  finishedAt?: string
  status: 'done' | 'interrupted'
  ok?: boolean
  summary?: RunResult['summary']
  /** Each plan that ran, by slug: true if it passed everywhere (a flaky pass counts), false if it failed somewhere. */
  plans?: Record<string, boolean>
}

/** Per plan that ran (a cell not run tells nothing): whether none of its cells failed. */
function planResults(cells: RunResult['cells']): Record<string, boolean> {
  const plans: Record<string, boolean> = {}
  for (const c of cells)
    if (c.status !== 'notRun' && c.status !== 'notApplicable')
      plans[c.plan] = (plans[c.plan] ?? true) && c.status !== 'failed'
  return plans
}

/** Reads a run's `result.json`; the id must have the shape `runProject` produces, the result the current format. */
export async function readRun(
  store: Pick<ProjectStore, 'runsDir'>,
  id: string,
): Promise<RunResult> {
  if (!RUN_ID.test(id)) throw new Error(`Invalid run id: ${id}`)
  const r = JSON.parse(
    await readFile(join(store.runsDir, id, 'result.json'), 'utf8'),
  ) as Partial<RunResult> | null
  if (r?.version !== 1 || typeof r.summary !== 'object' || !r.summary || !Array.isArray(r.cells))
    throw new Error(`Run ${id} has no result in the current format`)
  return r as RunResult
}

/** Past runs, most recent first. */
export async function listRuns(store: Pick<ProjectStore, 'runsDir'>): Promise<RunSummary[]> {
  const names = await readdir(store.runsDir).catch((e: NodeJS.ErrnoException) => {
    if (e.code === 'ENOENT') return [] as string[]
    throw e
  })
  const ids = names
    .filter((n) => RUN_ID.test(n))
    .sort()
    .reverse()
  return Promise.all(
    ids.map(async (id): Promise<RunSummary> => {
      try {
        const r = await readRun(store, id)
        return {
          id,
          startedAt: r.startedAt,
          finishedAt: r.finishedAt,
          status: 'done',
          ok: r.summary.ok,
          summary: r.summary,
          plans: planResults(r.cells),
        }
      } catch {
        // missing, truncated or old-format result: shown as interrupted rather than failing the list
        return { id, startedAt: runStartedAt(id), status: 'interrupted' }
      }
    }),
  )
}

/** The files of a run that may be served: what its report links to (the run folder also holds signed-in session state). */
export function runFiles(result: RunResult): string[] {
  return result.cells.flatMap((c) =>
    [
      c.failure?.screenshot,
      c.failure?.trace,
      c.failure?.video,
      ...(c.captures ?? []).map((x) => x.path),
      c.failure?.look?.expected,
      c.failure?.look?.actual,
      c.failure?.look?.diff,
      c.failure?.look?.previous,
    ].filter((f) => f !== undefined),
  )
}
