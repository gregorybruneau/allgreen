import { failureText } from '../core/failures.js'
import { stepPhrase, type Locale } from '../core/phrases.js'
import { ProjectLoadError, type LoadedProject } from '../core/project-files.js'
import {
  BrowsersMissingError,
  MissingSecretsError,
  type CellStatus,
  type LiveLine,
  type RunResult,
} from '../core/run.js'

const SYMBOL: Record<CellStatus, string> = {
  passed: '✓',
  failed: '✗',
  flaky: '~',
  notRun: '-',
  notApplicable: 'n/a',
}
const COLOR: Record<CellStatus, number> = {
  passed: 32,
  failed: 31,
  flaky: 33,
  notRun: 31,
  notApplicable: 90,
}
const LABELS = {
  en: {
    retry: 'failed, trying again',
    step: 'Step',
    screenshot: 'Screenshot',
    summary: {
      passed: 'passed',
      failed: 'failed',
      flaky: 'flaky',
      notRun: 'not run',
      notApplicable: 'n/a',
    },
  },
  fr: {
    retry: 'échec, nouvel essai',
    step: 'Étape',
    screenshot: 'Capture',
    summary: {
      passed: 'réussis',
      failed: 'échoués',
      flaky: 'instables',
      notRun: 'non exécutés',
      notApplicable: 'n/a',
    },
  },
  de: {
    retry: 'fehlgeschlagen, neuer Versuch',
    step: 'Schritt',
    screenshot: 'Bildschirmfoto',
    summary: {
      passed: 'bestanden',
      failed: 'fehlgeschlagen',
      flaky: 'instabil',
      notRun: 'nicht ausgeführt',
      notApplicable: 'n. z.',
    },
  },
  es: {
    retry: 'fallido, nuevo intento',
    step: 'Paso',
    screenshot: 'Captura',
    summary: {
      passed: 'superados',
      failed: 'fallidos',
      flaky: 'inestables',
      notRun: 'no ejecutados',
      notApplicable: 'n/a',
    },
  },
  it: {
    retry: 'fallito, nuovo tentativo',
    step: 'Passo',
    screenshot: 'Schermata',
    summary: {
      passed: 'superati',
      failed: 'falliti',
      flaky: 'instabili',
      notRun: 'non eseguiti',
      notApplicable: 'n/d',
    },
  },
} satisfies Record<Locale, unknown>

/** `3.2s`, `3,2s`: a duration as people read it, to the tenth of a second. */
export const seconds = (ms: number, locale: string) =>
  new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: 'second',
    unitDisplay: 'narrow',
    maximumFractionDigits: 1,
  }).format(ms / 1000)

/** One line of a run as it goes, for the terminal: the time, the plan on its browser and device, a step or how it ended. */
export function formatLive(line: LiveLine, locale: Locale, color: boolean): string {
  const paint = (text: string, code: number) => (color ? `\u001b[${code}m${text}\u001b[0m` : text)
  const time = new Date(line.at).toLocaleTimeString(locale)
  const where = `${line.plan} (${line.browser} ${line.device})`
  if (line.kind === 'step')
    return `${time}  ${where}  ${LABELS[locale].step} ${line.step + 1}/${line.steps}: ${line.text}`
  const took = seconds(line.ms, locale)
  if (line.kind === 'retry')
    return `${time}  ${paint(`${SYMBOL.flaky} ${where}`, COLOR.flaky)} ${LABELS[locale].retry} (${took})`
  return `${time}  ${paint(`${SYMBOL[line.kind]} ${where}`, COLOR[line.kind])} (${took})`
}

/**
 * Terminal report of a run: a plan x (browser, device) grid, the summary counts, then one block per failed cell
 * (plan, pair, step phrase, readable failure, screenshot path). `color` adds ANSI colours.
 */
export function formatRun(
  result: RunResult,
  plans: LoadedProject['plans'],
  locale: Locale,
  color: boolean,
): string {
  const paint = (text: string, code: number) => (color ? `\u001b[${code}m${text}\u001b[0m` : text)
  const L = LABELS[locale]
  const pairs = [...new Map(result.cells.map((c) => [`${c.browser} ${c.device}`, c])).keys()]
  const slugs = [...new Set(result.cells.map((c) => c.plan))]
  const width = Math.max(...slugs.map((s) => s.length), 0)
  const grid = [
    `${' '.repeat(width)}  ${pairs.join('  ')}`,
    ...slugs.map((slug) => {
      const row = pairs.map((pair) => {
        const cell = result.cells.find(
          (c) => c.plan === slug && `${c.browser} ${c.device}` === pair,
        )
        const symbol = cell ? SYMBOL[cell.status] : ''
        return (
          paint(symbol, cell ? COLOR[cell.status] : 0) +
          ' '.repeat(Math.max(0, pair.length - symbol.length))
        )
      })
      return `${slug.padEnd(width)}  ${row.join('  ')}`.trimEnd()
    }),
  ]
  const { summary } = result
  const counts = (Object.keys(L.summary) as CellStatus[])
    .filter((s) => summary[s])
    .map((s) => `${summary[s]} ${L.summary[s]}`)
  const failures = result.cells.flatMap((cell) => {
    const { failure } = cell
    if (!failure) return []
    const step =
      failure.stepIndex === null
        ? undefined
        : plans.find((p) => p.slug === cell.plan)?.plan.steps[failure.stepIndex]
    return [
      '',
      paint(`${SYMBOL.failed} ${cell.plan} (${cell.browser} ${cell.device})`, 31),
      ...(step ? [`  ${L.step} ${failure.stepIndex! + 1}: ${stepPhrase(step, locale)}`] : []),
      `  ${failureText(failure, locale)}`,
      // The unknown phrase promises details: show the start of the (already redacted) raw error.
      ...(failure.code === 'unknown'
        ? failure.raw
            .split('\n')
            .slice(0, 5)
            .map((l) => `    ${l}`)
        : []),
      ...(failure.screenshot
        ? [`  ${L.screenshot}: .allgreen/runs/${result.id}/${failure.screenshot}`]
        : []),
    ]
  })
  return [result.projectName, '', ...grid, '', counts.join(', '), ...failures, ''].join('\n')
}

/** Message printed on stderr for an error: the full (already redacted) message, at most 20 lines, never a stack trace. */
export function describeError(e: unknown): string {
  if (e instanceof ProjectLoadError)
    return [
      'Invalid project files:',
      ...e.errors.flatMap((f) =>
        f.issues.map((i) => `  ${f.file}${i.path ? ` (${i.path})` : ''}: ${i.message}`),
      ),
    ].join('\n')
  if (e instanceof MissingSecretsError)
    return `Missing secrets: ${e.names.join(', ')}\nDefine them in allgreen/secrets.local.json, e.g. {"${e.names[0]}": "..."}`
  if (e instanceof BrowsersMissingError)
    return `Browsers not installed: ${e.browsers.join(', ')}\nRun: allgreen install-browsers`
  if ((e as NodeJS.ErrnoException).code === 'EEXIST')
    return 'allgreen/ already exists here; nothing was changed.'
  return (e instanceof Error ? e.message : String(e)).trimEnd().split('\n').slice(0, 20).join('\n')
}
