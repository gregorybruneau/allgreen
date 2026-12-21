import type { DeviceName } from './devices.js'
import { failureText, type Failure } from './failures.js'
import type { Locale } from './locales.js'
import { stepPhrase } from './phrases.js'
import { texts as de } from './report-texts/de.js'
import { texts as en } from './report-texts/en.js'
import { texts as es } from './report-texts/es.js'
import { texts as fr } from './report-texts/fr.js'
import { texts as it } from './report-texts/it.js'
import type { Capture, Cell, CellStatus, RunResult } from './results.js'
import type { BrowserName, Step } from './schema.js'

export type StepOutcome = 'passed' | 'failed' | 'notRun'
export type ReportColumn = { browser: BrowserName; device: DeviceName; label: string }
export type ReportCell = {
  column: ReportColumn
  status: CellStatus
  outcomes: StepOutcome[]
  failure?: {
    stepIndex: number | null
    text: string
    screenshot?: string
    look?: NonNullable<Failure['look']>
  }
  captures: Capture[]
  repeats?: { passed: number; total: number }
}
export type ReportPlan = {
  slug: string
  name: string
  status: CellStatus
  /** Phrases; undefined: not recorded for this run. */
  steps?: string[]
  cells: ReportCell[]
  /** Indexes into `cells`, at most 4 each, so a table fits A4 portrait without breaking words. */
  columnGroups: number[][]
}
export type ReportModel = {
  locale: Locale
  projectName: string
  /** The site tested, when the run kept it. */
  siteUrl?: string
  startedAt: string
  finishedAt: string
  ok: boolean
  failedPlans: number
  totalPlans: number
  browsers: string[]
  devices: string[]
  summary: RunResult['summary']
  stepsRecorded: boolean
  /** A filmed run: its videos are in the app, not in the report. */
  filmed: boolean
  /** A run with network files (a failed plan's, or every plan's when asked): they are in the app, not in the report. */
  network: boolean
  plans: ReportPlan[]
}

/** Every string the report page and the PDF header and footer show; `{name}` marks a value to fill in. */
export type ReportTexts = {
  title: string
  runDate: string
  duration: string
  verdictOk: string
  verdictKoOne: string
  verdictKoMany: string
  /** `one | other`, picked by the language's plural rule. */
  countPassed: string
  countFailed: string
  countUnstable: string
  countNotRun: string
  contents: string
  step: string
  passed: string
  failed: string
  notRun: string
  unstable: string
  passedNOfM: string
  passedSecondTry: string
  screenshots: string
  afterStep: string
  screenshotMissing: string
  stepsNotRecorded: string
  noSteps: string
  downloadedFile: string
  page: string
  desktop: string
  browsers: string
  devices: string
  /** Before the address of the site tested. */
  site: string
  notApplicable: string
  reference: string
  obtained: string
  differences: string
  /** Under the contents, when only failures are detailed. */
  failuresOnly: string
  filmed: string
  network: string
}

export const REPORT_TEXTS: Record<Locale, ReportTexts> = { en, fr, de, es, it }

/** Fills the `{name}` marks of a report text. */
export const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m))

/** What happened to each step of a cell; a failure without a step leaves every step passed. */
export function stepOutcomes(cell: Cell, stepCount: number): StepOutcome[] {
  const all = (o: StepOutcome): StepOutcome[] => Array.from({ length: stepCount }, () => o)
  if (cell.status === 'notRun') return all('notRun')
  const at = cell.failure?.stepIndex
  if (typeof at !== 'number') return all('passed')
  return all('passed').map((_, i): StepOutcome =>
    i < at ? 'passed' : i === at ? 'failed' : 'notRun',
  )
}

const RANK: CellStatus[] = ['notApplicable', 'passed', 'flaky', 'notRun', 'failed']
const BROWSERS: Record<BrowserName, string> = {
  chromium: 'Chromium',
  firefox: 'Firefox',
  webkit: 'WebKit',
}

/** A step's phrase, or an empty one for a step it cannot phrase (a damaged run file): the report still opens. */
const phraseOf = (s: Step, locale: Locale): string => {
  try {
    return stepPhrase(s, locale) ?? ''
  } catch {
    return ''
  }
}

export function reportModel(result: RunResult, locale: Locale): ReportModel {
  const t = REPORT_TEXTS[locale]
  const device = (d: DeviceName) => (d === 'Desktop' ? t.desktop : d)
  const recorded = result.plans
  const list =
    recorded ??
    [...new Set(result.cells.map((c) => c.plan))].map((slug) => ({
      slug,
      name: slug,
      steps: undefined,
    }))
  const plans = list.map((p): ReportPlan => {
    const steps = p.steps?.map((s) => phraseOf(s, locale).replace(/\{\{\w+\}\}/g, '••••'))
    const cells = result.cells
      .filter((c) => c.plan === p.slug && c.status !== 'notApplicable')
      .map((c): ReportCell => ({
        column: {
          browser: c.browser,
          device: c.device,
          label: `${BROWSERS[c.browser]} · ${device(c.device)}`,
        },
        status: c.status,
        outcomes: steps ? stepOutcomes(c, steps.length) : [],
        failure: c.failure && {
          stepIndex: c.failure.stepIndex,
          text: failureText(c.failure, locale),
          screenshot: c.failure.screenshot,
          look: c.failure.look,
        },
        captures: c.captures ?? [],
        repeats: c.repeats,
      }))
    const groups = Array.from({ length: Math.ceil(cells.length / 4) }, (_, g) =>
      cells.slice(g * 4, g * 4 + 4).map((_, i) => g * 4 + i),
    )
    return {
      slug: p.slug,
      name: p.name,
      status: cells.reduce<CellStatus>(
        (w, c) => (RANK.indexOf(c.status) > RANK.indexOf(w) ? c.status : w),
        'notApplicable',
      ),
      steps,
      cells,
      columnGroups: groups,
    }
  })
  const used = result.cells.filter((c) => c.status !== 'notApplicable')
  return {
    locale,
    projectName: result.projectName,
    ...(result.baseUrl && { siteUrl: result.baseUrl }),
    startedAt: result.startedAt,
    finishedAt: result.finishedAt,
    ok: result.summary.ok,
    failedPlans: plans.filter((p) => p.status === 'failed' || p.status === 'notRun').length,
    totalPlans: plans.length,
    browsers: [...new Set(used.map((c) => BROWSERS[c.browser]))],
    devices: [...new Set(used.map((c) => device(c.device)))],
    summary: result.summary,
    stepsRecorded: !!recorded,
    filmed: result.cells.some((c) => c.videos?.length),
    network: result.cells.some((c) => c.har),
    plans,
  }
}
