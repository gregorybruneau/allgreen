import type { Locale } from '../core/phrases.js'
import { newRunId, prepareRun, runProject, runStartedAt, type RunResult } from '../core/run.js'
import { listRuns, readRun, type RunSummary } from '../core/runs-history.js'

/** A run is already going on this server. */
export class RunInProgressError extends Error {
  constructor(public readonly runId: string) {
    super(`Run ${runId} is still in progress`)
    this.name = 'RunInProgressError'
  }
}

/** What `GET /api/runs/:id` reports. */
export type RunStatus =
  | { status: 'running' }
  | { status: 'failedToStart'; error: unknown }
  | { status: 'interrupted' }
  | (RunResult & { status: 'done' })

/** The server's runs: at most one at a time, in the background; start failures are kept for the server's lifetime. */
export function runRegistry(dir: string, describe: (e: unknown) => Promise<unknown>) {
  let running: string | undefined
  const failed = new Map<string, unknown>()
  return {
    /** Checks the project and secrets (throwing like `runProject`), then starts the run and returns its id. */
    async start(opts: { plans?: string[]; locale: Locale }): Promise<string> {
      if (running) throw new RunInProgressError(running)
      const id = newRunId()
      running = id // claimed before the first await: two concurrent starts cannot both pass
      try {
        await prepareRun(dir, opts.plans)
      } catch (e) {
        running = undefined
        throw e
      }
      runProject(dir, { ...opts, id })
        .catch(async (e: unknown) => void failed.set(id, await describe(e)))
        .finally(() => (running = undefined))
      return id
    },
    /** Past runs, most recent first, the current one marked `running`. */
    async list(): Promise<
      (Omit<RunSummary, 'status'> & { status: RunSummary['status'] | 'running' })[]
    > {
      const runs = await listRuns(dir)
      if (!running) return runs
      const current = { id: running, startedAt: runStartedAt(running), status: 'running' as const }
      return [current, ...runs.filter((r) => r.id !== running)]
    },
    /** One run's status (`interrupted` when `listRuns` says so); rejects (ENOENT or invalid id) for an unknown run. */
    async status(id: string): Promise<RunStatus> {
      if (id === running) return { status: 'running' }
      if (failed.has(id)) return { status: 'failedToStart', error: failed.get(id) }
      try {
        return { ...(await readRun(dir, id)), status: 'done' }
      } catch (e) {
        if ((await listRuns(dir)).some((r) => r.id === id && r.status === 'interrupted'))
          return { status: 'interrupted' }
        throw e
      }
    },
  }
}
