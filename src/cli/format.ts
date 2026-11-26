import { failureText } from '../core/failures.js'
import { stepPhrase, type Locale } from '../core/phrases.js'
import type { LoadedProject } from '../core/project-files.js'
import type { CellStatus, RunResult } from '../core/run.js'

const SYMBOL: Record<CellStatus, string> = { passed: '✓', failed: '✗', flaky: '~', notRun: '–', notApplicable: 'n/a' }
const COLOR: Record<CellStatus, number> = { passed: 32, failed: 31, flaky: 33, notRun: 31, notApplicable: 90 }
const LABELS = {
  en: { step: 'Step', screenshot: 'Screenshot', summary: { passed: 'passed', failed: 'failed', flaky: 'flaky', notRun: 'not run', notApplicable: 'n/a' } },
  fr: { step: 'Étape', screenshot: 'Capture', summary: { passed: 'réussis', failed: 'échoués', flaky: 'instables', notRun: 'non exécutés', notApplicable: 'n/a' } },
}

/**
 * Terminal report of a run: a plan x (browser, device) grid, the summary counts, then one block per failed cell
 * (plan, pair, step phrase, readable failure, screenshot path). `color` adds ANSI colours.
 */
export function formatRun(result: RunResult, plans: LoadedProject['plans'], locale: Locale, color: boolean): string {
  const paint = (text: string, code: number) => (color ? `\u001b[${code}m${text}\u001b[0m` : text)
  const L = LABELS[locale]
  const pairs = [...new Map(result.cells.map((c) => [`${c.browser} ${c.device}`, c])).keys()]
  const slugs = [...new Set(result.cells.map((c) => c.plan))]
  const width = Math.max(...slugs.map((s) => s.length), 0)
  const grid = [
    `${' '.repeat(width)}  ${pairs.join('  ')}`,
    ...slugs.map((slug) => {
      const row = pairs.map((pair) => {
        const cell = result.cells.find((c) => c.plan === slug && `${c.browser} ${c.device}` === pair)
        const symbol = cell ? SYMBOL[cell.status] : ''
        return paint(symbol, cell ? COLOR[cell.status] : 0) + ' '.repeat(Math.max(0, pair.length - symbol.length))
      })
      return `${slug.padEnd(width)}  ${row.join('  ')}`.trimEnd()
    }),
  ]
  const { summary } = result
  const counts = (Object.keys(L.summary) as CellStatus[]).filter((s) => summary[s]).map((s) => `${summary[s]} ${L.summary[s]}`)
  const failures = result.cells.flatMap((cell) => {
    const { failure } = cell
    if (!failure) return []
    const step = failure.stepIndex === null ? undefined : plans.find((p) => p.slug === cell.plan)?.plan.steps[failure.stepIndex]
    return [
      '',
      paint(`${SYMBOL.failed} ${cell.plan} (${cell.browser} ${cell.device})`, 31),
      ...(step ? [`  ${L.step} ${failure.stepIndex! + 1}: ${stepPhrase(step, locale)}`] : []),
      `  ${failureText(failure, locale)}`,
      ...(failure.screenshot ? [`  ${L.screenshot}: .allgreen/runs/${result.id}/${failure.screenshot}`] : []),
    ]
  })
  return [result.projectName, '', ...grid, '', counts.join(', '), ...failures, ''].join('\n')
}
