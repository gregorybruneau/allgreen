import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { RunResult } from './results.js'
import { RUN_ID } from './run.js'

/** One past run. A run folder without `result.json` was interrupted. */
export type RunSummary = {
  id: string
  startedAt: string
  finishedAt?: string
  status: 'done' | 'interrupted'
  ok?: boolean
  summary?: RunResult['summary']
}

const runsDir = (dir: string) => join(dir, '.allgreen', 'runs')

/** Reads a run's `result.json`; the id must have the shape `runProject` produces. */
export async function readRun(dir: string, id: string): Promise<RunResult> {
  if (!RUN_ID.test(id)) throw new Error(`Invalid run id: ${id}`)
  return JSON.parse(await readFile(join(runsDir(dir), id, 'result.json'), 'utf8')) as RunResult
}

/** Past runs, most recent first. */
export async function listRuns(dir: string): Promise<RunSummary[]> {
  const names = await readdir(runsDir(dir)).catch((e: NodeJS.ErrnoException) => {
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
        const r = await readRun(dir, id)
        return {
          id,
          startedAt: r.startedAt,
          finishedAt: r.finishedAt,
          status: 'done',
          ok: r.summary.ok,
          summary: r.summary,
        }
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e
        const startedAt = id.replace(/T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/, 'T$1:$2:$3.$4Z')
        return { id, startedAt, status: 'interrupted' }
      }
    }),
  )
}
