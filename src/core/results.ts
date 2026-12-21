import { existsSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { stripVTControlCharacters } from 'node:util'
import type {
  JSONReport,
  JSONReportSuite,
  JSONReportTest,
  JSONReportTestResult,
} from '@playwright/test/reporter'
import { matrix, projectId, setupProjectId } from './config.js'
import type { DeviceName } from './devices.js'
import { classifyFailure, type Failure } from './failures.js'
import { pngSize } from './png.js'
import type { BrowserName, Project, Step } from './schema.js'
import { redactSecrets } from './secrets.js'

/** Outcome of one plan on one browser x device pair. */
export type CellStatus = 'passed' | 'failed' | 'flaky' | 'notRun' | 'notApplicable'

/** One plan on one browser x device pair. */
export type Cell = {
  plan: string
  browser: BrowserName
  device: DeviceName
  status: CellStatus
  durationMs: number
  failure?: Failure
  /** Screenshot steps of the last attempt, by step index; paths relative to the run directory (absent in older results). */
  captures?: Capture[]
  /** A repeated run: how many repetitions passed, of how many. */
  repeats?: { passed: number; total: number }
  /** Look checks whose reference this run saved (they had none). */
  newReferences?: string[]
  /** The videos of its last attempt, first page first; paths relative to the run directory (a filmed run films every cell). */
  videos?: string[]
  /** Its last attempt's network, as a `.har` file; path relative to the run directory (a run that recorded the network). */
  har?: string
}

/** A screenshot taken by a plan step. */
/** A screenshot, or with `file` a file a click downloaded (`name`: as the site named it). */
export type Capture = {
  stepIndex: number
  name: string
  path: string
  file?: true
  /** A screenshot taken after the step (a run asked for one per step), not a screenshot step's own. */
  kind?: 'step'
}

/** A plan as it ran, secrets masked; `slug` is what `Cell.plan` holds. */
export type RunPlan = { slug: string; name: string; steps: Step[] }

/** What `result.json` holds. `summary.ok` is true when no cell is `failed` or `notRun` (`flaky` keeps it true). */
export type RunResult = {
  version: 1
  id: string
  startedAt: string
  finishedAt: string
  projectName: string
  /** The address of the site tested, without any name or password in it (absent in older results). */
  baseUrl?: string
  cells: Cell[]
  /** The plans that ran, in project order (absent in results saved before this was kept). */
  plans?: RunPlan[]
  summary: Record<CellStatus, number> & { ok: boolean }
}

/** Playwright could not find a browser executable: `allgreen install-browsers` fixes it. */
export class BrowsersMissingError extends Error {
  constructor(public readonly browsers: BrowserName[]) {
    super(`Browsers not installed: ${browsers.join(', ')}`)
    this.name = 'BrowsersMissingError'
  }
}

const STATUS: Record<JSONReportTest['status'], CellStatus> = {
  expected: 'passed',
  flaky: 'flaky',
  unexpected: 'failed',
  skipped: 'notRun',
}

const testsOf = (suites: JSONReportSuite[] = []): { file: string; test: JSONReportTest }[] =>
  suites.flatMap((s) => [
    ...s.specs.flatMap((sp) => sp.tests.map((test) => ({ file: sp.file, test }))),
    ...testsOf(s.suites),
  ])

/** POSIX in result.json on every OS. */
const runPath = (runDir: string, path: string): string =>
  relative(runDir, path).split(sep).join('/')

/** The attachment is named by step index only; the display name comes from the plan step. */
function capturesOf(
  result: JSONReportTestResult,
  steps: Step[],
  runDir: string,
  secrets: Record<string, string>,
): { captures?: Capture[] } {
  const captures = result.attachments.flatMap((a): Capture[] => {
    if (!a.path) return []
    const got = /^allgreen-download:(\d+)$/.exec(a.name)
    if (got && steps[Number(got[1])]?.action === 'click') {
      const named = result.attachments.find((n) => n.name === `allgreen-download-name:${got[1]}`)
      return [
        {
          stepIndex: Number(got[1]),
          name: redactSecrets(
            named?.body ? Buffer.from(named.body, 'base64').toString('utf8') : '',
            secrets,
          ),
          path: runPath(runDir, a.path),
          file: true,
        },
      ]
    }
    const shot = /^allgreen-step:(\d+)$/.exec(a.name)
    if (shot && steps[Number(shot[1])])
      return [{ stepIndex: Number(shot[1]), name: '', path: runPath(runDir, a.path), kind: 'step' }]
    const stepIndex = Number(/^allgreen-capture:(\d+)$/.exec(a.name)?.[1] ?? NaN)
    const step = steps[stepIndex]
    return step?.action === 'screenshot'
      ? [{ stepIndex, name: redactSecrets(step.name, secrets), path: runPath(runDir, a.path) }]
      : []
  })
  return captures.length ? { captures: captures.sort((a, b) => a.stepIndex - b.stepIndex) } : {}
}

const isCheck = (action: Step['action']) => action.startsWith('expect')

/**
 * For a failed check: which check, what it looked for and, when Playwright says, what the page had instead; so the
 * failure can be told precisely. Empty for any other step. Secret values and references never appear.
 */
export function checkParams(
  step: Step | undefined,
  raw: string,
  secrets: Record<string, string>,
): Failure['params'] {
  if (!step || !isCheck(step.action)) return {}
  const hide = (v: string) => redactSecrets(v.replace(/\{\{\w+\}\}/g, '••••'), secrets)
  const got = /Received(?: string)?:\s+(?:"((?:[^"\\]|\\.)*)"|(\d+)\s*$)/m.exec(
    stripVTControlCharacters(raw),
  )
  const received = got?.[1] ?? got?.[2]
  const expected =
    step.action === 'expectUrl'
      ? step.path
      : step.action === 'expectTitle' ||
          step.action === 'expectText' ||
          step.action === 'expectDialog'
        ? step.text
        : step.action === 'expectValue'
          ? (step.value ?? step.values?.join(', '))
          : step.action === 'expectCount'
            ? String(step.count)
            : step.action === 'expectAttribute'
              ? step.value
              : undefined
  const what =
    'target' in step && step.target
      ? step.target.by === 'role'
        ? step.target.name
        : step.target.text
      : undefined
  return {
    check: step.action,
    ...('not' in step && step.not && { not: 1 }),
    ...('exact' in step && step.exact && { exact: 1 }),
    ...(step.action === 'expectAttribute' && { name: hide(step.name) }),
    ...(what && { what: hide(what) }),
    ...(expected !== undefined && { expected: hide(expected) }),
    ...(received !== undefined && { received: hide(received) }),
  }
}

