import { spawn, type ChildProcess } from 'node:child_process'
import { mkdir, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { JSONReport } from '@playwright/test/reporter'
import { writeFileAtomic } from './atomic.js'
import { compilePlan, HIDE_POINTER, type Film } from './compile.js'
import { compileConfig, matrix, projectId, setupProjectId } from './config.js'
import type { DeviceName } from './devices.js'
import { LIVE_MARK, type LiveRaw } from './live-reporter.js'
import type { Locale } from './phrases.js'
import { filesDir, filesUsed, listProjectFiles, referencesDir, referenceTemplate } from './files.js'
import { loadProject, selectPlans, type LoadedProject } from './project-files.js'
import type { BrowserName, Project } from './schema.js'
import { summarize, toCells, type RunResult } from './results.js'
import { forgetOldSessions } from './runs-history.js'
import { missingSecrets, redactSecrets, redactStep, secretEnv, secretRefs } from './secrets.js'
import { ignoreRuns, type ProjectStore } from './store.js'

export { BrowsersMissingError, type Cell, type CellStatus, type RunResult } from './results.js'

/** Plans reference secrets that the project's secret store (named by `where`) does not define. */
export class MissingSecretsError extends Error {
  constructor(
    public readonly names: string[],
    where: string,
  ) {
    super(`Missing secrets in ${where}: ${names.join(', ')}`)
    this.name = 'MissingSecretsError'
  }
}

/** Plans upload files that the project's `allgreen/files/` does not have. */
export class MissingFilesError extends Error {
  constructor(public readonly names: string[]) {
    super(`Missing files in allgreen/files: ${names.join(', ')}`)
    this.name = 'MissingFilesError'
  }
}

/** A run someone watches: one plan, on one browser and device of the project, in a window. */
export type Watch = { browser: BrowserName; device: string; stepByStep?: true; headless?: true }

/** This server, as a step-by-step run's steps reach it: its address, its token, the project the window shows. */
export type GateAddress = { base: string; token: string; project: string }

/** Milliseconds between two gestures of a watched run: slow enough to follow. */
const WATCH_SLOW_MO_MS = 300

/** The run was aborted through its signal: Playwright and its browsers were stopped, no result was written. */
export class RunAbortedError extends Error {
  constructor() {
    super('The run was stopped')
    this.name = 'RunAbortedError'
  }
}

/** Allgreen's own `@playwright/test`: the `file://` URL generated code imports and the CLI that runs it. */
export function playwrightPaths(): { importFrom: string; cli: string } {
  const entry = fileURLToPath(import.meta.resolve('@playwright/test'))
  return { importFrom: pathToFileURL(entry).href, cli: join(dirname(entry), 'cli.js') }
}

/** The version of Playwright Allgreen runs plans with, from its package.json beside its entry point. */
export function playwrightVersion(): string {
  const entry = fileURLToPath(import.meta.resolve('@playwright/test'))
  return (
    JSON.parse(readFileSync(join(dirname(entry), 'package.json'), 'utf8')) as { version: string }
  ).version
}

/**
 * Kills `child` and the processes it started: `taskkill /T /F` on Windows, its process group on other systems (so it
 * must have been spawned `detached` there). A child already gone is no error.
 */
export function killTree(child: ChildProcess): void {
  if (child.pid === undefined) return
  if (process.platform === 'win32')
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
      windowsHide: true,
    }).on('error', () => {}) // if it cannot run, the child ends on its own
  else
    try {
      // shortcut: browsers in their own process groups rely on their pipe closing to exit; kill them by pid if one lingers
      process.kill(-child.pid, 'SIGKILL')
    } catch {
      // already gone: it exited before its output closed
    }
}

