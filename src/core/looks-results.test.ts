// What a run says about look checks, read from Playwright's JSON report (shapes taken from a real 1.65 run).
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { JSONReport } from '@playwright/test/reporter'
import { describe, expect, it } from 'vitest'
import { failureText, classifyFailure } from './failures.js'
import { pngSize } from './png.js'
import { toCells } from './results.js'
import type { Project, Step } from './schema.js'

const project: Project = {
  version: 1,
  name: 'P',
  baseUrl: 'https://x.test',
  browsers: ['chromium'],
  devices: ['Desktop'],
}
const runDir = mkdtempSync(join(tmpdir(), 'allgreen-looks-'))
const art = join(runDir, 'artifacts', 'looks-L-chromium-desktop')
mkdirSync(art, { recursive: true })
/** The 24 first bytes of a PNG: enough for its size. */
const png = (w: number, h: number) => {
  const b = Buffer.alloc(24)
  Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex').copy(b)
  b.writeUInt32BE(w, 16)
  b.writeUInt32BE(h, 20)
  return b
}
writeFileSync(join(art, 'Box-actual.png'), png(200, 197))
// Playwright leaves its copy of the reference and the differences beside the image obtained
writeFileSync(join(art, 'Box-expected.png'), png(200, 197))
writeFileSync(join(art, 'Box-diff.png'), png(200, 197))
const reference = '/project/allgreen/references/looks.spec/Box-chromium-desktop-linux.png'
const steps: Step[] = [
  { action: 'goto', path: '/' },
  { action: 'expectLook', target: { by: 'role', role: 'region', name: 'Look' }, name: 'Box' },
]
const report = (status: string, result: object) =>
  ({
    suites: [
      {
        specs: [
          {
            file: 'looks.spec.ts',
            tests: [
              {
                projectName: 'chromium__desktop',
                status,
                results: [{ duration: 1, steps: [], ...result }],
              },
            ],
          },
        ],
        suites: [],
      },
    ],
  }) as unknown as JSONReport
const cell = (status: string, result: object) =>
  toCells({
    report: report(status, result),
    project,
    slugs: ['looks'],
    steps: { looks: steps },
    runDir,
    secrets: {},
  })[0]!

describe('a look check in a report', () => {
  it('passing with a new image: the reference was just saved', () => {
    const c = cell('expected', {
      errors: [],
      attachments: [
        { name: 'Box-expected.png', path: reference, contentType: 'image/png' },
        { name: 'Box-actual.png', path: join(art, 'Box-actual.png'), contentType: 'image/png' },
      ],
    })
    expect(c).toMatchObject({ status: 'passed', newReferences: ['Box'] })
  })

  it('changed: the run’s own copy of the reference, the image obtained, the differences and how much changed', () => {
    const c = cell('unexpected', {
      errors: [
        {
          message:
            "Error: expect(locator).toHaveScreenshot(expected) failed\n\nLocator: getByRole('region', { name: 'Look' })\n  788 pixels (ratio 0.02 of all image pixels) are different.\n\n  Snapshot: Box.png\n",
        },
      ],
      attachments: [
        { name: 'Box-expected.png', path: reference, contentType: 'image/png' },
        { name: 'Box-actual.png', path: join(art, 'Box-actual.png'), contentType: 'image/png' },
        { name: 'Box-diff.png', path: join(art, 'Box-diff.png'), contentType: 'image/png' },
      ],
    })
    expect(c.failure).toMatchObject({
      code: 'lookChanged',
      look: {
        name: 'Box',
        expected: 'artifacts/looks-L-chromium-desktop/Box-expected.png',
        actual: 'artifacts/looks-L-chromium-desktop/Box-actual.png',
        diff: 'artifacts/looks-L-chromium-desktop/Box-diff.png',
      },
    })
    expect(failureText(c.failure!, 'en')).toBe('The look changed: 2% of the area differs.')
    expect(failureText(c.failure!, 'fr')).toBe(
      'L’apparence a changé : 2 % de la zone est différente.',
    )
  })

  it('a page that never settled, a size that changed', () => {
    expect(
      classifyFailure(
        'Error: expect(page).toHaveScreenshot(expected) failed\n\n  Timeout 5000ms exceeded.\n  Failed to take two consecutive stable screenshots.\n',
      ).code,
    ).toBe('lookUnstable')
    const size = classifyFailure(
      'Error: expect(page).toHaveScreenshot(expected) failed\n\n  Expected an image 1280px by 900px, received 1280px by 2400px. 900 pixels (ratio 0.01 of all image pixels) are different.\n',
    )
    expect(size).toEqual({
      code: 'lookSize',
      params: { expected: '1280×900', received: '1280×2400' },
    })
    expect(failureText({ stepIndex: 1, raw: '', ...size }, 'fr')).toBe(
      'La taille n’est plus la même : 1280×2400 au lieu de 1280×900.',
    )
    expect(failureText({ stepIndex: 1, raw: '', code: 'lookUnstable', params: {} }, 'en')).toBe(
      'The page kept changing: add the areas that change to the areas to ignore.',
    )
  })

  it('reads a PNG’s size from its first bytes', () => {
    expect(pngSize(join(art, 'Box-actual.png'))).toEqual({ width: 200, height: 197 })
    expect(pngSize(join(art, 'missing.png'))).toBeUndefined()
  })
})

describe('a repeated run', () => {
  it('keeps the references saved by any repetition', () => {
    const passedWithNewLook = {
      projectName: 'chromium__desktop',
      status: 'expected',
      results: [
        {
          duration: 1,
          steps: [],
          errors: [],
          attachments: [
            { name: 'Box-actual.png', path: join(art, 'Box-actual.png'), contentType: 'image/png' },
          ],
        },
      ],
    }
    const passed = {
      ...passedWithNewLook,
      results: [{ ...passedWithNewLook.results[0], attachments: [] }],
    }
    const report = {
      suites: [
        {
          specs: [{ file: 'looks.spec.ts', tests: [passedWithNewLook, passed, passed] }],
          suites: [],
        },
      ],
    } as unknown as JSONReport
    const [cell] = toCells({
      report,
      project,
      slugs: ['looks'],
      steps: { looks: steps },
      runDir,
      secrets: {},
    })
    expect(cell).toMatchObject({
      status: 'passed',
      repeats: { passed: 3, total: 3 },
      newReferences: ['Box'],
    })
  })
})
