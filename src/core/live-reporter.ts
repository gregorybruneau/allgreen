// Loaded by Playwright as a reporter: tells Allgreen, line by line on its output, where a run is.
import { basename } from 'node:path'
import type { Reporter, Suite, TestCase, TestResult, TestStep } from '@playwright/test/reporter'

/** Starts each line this reporter prints; the rest of the line is one {@link LiveRaw} as JSON. */
export const LIVE_MARK = '@@allgreen-live '

/** What the reporter prints: `project` is the Playwright project's name, `plan` the plan's slug. */
export type LiveRaw =
  | { type: 'begin'; total: number }
  | { type: 'step'; project: string; plan: string; index: number; text: string }
  | { type: 'end'; project: string; plan: string; passed: boolean; final: boolean }

const send = (e: LiveRaw) => process.stdout.write(`${LIVE_MARK}${JSON.stringify(e)}\n`)
const where = (test: TestCase) => ({
  project: test.parent.project()?.name ?? '',
  plan: basename(test.location.file).replace(/\.spec\.ts$/, ''),
})

export default class LiveReporter implements Reporter {
  onBegin(_config: unknown, suite: Suite) {
    send({ type: 'begin', total: suite.allTests().length })
  }
  onStepBegin(test: TestCase, _result: TestResult, step: TestStep) {
    // a plan's own steps are titled "[index] phrase" by the compiled spec
    const m = step.category === 'test.step' ? /^\[(\d+)\] (.*)$/s.exec(step.title) : null
    if (m) send({ type: 'step', ...where(test), index: Number(m[1]), text: m[2]! })
  }
  onTestEnd(test: TestCase, result: TestResult) {
    const passed = result.status === 'passed' || result.status === 'skipped'
    send({ type: 'end', ...where(test), passed, final: passed || result.retry >= test.retries })
  }
  printsToStdio() {
    return false
  }
}
