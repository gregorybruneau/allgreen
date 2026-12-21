import type { Film } from './compile.js'
import type { Locale } from './phrases.js'
import {
  newRunId,
  prepareRun,
  RunAbortedError,
  runProject,
  runStartedAt,
  type LiveLine,
  type LiveProgress,
  type RunResult,
} from './run.js'
import type { GateAddress, Watch } from './run.js'
import { stepGate, type WaitingStep } from './step-gate.js'
import { deleteRun, listRuns, readRun, type RunSummary } from './runs-history.js'
import type { ProjectStore } from './store.js'

/** A run is already going in this registry. */
export class RunInProgressError extends Error {
  constructor(public readonly runId: string) {
    super(`Run ${runId} is still in progress`)
    this.name = 'RunInProgressError'
  }
}

/** How many of the latest live lines a running status carries. */
const LOG_LINES = 200

/** `log` with `line` added at the end, or, for a step that ended, put in place of its start. */
export function withLine(log: LiveLine[], line: LiveLine): LiveLine[] {
  const same = (l: LiveLine) =>
    l.kind === 'step' &&
    line.kind === 'step' &&
    l.ms === undefined &&
    l.step === line.step &&
    l.plan === line.plan &&
    l.browser === line.browser &&
    l.device === line.device
  const at = line.kind === 'step' && line.ms !== undefined ? log.findLastIndex(same) : -1
  if (at >= 0) return log.with(at, { ...line, at: log[at]!.at })
  return [...log, line].slice(-LOG_LINES)
}

/** What {@link runRegistry}'s `status` reports. */
export type RunStatus =
  | {
      status: 'running'
      plans?: string[]
      waiting?: WaitingStep
      progress?: LiveProgress
      /** The latest lines, oldest first; a step's line gains its `ms` once it has ended. */
      log?: LiveLine[]
    }
  | { status: 'failedToStart'; error: unknown }
  | { status: 'interrupted' }
  | (RunResult & { status: 'done' })

/**
 * A front end's runs: at most one at a time, in the background; start failures are kept for the registry's lifetime.
 * `onEnd` is told when a started run has ended, however it ended.
 */
export function runRegistry(
  store: ProjectStore,
  describe: (e: unknown) => Promise<unknown>,
  onEnd?: (id: string) => void,
) {
  let running: string | undefined
  let plans: string[] | undefined // the plans running, login plan included (all when undefined)
  let abort: AbortController | undefined
  let ended: Promise<unknown> = Promise.resolve()
  const failed = new Map<string, unknown>()
  let gate = stepGate()
  let progress: LiveProgress | undefined
  let log: LiveLine[] = []
  return {
    /** Checks the project and secrets (throwing like `runProject`), then starts the run and returns its id. */
    async start(opts: {
      plans?: string[]
      locale: Locale
      repeat?: number
      watch?: Watch
      /** Where a step-by-step run's steps ask to go (this server, its token, the project shown). */
      gate?: GateAddress
      /** A screenshot after each step, kept in the report. */
      everyStep?: true
      /** Each plan filmed, played like a person. */
      film?: Film
      /** Each plan's network recorded to a `.har` file. */
      har?: true
    }): Promise<string> {
      if (running) throw new RunInProgressError(running)
      const id = newRunId()
      running = id // claimed before the first await: two concurrent starts cannot both pass
      plans = opts.plans
      gate = stepGate()
      progress = undefined
      log = []
      const controller = (abort = new AbortController())
      try {
        const prepared = await prepareRun(store, opts.plans)
        // the plans that will run: those asked for, with the login plan first
        const login = prepared.project.loginPlan
        if (opts.plans)
          plans = prepared.plans
            .map((p) => p.slug)
            .sort((a, b) => Number(b === login) - Number(a === login))
      } catch (e) {
        running = abort = undefined
        throw e
      }
      ended = runProject(store, {
        ...opts,
        id,
        signal: controller.signal,
        onLive: (u) => {
          progress = u.progress
          if (u.line) log = withLine(log, u.line)
        },
      })
        .catch(async (e: unknown) => {
          if (!(e instanceof RunAbortedError)) failed.set(id, await describe(e)) // aborted: listed as interrupted
        })
        .finally(() => {
          running = abort = undefined
          onEnd?.(id)
        })
      return id
    },
    /** A step of run `id` asks to go; a run that is not going lets it (a stale asker must not loop). */
    next: (id: string, step: WaitingStep) =>
      id === running ? gate.next(step) : Promise.resolve({ go: true as const }),
    /** Lets the step of run `id` named by `step` go, if it is the one waiting (`all`: every next one too). */
    go(id: string, opts: { all?: boolean; step?: { plan: string; index: number } } = {}): void {
      if (id === running) gate.go(opts)
    },
    /** The id of the run going, if any. */
    running: () => running,
    /** Stops the current run, if any: it ends `interrupted`; resolves once it has. */
    async abort(): Promise<void> {
      gate.open() // a step waiting must not hold the run
      abort?.abort()
      await ended
    },
    /** Past runs, most recent first, the current one marked `running`. */
    async list(): Promise<
      (Omit<RunSummary, 'status'> & { status: RunSummary['status'] | 'running' })[]
    > {
      const runs = await listRuns(store)
      if (!running) return runs
      const current = {
        id: running,
        startedAt: runStartedAt(running),
        status: 'running' as const,
        bytes: runs.find((r) => r.id === running)?.bytes ?? 0,
      }
      return [current, ...runs.filter((r) => r.id !== running)]
    },
    /** Deletes a past run, its screenshots, videos and report; refuses the one running. */
    async remove(id: string): Promise<void> {
      if (id === running) throw new RunInProgressError(id)
      failed.delete(id)
      await deleteRun(store, id)
    },
    /** One run's status (`interrupted` when `listRuns` says so); rejects (ENOENT or invalid id) for an unknown run. */
    async status(id: string): Promise<RunStatus> {
      if (id === running) {
        const waiting = gate.waiting()
        return {
          status: 'running',
          ...(plans && { plans }),
          ...(waiting && { waiting }),
          ...(progress && { progress }),
          ...(log.length && { log }),
        }
      }
      if (failed.has(id)) return { status: 'failedToStart', error: failed.get(id) }
      try {
        return { ...(await readRun(store, id)), status: 'done' }
      } catch (e) {
        if ((await listRuns(store)).some((r) => r.id === id && r.status === 'interrupted'))
          return { status: 'interrupted' }
        throw e
      }
    },
  }
}
