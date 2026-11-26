import { join } from 'node:path'
import type { JSONReport } from '@playwright/test/reporter'
import { expect, it } from 'vitest'
import { toCells } from './results.js'
import type { Project } from './schema.js'

const project: Project = {
  version: 1,
  name: 'P',
  baseUrl: 'https://x.test',
  browsers: ['chromium'],
  devices: ['iPhone 15'],
}
const runDir = join('/runs', 'r1')
const shot = join(runDir, 'artifacts', 'plan-chromium', 'test-failed-1.png')

// The smallest JSON report toCells reads: one failed test with a screenshot attachment.
const report = {
  suites: [
    {
      specs: [
        {
          file: 'plan.spec.ts',
          tests: [
            {
              projectName: 'chromium__iphone-15',
              status: 'unexpected',
              results: [
                {
                  duration: 5,
                  errors: [{ message: 'Error: boom' }],
                  steps: [],
                  attachments: [{ name: 'screenshot', path: shot, contentType: 'image/png' }],
                },
              ],
            },
          ],
        },
      ],
      suites: [],
    },
  ],
} as unknown as JSONReport

it('maps a failed test to a cell with POSIX attachment paths relative to the run directory', () => {
  const [cell] = toCells({ report, project, slugs: ['plan'], runDir, secrets: {} })
  expect(cell).toMatchObject({
    plan: 'plan',
    browser: 'chromium',
    device: 'iPhone 15',
    status: 'failed',
  })
  expect(cell?.failure?.screenshot).toBe('artifacts/plan-chromium/test-failed-1.png')
})

it('keeps the failed step as it ran: its number and phrase from the step title, secrets redacted', () => {
  const withStep = structuredClone(report) as unknown as {
    suites: { specs: { tests: { results: { steps: unknown[] }[] }[] }[] }[]
  }
  withStep.suites[0]!.specs[0]!.tests[0]!.results[0]!.steps = [
    { title: '[0] Go to /', duration: 1 },
    { title: '[2] Fill the "Code" field with "s3cret"', duration: 1, error: { message: 'x' } },
  ]
  const [cell] = toCells({
    report: withStep as unknown as JSONReport,
    project,
    slugs: ['plan'],
    runDir,
    secrets: { CODE: 's3cret' },
  })
  expect(cell?.failure?.stepIndex).toBe(2)
  expect(cell?.failure?.stepPhrase).toBe('Fill the "Code" field with "••••"')
})
