import { readFile, realpath } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join, resolve, sep } from 'node:path'
import { z } from 'zod'
import { describeFileError, describeWithSecrets, withoutDir } from '../core/describe.js'
import { failureText } from '../core/failures.js'
import { stepPhrase } from '../core/phrases.js'
import {
  inspectProject,
  PlanNotFoundError,
  savePlan,
  secretStatus,
  VersionConflictError,
} from '../core/project-write.js'
import { RUN_ID, runStartedAt } from '../core/run.js'
import { runRegistry } from '../core/run-registry.js'
import { readRun, runFiles } from '../core/runs-history.js'
import { PlanSchema } from '../core/schema.js'
import { jsonResult, type Tool, type ToolResult } from './protocol.js'

/** An allowed project: its real path and its runs. */
export type McpProject = { dir: string; runs: ReturnType<typeof runRegistry> }

const HINTS: Record<string, string> = {
  browsersMissing:
    'Ask the user to run `npx allgreen install-browsers` in the project folder, then run the plans again.',
  missingSecrets:
    'Ask the user to set these secrets in the Allgreen editor (`npx allgreen`); you cannot read or set secret values.',
  runInProgress:
    'Poll get_run with this runId until it is no longer running, then start a new run.',
}

/** An error as the agent sees it: `{ error, message, ...details, hint? }`, secret values redacted, paths relative. */
async function errorBody(dir: string, e: unknown): Promise<Record<string, unknown>> {
  const { code, message, details } = await describeWithSecrets(dir, e)
  return { error: code, message, ...details, ...(HINTS[code] && { hint: HINTS[code] }) }
}

/** `dir`'s project, its runs started in English and their start failures described for the agent. */
export function mcpProject(dir: string): McpProject {
  return { dir, runs: runRegistry(dir, (e) => errorBody(dir, e)) }
}

const notFound = (message: string) => jsonResult({ error: 'notFound', message }, true)

const project = z
  .string()
  .optional()
  .describe(
    'Path of an allowed project folder (see list_projects); optional when only one is allowed',
  )
const runId = z.string().describe('A run id, from run_plans or list_runs')