function failureOf(
  result: JSONReportTestResult,
  runDir: string,
  secrets: Record<string, string>,
  steps: Step[],
): Failure {
  const raw = redactSecrets(
    stripVTControlCharacters(result.errors.map((e) => e.message).join('\n\n')),
    secrets,
  )
  const step = /^\[(\d+)\] (.*)$/s.exec(
    result.steps?.find((s) => s.error && /^\[\d+\] /.test(s.title))?.title ?? '',
  )
  const withCheck = (f: Pick<Failure, 'code' | 'params'>, ran: Step | undefined) =>
    f.code === 'expectationFailed'
      ? { ...f, params: { ...f.params, ...checkParams(ran, raw, secrets) } }
      : f
  const attachment = (name: string) => {
    const path = result.attachments.find((a) => a.name === name && a.path)?.path
    return path ? { [name]: runPath(runDir, path) } : {}
  }
  const classified = withCheck(classifyFailure(raw), step ? steps[Number(step[1])] : undefined)
  const look = lookOf(result, runDir)
  // how much changed: the pixels Playwright counted, over the image obtained
  const size = look && pngSize(join(runDir, look.actual))
  if (look && size && typeof classified.params.pixels === 'number')
    classified.params.changed = classified.params.pixels / (size.width * size.height)
  return {
    stepIndex: step ? Number(step[1]) : null,
    // already masked for secret references by stepPhrase; redacted again in case a value was typed in clear
    ...(step && { stepPhrase: redactSecrets(step[2] ?? '', secrets) }),
    ...classified,
    raw,
    ...attachment('screenshot'),
    ...attachment('trace'),
    ...attachment('video'),
    ...(look && { look }),
  }
}

/**
 * A look check's images in a result: the one obtained (`<name>-actual.png`), the differences, the last unsettled
 * one, and the reference as it was — the copy Playwright leaves beside them, never the reference itself, which
 * "Accept" may replace later.
 */
function lookOf(result: JSONReportTestResult, runDir: string): Failure['look'] {
  const actual = result.attachments.find((a) => a.path && a.name.endsWith('-actual.png'))
  if (!actual?.path) return undefined
  const name = actual.name.slice(0, -'-actual.png'.length)
  const beside = (suffix: string) => {
    const path = join(dirname(actual.path!), `${name}-${suffix}.png`)
    return existsSync(path) ? { [suffix]: runPath(runDir, path) } : {}
  }
  return {
    name,
    actual: runPath(runDir, actual.path),
    ...beside('expected'),
    ...beside('diff'),
    ...beside('previous'),
  }
}

/** Looks that passed with an image obtained: their reference did not exist and was just saved. */
function newReferences(results: JSONReportTestResult[]): { newReferences?: string[] } {
  const names = results
    .flatMap((r) => r.attachments)
    .filter((a) => a.name.endsWith('-actual.png'))
    .map((a) => a.name.slice(0, -'-actual.png'.length))
  return names.length ? { newReferences: [...new Set(names)] } : {}
}