function runPlaywright(
  cli: string,
  config: string,
  env: Record<string, string>,
  abort?: AbortSignal,
  args: string[] = [],
  onLive?: (json: string) => void,
): Promise<{ output: string; signal: NodeJS.Signals | null }> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cli, 'test', '-c', config, ...args], {
      cwd: dirname(config),
      env: { ...process.env, ...env },
      windowsHide: true,
      // its own process group, to kill it with its workers; only when abortable: Ctrl-C must still reach it otherwise
      detached: abort !== undefined && process.platform !== 'win32',
    })
    const kill = () => killTree(child)
    abort?.addEventListener('abort', kill, { once: true })
    let output = ''
    let partial = '' // a live line may come in two pieces
    child.stdout.on('data', (d: Buffer) => {
      if (!onLive) return void (output += d.toString())
      const lines = (partial + d.toString()).split('\n')
      partial = lines.pop() ?? ''
      for (const l of lines) {
        // Playwright's own progress may print right before it, on the same line (the dots of its CI reporter)
        const at = l.indexOf(LIVE_MARK)
        if (at < 0) output += `${l}\n`
        else {
          output += l.slice(0, at)
          onLive(l.slice(at + LIVE_MARK.length))
        }
      }
    })
    child.stderr.on('data', (d: Buffer) => (output += d.toString()))
    child.on('error', reject)
    child.on('close', (_code, signal) => {
      abort?.removeEventListener('abort', kill)
      resolve({ output: output + partial, signal })
    })
  })
}

/** This folder's live reporter: `.ts` when run from the sources, `.js` once built. */
const LIVE_REPORTER = fileURLToPath(import.meta.url).replace(/run\.([jt]s)$/, 'live-reporter.$1')

/**
 * A plan on a browser and device: a step it started (`ms` once it has ended: the same step, with how long it took),
 * or how it ended (`retry`: it failed and is tried again).
 */
export type LiveLine = {
  at: string
  plan: string
  browser: BrowserName
  device: DeviceName
} & (
  | { kind: 'step'; step: number; steps: number; text: string; ms?: number }
  | { kind: 'passed' | 'failed' | 'retry'; ms: number }
)
/** `done` of `total` plan x browser x device runs ended (repetitions counted). */
export type LiveProgress = { done: number; total: number }
export type LiveUpdate = { progress: LiveProgress; line?: LiveLine }

/** Turns the live reporter's lines into updates; secret values never reach them. */
function liveReader(
  project: Project,
  plans: { slug: string; plan: { steps: unknown[] } }[],
  secrets: Record<string, string>,
  onLive: (u: LiveUpdate) => void,
): (json: string) => void {
  const pairs = new Map<string, { browser: BrowserName; device: DeviceName }>()
  for (const { browser, device } of matrix(project)) {
    pairs.set(projectId(browser, device), { browser, device })
    pairs.set(setupProjectId(browser, device), { browser, device })
  }
  const steps = new Map(plans.map((p) => [p.slug, p.plan.steps.length]))
  const progress: LiveProgress = { done: 0, total: 0 }
  return (json) => {
    let e: LiveRaw
    try {
      e = JSON.parse(json) as LiveRaw
    } catch {
      return
    }
    if (e.type === 'begin')
      return onLive({ progress: { ...Object.assign(progress, { total: e.total }) } })
    const pair = pairs.get(e.project)
    if (!pair) return
    const at = new Date().toISOString()
    const base = { at, plan: e.plan, ...pair }
    if (e.type === 'step')
      return onLive({
        progress: { ...progress },
        line: {
          ...base,
          kind: 'step',
          step: e.index,
          steps: steps.get(e.plan) ?? 0,
          text: redactSecrets(e.text, secrets),
          ...(e.ms !== undefined && { ms: e.ms }),
        },
      })
    if (e.final) progress.done++
    onLive({
      progress: { ...progress },
      line: { ...base, kind: e.passed ? 'passed' : e.final ? 'failed' : 'retry', ms: e.ms },
    })
  }
}

/** An address as it can be shown: a name or password written in it is dropped. */
export function shownUrl(url: string): string {
  try {
    const u = new URL(url)
    u.username = u.password = ''
    return u.href
  } catch {
    return url
  }
}