/** The tools over `projects` (real paths): nothing outside them is read or written. */
export function mcpTools(projects: McpProject[]): Tool[] {
  /** The allowed project `path` names once resolved (symbolic links and `..` included), or undefined. */
  async function resolveProject(path: string | undefined): Promise<McpProject | undefined> {
    if (path === undefined) return projects.length === 1 ? projects[0] : undefined
    const real = await realpath(path).catch(() => undefined)
    return projects.find((p) => p.dir === real)
  }

  /** The refusal of a project that is not allowed: a fixed message, never the path. */
  const unknownProject = (path: string | undefined) =>
    jsonResult(
      {
        error: 'unknownProject',
        message:
          path === undefined
            ? 'Several projects are allowed: pass project (see list_projects)'
            : 'This is not a project Allgreen was started with: pass a path from list_projects',
      },
      true,
    )

  /** A tool on one project: an unknown project is refused without echoing the path; errors are described. */
  function onProject<I extends z.ZodObject>(
    tool: Omit<Tool, 'input' | 'run'> & {
      input: I
      run(p: McpProject, args: z.infer<I>): Promise<ToolResult>
    },
  ): Tool {
    return {
      ...tool,
      input: tool.input.extend({ project }),
      async run(args: z.infer<I> & { project?: string }) {
        const p = await resolveProject(args.project)
        if (!p) return unknownProject(args.project)
        try {
          return await tool.run(p, args)
        } catch (e) {
          return jsonResult(await errorBody(p.dir, e), true)
        }
      },
    }
  }

  const currentVersion = async (dir: string, slug: string) =>
    (await inspectProject(dir)).plans.find((p) => p.slug === slug)?.version

  return [
    {
      name: 'list_projects',
      description:
        'The Allgreen projects this server may use: folder, project name and site address.',
      input: z.object({
        project: z.string().optional().describe('Only this project; omit to list them all'),
      }),
      annotations: { readOnlyHint: true },
      run: async ({ project: path }: { project?: string }) => {
        const chosen = path === undefined ? projects : [await resolveProject(path)]
        if (chosen.includes(undefined)) return unknownProject(path)
        return jsonResult({
          projects: await Promise.all(
            (chosen as McpProject[]).map(async ({ dir }) => {
              const i = await inspectProject(dir).catch(() => undefined)
              return {
                project: dir,
                name: i?.project?.name ?? null,
                baseUrl: i?.project?.baseUrl ?? null,
              }
            }),
          ),
        })
      },
    },
    onProject({
      name: 'list_plans',
      description:
        'The project (site address, browsers, devices, login plan), its plans (slug, name, step count, version, or why ' +
        'a plan file is invalid) and its secrets (name and whether a value is set; values are never shown).',
      input: z.object({}),
      annotations: { readOnlyHint: true },
      run: async ({ dir }) => {
        const i = await inspectProject(dir)
        return jsonResult({
          project: i.project && {
            name: i.project.name,
            baseUrl: i.project.baseUrl,
            browsers: i.project.browsers,
            devices: i.project.devices,
            loginPlan: i.project.loginPlan,
          },
          ...(i.projectError && { projectError: describeFileError(i.projectError, dir) }),
          plans: i.plans.map((p) =>
            'error' in p
              ? { slug: p.slug, version: p.version, error: describeFileError(p.error, dir) }
              : { slug: p.slug, name: p.plan.name, steps: p.plan.steps.length, version: p.version },
          ),
          secrets: await secretStatus(dir),
        })
      },
    }),
    onProject({
      name: 'read_plan',
      description:
        'A plan, its version (pass it to save_plan to change the plan) and the English phrase of each step.',
      input: z.object({ slug: z.string().describe('The plan slug, from list_plans') }),
      annotations: { readOnlyHint: true },
      run: async ({ dir }, { slug }) => {
        const entry = (await inspectProject(dir)).plans.find((p) => p.slug === slug)
        if (!entry) throw new PlanNotFoundError([slug])
        if ('error' in entry) throw entry.error
        return jsonResult({
          plan: entry.plan,
          version: entry.version,
          phrases: entry.plan.steps.map((s) => stepPhrase(s, 'en')),
        })
      },
    }),
    onProject({
      name: 'save_plan',
      description:
        'Creates a plan (no version: refused if the slug exists) or replaces one (version: the string read_plan, ' +
        'list_plans or save_plan returned, not plan.version; refused if the plan changed since). A secret is referenced as "{{NAME}}" in a step value, ' +
        'never written in clear. Returns the new version.',
      input: z.object({
        slug: z.string().describe('File name of the plan: lowercase letters, digits and dashes'),
        plan: PlanSchema,
        version: z
          .string()
          .optional()
          .describe('The version string you read (not plan.version); omit to create a new plan'),
      }),
      annotations: { readOnlyHint: false, destructiveHint: true },
      run: async ({ dir }, { slug, plan, version }) => {
        try {
          return jsonResult({ slug, ...(await savePlan(dir, slug, plan, version ?? null)) })
        } catch (e) {
          if (!(e instanceof VersionConflictError)) throw e
          const current = await currentVersion(dir, slug)
          const body = await errorBody(dir, e)
          return jsonResult(
            {
              ...body,
              message:
                version === undefined
                  ? `Plan ${slug} already exists (version ${current}): read it with read_plan, then save with its version to replace it`
                  : `Plan ${slug} changed since you read it: its current version is ${current}. Read it again, reapply your change and save with that version`,
              currentVersion: current,
            },
            true,
          )
        }
      },
    }),
    onProject({
      name: 'run_plans',
      description:
        'Starts a run of the plans (all, or the named slugs plus the login plan) on every browser and device of ' +
        'the project, in the background, and returns its runId at once: poll get_run. One run at a time per project.',
      input: z.object({
        plans: z.array(z.string()).optional().describe('Plan slugs to run; omit to run them all'),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false },
      run: async ({ runs }, { plans }) =>
        jsonResult({ runId: await runs.start({ plans, locale: 'en' }) }),
    }),
    onProject({
      name: 'get_run',
      description:
        'A run: running (elapsed seconds), failedToStart (why), interrupted, or done with its summary and, for ' +
        'each plan x browser x device cell, its status, captures and failure (step, reason). Paths are relative to ' +
        'runDir in the project: open captures with get_image; videos and traces are for the user to open.',
      input: z.object({ runId }),
      annotations: { readOnlyHint: true },
      run: async ({ dir, runs }, { runId: id }) => {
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
          runDir: `.allgreen/runs/${id}`,
          cells: s.cells.map((c) => ({
            plan: c.plan,
            browser: c.browser,
            device: c.device,
            status: c.status,
            captures: (c.captures ?? []).map(({ name, path }) => ({ name, path })),
            ...(c.failure && {
              failure: {
                stepIndex: c.failure.stepIndex,
                step: c.failure.stepPhrase,
                message: failureText(c.failure, 'en'),
                // the "details below" of an unexpected error: raw is already redacted of secret values
                ...(c.failure.code === 'unknown' && {
                  detail: withoutDir(c.failure.raw, dir)
                    .split(homedir())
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
    }),
    onProject({
      name: 'list_runs',
      description: 'The 20 most recent runs, most recent first: id, start, status, ok and summary.',
      input: z.object({}),
      annotations: { readOnlyHint: true },
      run: async ({ runs }) => jsonResult({ runs: (await runs.list()).slice(0, 20) }),
    }),
    onProject({
      name: 'get_image',
      description:
        "One PNG of a finished run's report: a capture or a failure screenshot path from get_run.",
      input: z.object({ runId, path: z.string().describe('A .png path from get_run') }),
      annotations: { readOnlyHint: true },
      run: async ({ dir }, { runId: id, path }) => {
        const refused = notFound("Not an image of this run's report: pass a .png path from get_run")
        if (!RUN_ID.test(id) || !path.endsWith('.png')) return refused
        // only a file the report names, by exact path: the run folder also holds signed-in sessions
        const files = await readRun(dir, id).then(runFiles, (): string[] => [])
        const runDir = join(dir, '.allgreen', 'runs', id)
        const file = resolve(runDir, path)
        if (!files.includes(path) || !file.startsWith(runDir + sep)) return refused
        const data = await readFile(file)
        return {
          content: [{ type: 'image', data: data.toString('base64'), mimeType: 'image/png' }],
        }
      },
    }),
  ]
}