/**
 * Maps a Playwright JSON report to one cell per plan x matrix pair; throws {@link BrowsersMissingError}
 * when a browser executable is missing. Secret values are redacted from failure messages.
 */
export function toCells(input: {
  report: JSONReport
  project: Project
  slugs: string[]
  /** Each plan's steps by slug: capture names come from them. */
  steps: Record<string, Step[]>
  runDir: string
  secrets: Record<string, string>
  /** A filmed run: each cell keeps its videos (otherwise a failure's video stays in its failure only). */
  filmed?: true
}): Cell[] {
  const { report, project, slugs, steps, runDir, secrets } = input
  // a repeated run has one test per repetition, under the same project and file
  const byKey = new Map<string, JSONReportTest[]>()
  for (const { file, test } of testsOf(report.suites)) {
    const key = `${test.projectName}|${file}`
    byKey.set(key, [...(byKey.get(key) ?? []), test])
  }
  const missing = new Set<BrowserName>()
  const cells = slugs.flatMap((plan) =>
    matrix(project).map(({ browser, device, supported }): Cell => {
      if (!supported) return { plan, browser, device, status: 'notApplicable', durationMs: 0 }
      const id =
        plan === project.loginPlan ? setupProjectId(browser, device) : projectId(browser, device)
      const tests = byKey.get(`${id}|${plan}.spec.ts`) ?? []
      const statuses = tests.map((t) => STATUS[t.status])
      // the failure shown: the last repetition that failed; otherwise the last one
      const test = tests.findLast((t) => STATUS[t.status] === 'failed') ?? tests.at(-1)
      const last = test?.results.at(-1)
      if (!test || !last) return { plan, browser, device, status: 'notRun', durationMs: 0 }
      const passed = statuses.filter((x) => x === 'passed' || x === 'flaky').length
      const status: CellStatus =
        tests.length === 1
          ? STATUS[test.status]
          : statuses.every((x) => x === 'passed')
            ? 'passed'
            : passed === 0
              ? 'failed'
              : 'flaky'
      if (last.errors.some((e) => e.message.includes("Executable doesn't exist")))
        missing.add(browser)
      const durationMs = tests.flatMap((t) => t.results).reduce((sum, r) => sum + r.duration, 0)
      return {
        plan,
        browser,
        device,
        status,
        durationMs,
        ...(tests.length > 1 && { repeats: { passed, total: tests.length } }),
        // a repeated run that is only partly green still says why its failures failed
        ...(status === 'failed' || (tests.length > 1 && status === 'flaky' && last.errors.length)
          ? { failure: failureOf(last, runDir, secrets, steps[plan] ?? []) }
          : {}),
        ...(status === 'notRun' ? {} : capturesOf(last, steps[plan] ?? [], runDir, secrets)),
        ...(input.filmed && status !== 'notRun' && videosOf(last, runDir)),
        // a flaky cell: the failed try's network, the one a ticket needs
        ...(status !== 'notRun' &&
          harOf(test.results.findLast((r) => r.status !== 'passed') ?? last, runDir)),
        // a repeated run saves a missing reference in its first repetition only
        ...(status === 'passed' && newReferences(tests.flatMap((t) => t.results.at(-1) ?? []))),
      }
    }),
  )
  if (missing.size) throw new BrowsersMissingError([...missing])
  return cells
}

/** Every video of a result, one per page the plan opened, first page first. */
function videosOf(result: JSONReportTestResult, runDir: string): { videos?: string[] } {
  // attached as each finished saving: ordered by page instead (video.webm, video-1.webm, video-2.webm…)
  const page = (path: string) => Number(/-(\d+)\.webm$/.exec(path)?.[1] ?? 0)
  const videos = result.attachments
    .flatMap((a) => (a.name === 'video' && a.path ? [runPath(runDir, a.path)] : []))
    .sort((a, b) => page(a) - page(b))
  return videos.length ? { videos } : {}
}

function harOf(result: JSONReportTestResult, runDir: string): { har?: string } {
  const har = result.attachments.find((a) => a.name === 'har' && a.path)?.path
  return har ? { har: runPath(runDir, har) } : {}
}

/** Counts cells per status; `ok` when none is `failed` or `notRun`. */
export function summarize(cells: Cell[]): RunResult['summary'] {
  const count = (s: CellStatus) => cells.filter((c) => c.status === s).length
  const summary = {
    passed: count('passed'),
    failed: count('failed'),
    flaky: count('flaky'),
    notRun: count('notRun'),
    notApplicable: count('notApplicable'),
  }
  return { ...summary, ok: summary.failed === 0 && summary.notRun === 0 }
}
