// The tools the desktop app gives an assistant (`allgreen mcp --app`): the folder server's project tools over the
// app's own projects, plus the app's list, stop_run and show_in_app. They run in the app's server; the relay only
// lists them, so a factory must not touch `deps` until a tool runs.
import { isAbsolute } from 'node:path'
import { z } from 'zod'
import { describeWithSecrets } from '../../core/describe.js'
import { LOCALES, type Locale } from '../../core/locales.js'
import { RUN_ID } from '../../core/run.js'
import { jsonResult, type Tool, type ToolResult } from '../protocol.js'
import { inHome, runIdArg, toolContext, type McpProject } from './context.js'
import { exportReportTool } from './export-report.js'
import { getImage } from './get-image.js'
import { getRun } from './get-run.js'
import { listPlans } from './list-plans.js'
import { listRuns } from './list-runs.js'
import { readPlan } from './read-plan.js'
import { runPlans } from './run-plans.js'
import { savePlanTool } from './save-plan.js'

export type AppToolDeps = {
  /** The app's projects whose folder is there; `shown`: the one its window shows. */
  list(): Promise<{ dir: string; name?: string; baseUrl?: string; shown: boolean }[]>
  /** The live project of a listed folder (the only one when `path` is undefined and the list has one). */
  resolve(path: string | undefined): Promise<McpProject | undefined>
  /** Lists `dir` in the app, making the project first with `create`. */
  add(
    dir: string,
    create?: { name: string; baseUrl: string; locale?: Locale },
  ): Promise<{ dir: string; name?: string }>
  /** Asks the window to show `path` of `dir`'s project: whether it did, or that no window answered. */
  show(dir: string, path: string): Promise<'shown' | 'declined' | 'noWindow'>
  /** Tells the window `dir`'s plans or runs changed. */
  changed(dir: string): void
  locale(): Locale
  /** The user's home folder (tests give another). */
  home?: string
}

export const APP_HINTS: Record<string, string> = {
  browsersMissing: 'Ask the user to install the browsers from the Allgreen app, Browsers page.',
  missingSecrets:
    'Ask the user to set these secrets in the Allgreen app, Secrets page; you cannot read or set secret values.',
  missingFiles:
    'The plans upload files the project does not have: ask the user to choose them in the Allgreen app, in the step that uploads them.',
  runInProgress:
    'Poll get_run with this runId until it is no longer running, then start a new run.',
  installInProgress: 'The browsers are being installed: try again in a minute.',
}

const absolute = z
  .string()
  .refine((p) => isAbsolute(p) || /^~([\\/]|$)/.test(p), 'Must be a full path, or start with ~')
  .describe(
    'Path of the project folder: full, or from ~ (the home folder) as list_projects gives them',
  )

/** Where the AI may make or add a project: the home folder, out of hidden folders. */
const outsideHome = () =>
  jsonResult(
    {
      error: 'outsideHome',
      message:
        'The assistant may only make or add a project in the home folder, outside hidden folders: ask the user to open other folders in the Allgreen app.',
    },
    true,
  )

/** An error of the app's list (not of one project) as the agent sees it. */
const listError = async (e: unknown): Promise<ToolResult> => {
  const { code, message, details } = await describeWithSecrets(undefined, e)
  return jsonResult({ error: code, message, ...details }, true)
}

