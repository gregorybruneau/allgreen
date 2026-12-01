import { realpath } from 'node:fs/promises'
import { homedir } from 'node:os'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'
import { z } from 'zod'
import { describeWithSecrets } from '../../core/describe.js'
import type { Locale } from '../../core/phrases.js'
import { runRegistry } from '../../core/run-registry.js'
import { fileStore, type ProjectStore } from '../../core/store.js'
import { jsonResult, type Tool, type ToolResult } from '../protocol.js'

/** An allowed project: its real path, where its runs and secrets are kept, and its runs. */
export type McpProject = { dir: string; store: ProjectStore; runs: ReturnType<typeof runRegistry> }

const HINTS: Record<string, string> = {
  browsersMissing:
    'Ask the user to run `npx allgreen install-browsers` in the project folder, then run the plans again.',
  missingSecrets:
    'Ask the user to set these secrets in the Allgreen editor (`npx allgreen`); you cannot read or set secret values.',
  missingFiles:
    'The plans upload files the project does not have: name a file listed in allgreen/files/, or ask the user to add it in the step.',
  runInProgress:
    'Poll get_run with this runId until it is no longer running, then start a new run.',
}

/** An error as the agent sees it: `{ error, message, ...details, hint? }`, secret values redacted, paths relative. */
export async function errorBody(
  store: ProjectStore,
  e: unknown,
  hints: Record<string, string> = HINTS,
): Promise<Record<string, unknown>> {
  const { code, message, details } = await describeWithSecrets(store, e)
  return { error: code, message, ...details, ...(hints[code] && { hint: hints[code] }) }
}

/** `dir`'s project (the CLI's files), its runs started in English and their start failures described for the agent. */
export function mcpProject(dir: string): McpProject {
  const store = fileStore(dir)
  return { dir, store, runs: runRegistry(store, (e) => errorBody(store, e)) }
}

/** The refusal of an unknown resource (run, image): a fixed message. */
export const notFound = (message: string) => jsonResult({ error: 'notFound', message }, true)

/** The `runId` argument shared by the run tools. */
export const runIdArg = z.string().describe('A run id, from run_plans or list_runs')

const projectArg = z
  .string()
  .optional()
  .describe(
    'Path of an allowed project folder (see list_projects); optional when only one is allowed',
  )

/** What every tool factory receives: the allowed projects and the helpers that guard them. */
/** A folder as the AI sees it: `~` for the user's home folder, so their name stays on this computer. */
export function agentPath(dir: string, home: string): string {
  const r = relative(home, dir)
  if (r === '') return '~'
  return r.startsWith('..') || isAbsolute(r) ? dir : `~${sep}${r}`
}

/** A folder the AI names, its `~` back to the home folder. */
export function localPath(path: string, home: string): string {
  return path === '~' ? home : /^~[\\/]/.test(path) ? join(home, path.slice(2)) : path
}

/** Inside the home folder and in no hidden folder (`.ssh`, `.config`…): where the AI may make or add a project. */
export function inHome(dir: string, home: string): boolean {
  const r = relative(home, resolve(dir))
  return (
    r !== '' &&
    !r.startsWith('..') &&
    !isAbsolute(r) &&
    !r.split(/[\\/]/).some((part) => part.startsWith('.'))
  )
}

export type McpContext = {
  /** A folder as the AI sees it (see {@link agentPath}). */
  shown(dir: string): string
  /** A folder the AI named, as a path on this computer. */
  local(path: string): string
  /** The user's home folder. */
  home: string
  /** The projects given on the command line (the folder server); the app lists its own. */
  projects: McpProject[]
  /** The language runs are started in. */
  locale(): Locale
  /** An error as the agent sees it, with this server's hints. */
  errorBody(store: ProjectStore, e: unknown): Promise<Record<string, unknown>>
  /** The allowed project `path` names once resolved (symbolic links and `..` included), or undefined. */
  resolveProject(path: string | undefined): Promise<McpProject | undefined>
  /** The refusal of a project that is not allowed: a fixed message, never the path. */
  unknownProject(path: string | undefined): ToolResult
  /** A tool on one project: an unknown project is refused without echoing the path; errors are described. */
  onProject<I extends z.ZodObject>(
    tool: Omit<Tool, 'input' | 'run'> & {
      input: I
      run(p: McpProject, args: z.infer<I>): Promise<ToolResult>
    },
  ): Tool
}

/** The context over `projects` (real paths): nothing outside them is read or written. */
export function mcpContext(projects: McpProject[]): McpContext {
  return toolContext({
    projects,
    resolve: async (path) => {
      if (path === undefined) return projects.length === 1 ? projects[0] : undefined
      const real = await realpath(path).catch(() => undefined)
      return projects.find((p) => p.dir === real)
    },
    unknownMessage: (path) =>
      path === undefined
        ? 'Several projects are allowed: pass project (see list_projects)'
        : 'This is not a project Allgreen was started with: pass a path from list_projects',
    hints: HINTS,
    locale: () => 'en',
  })
}

/** A context whose projects `resolve` finds (undefined: refused with `unknownMessage`, which never repeats the path). */
export function toolContext(opts: {
  projects?: McpProject[]
  resolve(path: string | undefined): Promise<McpProject | undefined>
  unknownMessage(path: string | undefined): string
  hints: Record<string, string>
  locale(): Locale
  /** The user's home folder (tests give another). */
  home?: string
}): McpContext {
  const home = opts.home ?? homedir()
  const resolveProject = (path: string | undefined) =>
    opts.resolve(path === undefined ? undefined : localPath(path, home))
  const errorBodyHere = (store: ProjectStore, e: unknown) => errorBody(store, e, opts.hints)
  const unknownProject: McpContext['unknownProject'] = (path) =>
    jsonResult({ error: 'unknownProject', message: opts.unknownMessage(path) }, true)
  const onProject: McpContext['onProject'] = (tool) => ({
    ...tool,
    input: tool.input.extend({ project: projectArg }),
    async run(args: z.infer<typeof tool.input> & { project?: string }) {
      const p = await resolveProject(args.project)
      if (!p) return unknownProject(args.project)
      try {
        return await tool.run(p, args)
      } catch (e) {
        return jsonResult(await errorBodyHere(p.store, e), true)
      }
    },
  })
  return {
    shown: (dir) => agentPath(dir, home),
    local: (path) => localPath(path, home),
    home,
    projects: opts.projects ?? [],
    locale: opts.locale,
    errorBody: errorBodyHere,
    resolveProject,
    unknownProject,
    onProject,
  }
}
