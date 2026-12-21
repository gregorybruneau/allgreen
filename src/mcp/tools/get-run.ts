import { homedir } from 'node:os'
import { join, relative, sep } from 'node:path'
import { z } from 'zod'
import { withoutDir } from '../../core/describe.js'
import { failureText } from '../../core/failures.js'
import { RUN_ID, runStartedAt } from '../../core/run.js'
import { jsonResult, type Tool } from '../protocol.js'
import { notFound, runIdArg, type McpContext } from './context.js'

export const getRun = ({ onProject }: McpContext): Tool =>
  onProject({
    name: 'get_run',
    description:
      'A run: running (elapsed seconds), failedToStart (why), interrupted, or done with its summary and, for ' +
      'each plan x browser x device cell, its status, captures, videos (a filmed run, passed cells too), har (the ' +
      'path of its network file, for a failed cell or every cell of a run with har: for the user to attach to a ticket, never to read) and ' +
      'failure (step, reason). Paths are relative to runDir in the project: open captures with get_image; videos ' +
      'and traces are for the user to open (you cannot watch a video: for the look of each step, run with everyStep).',
    input: z.object({ runId: runIdArg }),
    annotations: { readOnlyHint: true },
    run: async ({ dir, store, runs }, { runId: id }) => {
      const noRun = notFound('No such run: use a runId from run_plans or list_runs')
      if (!RUN_ID.test(id)) return noRun
      const s = await runs.status(id).catch((e: unknown) => {
        if ((e as NodeJS.ErrnoException).code === 'ENOENT') return undefined
        throw e
      })
      if (!s) return noRun
      if (s.status === 'running')
        return jsonResult({
          status: 'running',
          elapsedSeconds: Math.round((Date.now() - Date.parse(runStartedAt(id))) / 1000),
        })
      if (s.status !== 'done') return jsonResult(s)
      // picked field by field: a failure's raw Playwright text may name absolute paths
      return jsonResult({
        status: 'done',
        ok: s.summary.ok,
        summary: s.summary,
        startedAt: s.startedAt,
        finishedAt: s.finishedAt,
        runDir: relative(dir, join(store.runsDir, id)).split(sep).join('/'),
        cells: s.cells.map((c) => ({
          plan: c.plan,
          browser: c.browser,
          device: c.device,
          status: c.status,
          captures: (c.captures ?? []).map(({ name, path }) => ({ name, path })),
          ...(c.videos && { videos: c.videos }),
          ...(c.har && { har: c.har }),
          ...(c.failure && {
            failure: {
              stepIndex: c.failure.stepIndex,
              step: c.failure.stepPhrase,
              message: failureText(c.failure, 'en'),
              // the "details below" of an unexpected error: raw is already redacted of secret values
              ...(c.failure.code === 'unknown' && {
                detail: withoutDir(c.failure.raw, dir)
                  .split(homedir().length > 1 ? homedir() : '\0') // never '/' or empty
                  .join('~')
                  .split('\n')
                  .slice(0, 5)
                  .join('\n')
                  .slice(0, 1000),
              }),
              screenshot: c.failure.screenshot,
              video: c.failure.video,
              trace: c.failure.trace,
            },
          }),
        })),
      })
    },
  })