export function appMcpTools(deps: AppToolDeps): Tool[] {
  const ctx = toolContext({
    resolve: (path) => deps.resolve(path),
    ...(deps.home && { home: deps.home }),
    unknownMessage: (path) =>
      path === undefined
        ? 'The app has several projects: pass project (see list_projects)'
        : 'This folder is not one of the app projects: pass a folder from list_projects, or add it with add_project',
    hints: APP_HINTS,
    locale: () => deps.locale(),
  })
  /** The window showing the project reloads once the tool has changed it. */
  const changing = (tool: Tool): Tool => ({
    ...tool,
    async run(args: { project?: string }) {
      const r = await tool.run(args)
      const p = r.isError ? undefined : await deps.resolve(args.project)
      if (p) deps.changed(p.dir)
      return r
    },
  })
  const listProjects: Tool = {
    name: 'list_projects',
    description:
      "The Allgreen app's projects: folder (pass it as project to the other tools), name, site address, and " +
      'whether the app window shows it now.',
    input: z.object({}),
    annotations: { readOnlyHint: true },
    run: async () =>
      jsonResult({
        projects: (await deps.list()).map((p) => ({
          project: ctx.shown(p.dir),
          name: p.name ?? null,
          baseUrl: p.baseUrl ?? null,
          shownInApp: p.shown,
        })),
      }),
  }
  const createProject: Tool = {
    name: 'create_project',
    description:
      'Creates an Allgreen project in a folder (made if missing; refused if it already holds one) with a first ' +
      'example plan, and adds it to the app. The app window stays where it is.',
    input: z.object({
      project: absolute,
      name: z.string().describe('Project name'),
      baseUrl: z.string().describe('Address of the site to test, e.g. https://example.com'),
      locale: z.enum(LOCALES).optional().describe('Language of the example plan'),
    }),
    annotations: { readOnlyHint: false, destructiveHint: false },
    async run({ project, ...create }: { project: string; name: string; baseUrl: string }) {
      const dir = ctx.local(project)
      if (!inHome(dir, ctx.home)) return outsideHome()
      try {
        const entry = await deps.add(dir, create)
        return jsonResult({ project: ctx.shown(entry.dir), name: entry.name ?? null })
      } catch (e) {
        return listError(e)
      }
    },
  }
  const addProject: Tool = {
    name: 'add_project',
    description: 'Adds a folder that already holds an Allgreen project to the app.',
    input: z.object({ project: absolute }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    async run({ project }: { project: string }) {
      const dir = ctx.local(project)
      if (!inHome(dir, ctx.home)) return outsideHome()
      try {
        const entry = await deps.add(dir)
        return jsonResult({ project: ctx.shown(entry.dir), name: entry.name ?? null })
      } catch (e) {
        return listError(e)
      }
    },
  }
  const stopRun = ctx.onProject({
    name: 'stop_run',
    description:
      'Stops a run going (it ends interrupted). stopped is false when that run was not going.',
    input: z.object({ runId: runIdArg }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    async run({ runs }, { runId }) {
      const going = runs.running() === runId
      if (going) await runs.abort()
      return jsonResult({ stopped: going })
    },
  })
  const showInApp = ctx.onProject({
    name: 'show_in_app',
    description:
      'Shows the user a project in the app window, brought to the front: its plans, one plan, or one run report. ' +
      'Answers once the window has: shown, or not (the user kept a page with unsaved changes or a run going).',
    input: z.object({
      plan: z.string().optional().describe('A plan slug to open'),
      runId: runIdArg.optional(),
    }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    async run({ dir }, { plan, runId }) {
      if (plan !== undefined && runId !== undefined)
        return jsonResult({ error: 'invalid', message: 'Pass plan or runId, not both' }, true)
      if (runId !== undefined && !RUN_ID.test(runId))
        return jsonResult({ error: 'notFound', message: 'No such run' }, true)
      const path =
        plan !== undefined
          ? `/plans/${encodeURIComponent(plan)}`
          : runId !== undefined
            ? `/runs/${runId}`
            : '/'
      const shown = await deps.show(dir, path)
      return jsonResult(
        shown === 'shown'
          ? { shown: true }
          : {
              shown: false,
              reason:
                shown === 'declined'
                  ? 'The user kept their page (unsaved changes or a run going): tell them where to find it.'
                  : 'The app window did not answer: ask the user to look at the Allgreen app.',
            },
      )
    },
  })
  return [
    listProjects,
    createProject,
    addProject,
    listPlans(ctx),
    readPlan(ctx),
    changing(savePlanTool(ctx)),
    changing(runPlans(ctx)),
    changing(stopRun),
    getRun(ctx),
    listRuns(ctx),
    getImage(ctx),
    exportReportTool(ctx),
    showInApp,
  ]
}
