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
  const [cell] = toCells({ report, project, slugs: ['plan'], steps: {}, runDir, secrets: {} })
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
    steps: {},
    runDir,
    secrets: { CODE: 's3cret' },
  })
  expect(cell?.failure?.stepIndex).toBe(2)
  expect(cell?.failure?.stepPhrase).toBe('Fill the "Code" field with "••••"')
})

const capture = (stepIndex: number, attempt: number) => ({
  name: `allgreen-capture:${stepIndex}`,
  path: join(
    runDir,
    'artifacts',
    `plan-chromium${attempt ? `-retry${attempt}` : ''}`,
    `capture-${stepIndex}.png`,
  ),
  contentType: 'image/png',
})
const screenshot = (name: string) => ({ action: 'screenshot' as const, name })
const goto = { action: 'goto' as const, path: '/' }
const withResults = (status: string, results: unknown[]) =>
  ({
    suites: [
      {
        specs: [
          {
            file: 'plan.spec.ts',
            tests: [{ projectName: 'chromium__iphone-15', status, results }],
          },
        ],
        suites: [],
      },
    ],
  }) as unknown as JSONReport

it("flaky cell keeps the last attempt's captures", () => {
  const report = withResults('flaky', [
    {
      duration: 5,
      errors: [{ message: 'Error: boom' }],
      steps: [],
      attachments: [capture(1, 0)],
    },
    {
      duration: 5,
      errors: [],
      steps: [],
      attachments: [capture(3, 1), capture(1, 1), capture(0, 1)],
    },
  ])
  const [cell] = toCells({
    report,
    project,
    slugs: ['plan'],
    // step 0 is no screenshot: an attachment named like a capture is not one
    steps: { plan: [goto, screenshot('First s3cret'), goto, screenshot('Done: "ok" / ../x')] },
    runDir,
    secrets: { X: 's3cret' },
  })
  expect(cell?.status).toBe('flaky')
  expect(cell?.failure).toBeUndefined()
  expect(cell?.captures).toEqual([
    { stepIndex: 1, name: 'First ••••', path: 'artifacts/plan-chromium-retry1/capture-1.png' },
    {
      stepIndex: 3,
      name: 'Done: "ok" / ../x',
      path: 'artifacts/plan-chromium-retry1/capture-3.png',
    },
  ])
})

it('step screenshots become captures of their step', () => {
  const [cell] = toCells({
    report: withResults('expected', [
      {
        duration: 5,
        errors: [],
        steps: [],
        attachments: [
          {
            name: 'allgreen-step:1',
            path: join(runDir, 'x', 'step-1.png'),
            contentType: 'image/png',
          },
        ],
      },
    ]),
    project,
    slugs: ['plan'],
    steps: { plan: [goto, goto] },
    runDir,
    secrets: {},
  })
  expect(cell?.captures).toEqual([{ stepIndex: 1, name: '', path: 'x/step-1.png', kind: 'step' }])
  const [none] = toCells({
    report: withResults('expected', [
      {
        duration: 5,
        errors: [],
        steps: [],
        attachments: [{ name: 'allgreen-step:5', path: join(runDir, 'x', 'step-5.png') }],
      },
    ]),
    project,
    slugs: ['plan'],
    steps: { plan: [goto, goto] },
    runDir,
    secrets: {},
  })
  expect(none?.captures).toBeUndefined() // no such step: dropped
})

it('a failed cell carries its video and captures; a cell without captures has none', () => {
  const video = join(runDir, 'artifacts', 'plan-chromium', 'video.webm')
  const [failed] = toCells({
    report: withResults('unexpected', [
      {
        duration: 5,
        errors: [{ message: 'Error: boom' }],
        steps: [],
        attachments: [capture(0, 0), { name: 'video', path: video, contentType: 'video/webm' }],
      },
    ]),
    project,
    slugs: ['plan'],
    steps: { plan: [screenshot('Home')] },
    runDir,
    secrets: {},
  })
  expect(failed?.failure?.video).toBe('artifacts/plan-chromium/video.webm')
  expect(failed?.captures).toEqual([
    { stepIndex: 0, name: 'Home', path: 'artifacts/plan-chromium/capture-0.png' },
  ])
  const [plain] = toCells({ report, project, slugs: ['plan'], steps: {}, runDir, secrets: {} })
  expect(plain).not.toHaveProperty('captures')
})