/** The shape of a run id: an ISO timestamp with `:` and `.` replaced by `-`. */
export const RUN_ID = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/

/** The ISO start time an id was made from. */
export function runStartedAt(id: string): string {
  return id.replace(/T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/, 'T$1:$2:$3.$4Z')
}

/** A fresh run id for the current instant. */
export function newRunId(): string {
  return new Date().toISOString().replace(/[:.]/g, '-')
}

/** What {@link runProject} checks before running anything: valid project, known plans, defined secrets; throws like it. */
export async function prepareRun(
  store: ProjectStore,
  wanted?: string[],
): Promise<{ project: Project; plans: LoadedProject['plans']; secrets: Record<string, string> }> {
  const loaded = await loadProject(store.dir)
  const plans = selectPlans(loaded, wanted)
  const secrets = await store.secrets.load()
  const missing = missingSecrets(
    secretRefs(
      loaded.project,
      plans.map((p) => p.plan),
    ),
    secrets,
  )
  if (missing.length) throw new MissingSecretsError(missing, store.secretsLabel)
  const kept = new Set(await listProjectFiles(store.dir))
  const absent = filesUsed(plans.map((p) => p.plan)).filter((f) => !kept.has(f))
  if (absent.length) throw new MissingFilesError(absent)
  return { project: loaded.project, plans, secrets }
}

/**
 * Runs the project's plans (all, or `opts.plans` plus the login plan) on its browser x device matrix,
 * writes `<store.runsDir>/<id>/result.json` and returns it. Aborting `opts.signal` kills Playwright and its
 * browsers and rejects with {@link RunAbortedError}, without a `result.json`: the run lists as interrupted.
 */
export async function runProject(
  store: ProjectStore,
  opts: {
    plans?: string[]
    locale?: Locale
    id?: string
    signal?: AbortSignal
    /** Each plan this many times (2 to 10), to see whether it is flaky. */
    repeat?: number
    /** One plan on one browser and device, in a browser window, slowed down (`headless`: tests only). */
    watch?: Watch
    /** Where a step-by-step run's steps ask to go. */
    gate?: GateAddress
    /** A screenshot after each step, kept in the report. */
    everyStep?: true
    /** Each plan filmed on every browser and device, played like a person (the pointer drawn or not). */
    film?: Film
    /** Each plan's network kept in a `.har` file, on every browser and device, passed ones too (a failed one always keeps it). */
    har?: true
    /** Told where the run is as it goes: each step started, each plan ended on a browser and device. */
    onLive?: (update: LiveUpdate) => void
  } = {},
): Promise<RunResult> {
  if (opts.id !== undefined && !RUN_ID.test(opts.id)) throw new Error(`Invalid run id: ${opts.id}`)
  const prepared = await prepareRun(store, opts.plans)
  const { plans, secrets } = prepared
  // a watched run: only its browser and device, so the report has that one cell
  const project = opts.watch
    ? { ...prepared.project, browsers: [opts.watch.browser], devices: [opts.watch.device] }
    : prepared.project

  const id = opts.id ?? newRunId()
  const startedAt = runStartedAt(id)
  await mkdir(join(store.runsDir, id), { recursive: true })
  await ignoreRuns(store.runsDir)
  // Playwright reports spec files by real path: a symlinked dir (macOS /var -> /private/var) would leave every cell notRun
  const runDir = await realpath(join(store.runsDir, id))
  const generated = join(runDir, 'generated')
  const reportFile = join(runDir, 'report.json')
  const { importFrom, cli } = playwrightPaths()
  await mkdir(generated, { recursive: true })
  await writeFile(join(generated, 'package.json'), '{"type":"module"}\n')
  for (const { slug, plan } of plans)
    await writeFile(
      join(generated, `${slug}.spec.ts`),
      compilePlan({
        isLoginPlan: slug === project.loginPlan,
        plan,
        ...(project.banners && { banners: project.banners }),
        ...(project.pageErrors && { pageErrors: true as const }),
        locale: opts.locale ?? 'en',
        importFrom,
        filesDir: filesDir(store.dir),
        ...(opts.watch?.stepByStep && { stepByStep: true as const }),
        ...(opts.everyStep && { everyStep: true as const }),
        ...(opts.film && { film: opts.film }),
        har: opts.har ? 'all' : 'failed',
      }),
    )
  const hidePointer = join(generated, 'pointer.css')
  if (opts.film?.pointer) await writeFile(hidePointer, `${HIDE_POINTER}\n`)
  const config = join(generated, 'playwright.config.ts')
  await writeFile(
    config,
    compileConfig({
      project,
      testDir: generated,
      outputDir: runDir,
      importFrom,
      reportFile,
      snapshotPathTemplate: referenceTemplate(referencesDir(store.dir)),
      updateSnapshots: 'missing',
      ...(opts.repeat && { repeatEach: opts.repeat }),
      ...(opts.watch && { slowMo: WATCH_SLOW_MO_MS }),
      ...(opts.onLive && { liveReporter: LIVE_REPORTER }),
      ...(opts.film && { film: true as const }),
      ...(opts.film?.pointer && { hidePointer }),
    }),
  )

  if (opts.signal?.aborted) throw new RunAbortedError() // after the run folder exists: it lists as interrupted
  // a watched run: one window, one try
  // a repeated run: no new try either, so each repetition says plainly whether it passed
  const watchArgs = opts.watch
    ? ['--workers=1', '--retries=0', ...(opts.watch.headless ? [] : ['--headed'])]
    : opts.repeat || opts.film
      ? ['--retries=0']
      : []
  const { output, signal } = await runPlaywright(
    cli,
    config,
    {
      ...secretEnv(secrets),
      ...(opts.watch?.stepByStep &&
        opts.gate && {
          ALLGREEN_STEP_URL: `${opts.gate.base}/api/runs/${id}/next`,
          ALLGREEN_STEP_TOKEN: opts.gate.token,
          ALLGREEN_STEP_PROJECT: opts.gate.project,
        }),
    },
    opts.signal,
    watchArgs,
    opts.onLive && liveReader(project, plans, secrets, opts.onLive),
  )
  let text: string | undefined
  try {
    text = await readFile(reportFile, 'utf8')
  } catch {
    // no report: reported below
  } finally {
    await rm(reportFile, { force: true }) // Playwright's report holds unredacted call logs (typed secret values)
  }
  if (opts.signal?.aborted) throw new RunAbortedError()
  if (signal)
    throw new Error(`Playwright was stopped by ${signal}:\n${redactSecrets(output, secrets)}`)
  if (text === undefined)
    throw new Error(`Playwright produced no report:\n${redactSecrets(output, secrets)}`)
  let report: JSONReport
  try {
    report = JSON.parse(text) as JSONReport
  } catch (e) {
    throw new Error(`Playwright's report is not valid JSON: ${redactSecrets(String(e), secrets)}`)
  }
  const { expected, unexpected, flaky, skipped } = report.stats
  if (report.errors.length && expected + unexpected + flaky + skipped === 0)
    throw new Error(redactSecrets(report.errors.map((e) => e.message).join('\n'), secrets))
  const cells = toCells({
    report,
    project,
    slugs: plans.map((p) => p.slug),
    steps: Object.fromEntries(plans.map((p) => [p.slug, p.plan.steps])),
    runDir,
    secrets,
    ...(opts.film && { filmed: true as const }),
  })
  const result: RunResult = {
    version: 1,
    id,
    startedAt,
    finishedAt: new Date().toISOString(),
    projectName: project.name,
    baseUrl: shownUrl(project.baseUrl),
    cells,
    plans: plans.map(({ slug, plan }) => ({
      slug,
      name: plan.name,
      steps: plan.steps.map((s) => redactStep(s, secrets)),
    })),
    summary: summarize(cells),
  }
  await writeFileAtomic(join(runDir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`)
  await forgetOldSessions(store, id).catch(() => {}) // tidying: never fails a run that ended
  return result
}