it('a repeated run gives one cell per plan, browser and device, with how many passed', () => {
  const test = (status: string, message?: string) => ({
    projectName: 'chromium__iphone-15',
    status,
    results: [
      {
        duration: 1,
        errors: message ? [{ message }] : [],
        steps: [],
        attachments: [],
      },
    ],
  })
  const repeated = (statuses: string[]) =>
    ({
      suites: [
        {
          specs: [
            {
              file: 'plan.spec.ts',
              tests: statuses.map((s) => test(s, s === 'unexpected' ? 'Error: boom' : undefined)),
            },
          ],
          suites: [],
        },
      ],
    }) as unknown as JSONReport
  const cells = (statuses: string[]) =>
    toCells({
      report: repeated(statuses),
      project,
      slugs: ['plan'],
      steps: {},
      runDir,
      secrets: {},
    })
  expect(cells(['expected', 'unexpected', 'expected'])).toEqual([
    expect.objectContaining({
      status: 'flaky',
      repeats: { passed: 2, total: 3 },
      failure: expect.anything(),
    }),
  ])
  expect(cells(['expected', 'expected'])[0]).toMatchObject({
    status: 'passed',
    repeats: { passed: 2, total: 2 },
  })
  expect(cells(['unexpected', 'unexpected'])[0]).toMatchObject({
    status: 'failed',
    repeats: { passed: 0, total: 2 },
  })
  expect(cells(['expected'])[0]).not.toHaveProperty('repeats')
})

it('keeps every video of a filmed cell, first page first', () => {
  const video = (n: string) => ({
    name: 'video',
    path: join(runDir, 'artifacts', 'plan-chromium', `${n}.webm`),
    contentType: 'video/webm',
  })
  const cells = (attachments: unknown[], filmed = true) =>
    toCells({
      ...(filmed && { filmed: true as const }),
      report: withResults('expected', [{ duration: 5, errors: [], steps: [], attachments }]),
      project,
      slugs: ['plan'],
      steps: { plan: [goto] },
      runDir,
      secrets: {},
    })
  // attached as each finished saving: a short second tab may come first
  expect(
    cells([video('video-1'), video('video-10'), video('video'), video('video-2')])[0]?.videos,
  ).toEqual([
    'artifacts/plan-chromium/video.webm',
    'artifacts/plan-chromium/video-1.webm',
    'artifacts/plan-chromium/video-2.webm',
    'artifacts/plan-chromium/video-10.webm',
  ])
  expect(cells([])[0]).not.toHaveProperty('videos')
  // a run not filmed: a failure's video stays in its failure only
  expect(cells([video('video')], false)[0]).not.toHaveProperty('videos')
})

it('keeps the network file of a cell', () => {
  const cells = (attachments: unknown[], status = 'expected') =>
    toCells({
      report: withResults(status, [{ duration: 5, errors: [], steps: [], attachments }]),
      project,
      slugs: ['plan'],
      steps: { plan: [goto] },
      runDir,
      secrets: {},
    })
  const har = {
    name: 'har',
    path: join(runDir, 'artifacts', 'plan-chromium', 'network.har'),
    contentType: 'application/json',
  }
  expect(cells([har])[0]?.har).toBe('artifacts/plan-chromium/network.har')
  expect(cells([har], 'unexpected')[0]?.har).toBe('artifacts/plan-chromium/network.har')
  expect(cells([])[0]).not.toHaveProperty('har')
  // failed, then passed on a new try: the failed try's file, the one a ticket needs
  const tried = (n: string) => ({ ...har, path: join(runDir, `plan-chromium-${n}`, 'network.har') })
  const flaky = toCells({
    report: withResults('flaky', [
      { duration: 5, status: 'failed', errors: [], steps: [], attachments: [tried('retry0')] },
      { duration: 5, status: 'passed', errors: [], steps: [], attachments: [tried('retry1')] },
    ]),
    project,
    slugs: ['plan'],
    steps: { plan: [goto] },
    runDir,
    secrets: {},
  })
  expect(flaky[0]?.har).toBe('plan-chromium-retry0/network.har')
})
