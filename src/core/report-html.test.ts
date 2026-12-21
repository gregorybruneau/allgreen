import { describe, expect, it } from 'vitest'
import { portrait, renderReportHtml } from './report-html.js'
import { reportModel } from './report-model.js'
import type { Cell, RunResult } from './results.js'

const cell = (over: Partial<Cell> = {}): Cell => ({
  plan: 'a',
  browser: 'chromium',
  device: 'Desktop',
  status: 'passed',
  durationMs: 1,
  ...over,
})
const steps = [
  { action: 'goto', url: 'https://x.test' },
  { action: 'click', target: { text: '<img src=x onerror=alert(1)>' } },
] as never
const run = (cells: Cell[], extra: Partial<RunResult> = {}): RunResult => ({
  version: 1,
  id: 'r',
  startedAt: '2026-12-02T10:00:00Z',
  finishedAt: '2026-12-02T10:01:05Z',
  projectName: '<b>A&B</b>',
  cells,
  plans: [{ slug: 'a', name: 'Order', steps }],
  summary: { passed: 1, failed: 0, flaky: 0, notRun: 0, notApplicable: 0, ok: true },
  ...extra,
})
const html = (r: RunResult, image: (p: string) => string | undefined = () => undefined) =>
  renderReportHtml(reportModel(r, 'en'), image)
// a 1x2 (portrait) PNG header is all the renderer reads
const png = (w: number, h: number) => {
  const b = Buffer.alloc(24)
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0)
  b.write('IHDR', 12)
  b.writeUInt32BE(w, 16)
  b.writeUInt32BE(h, 20)
  return `data:image/png;base64,${b.toString('base64')}`
}

describe('renderReportHtml', () => {
  it('says which site was tested, when the run kept it', () => {
    expect(html(run([cell()], { baseUrl: 'https://preprod.example.com/' }))).toMatch(
      /<dt>Site tested<\/dt><dd>https:\/\/preprod\.example\.com\/<\/dd>/,
    )
    expect(html(run([cell()]))).not.toContain('Site tested') // an older run
  })

  it('reads which way a picture is from its PNG or WebP header', () => {
    // real headers of Playwright screenshots, 300x200 and 200x300, lossy (quality 80) and lossless (100)
    const webp = (head: string) => `data:image/webp;base64,${head}AAAA`
    expect(portrait(webp('UklGRigEAABXRUJQVlA4WAoAAAAgAAAAKwEAxwAA'))).toBe(false)
    expect(portrait(webp('UklGRnwDAABXRUJQVlA4WAoAAAAgAAAAKwEAxwAA'))).toBe(false)
    expect(portrait(webp('UklGRigEAABXRUJQVlA4WAoAAAAgAAAAxwAAKwEA'))).toBe(true)
    expect(portrait(webp('UklGRn4DAABXRUJQVlA4WAoAAAAgAAAAxwAAKwEA'))).toBe(true)
    expect(portrait(png(1, 2))).toBe(true)
    expect(portrait(png(2, 1))).toBe(false)
    expect(portrait('data:image/gif;base64,R0lGODlhAQABAAAAACw=')).toBe(false)
  })

  it('with failuresOnly, a passed plan stays in the contents but is not detailed', () => {
    const failed = cell({
      plan: 'b',
      status: 'failed',
      failure: { code: 'unknown', message: 'boom', stepIndex: 0 },
      captures: [{ stepIndex: 0, name: '', path: 'b-ok.png', kind: 'step' }],
    } as never)
    const passedThere = cell({
      plan: 'b',
      browser: 'firefox',
      captures: [{ stepIndex: 0, name: '', path: 'b-firefox.png', kind: 'step' }],
    })
    const r = run([cell(), failed, passedThere], {
      plans: [
        { slug: 'a', name: 'Order', steps },
        { slug: 'b', name: 'Sign in', steps },
      ],
    })
    const out = renderReportHtml(reportModel(r, 'en'), (p) => p, { failuresOnly: true })
    expect(out).toContain('Only failed, unstable or not run plans are detailed below.')
    expect(out).toContain('Order')
    expect(out).not.toContain('id="plan-1"')
    expect(out).toContain('id="plan-2"')
    expect(out).toContain('b-ok.png')
    expect(out).not.toContain('b-firefox.png') // a passed browser of a failed plan: no pictures
    expect(html(r)).toContain('id="plan-1"')
  })

  it('a picture at each step shows as a row of thumbnails', () => {
    const c = cell({ captures: [{ stepIndex: 0, name: '', path: 'p.png', kind: 'step' }] })
    expect(renderReportHtml(reportModel(run([c]), 'en'), () => png(2, 1))).toContain(
      'class="shots thumbs"',
    )
  })

  it('escapes every text', () => {
    const out = html(run([cell()]))
    expect(out).toContain('&lt;b&gt;A&amp;B&lt;/b&gt;')
    expect(out).toContain('&lt;img')
    expect(out).not.toContain('<img src=x')
    expect(out).not.toContain('<b>A')
    expect(out).not.toMatch(/<script/i)
  })

  it('a plan with no steps says so, without an empty table', () => {
    const out = html(run([cell()], { plans: [{ slug: 'a', name: 'Order', steps: [] }] }))
    expect(out).toContain('This plan has no steps.')
    expect(out).not.toContain('<table class="steps">')
  })

  it('a missing image is said, not fatal', () => {
    const c = cell({ captures: [{ stepIndex: 0, name: '', path: 'gone.png', kind: 'step' }] })
    const out = html(run([c]))
    expect(out).toContain('This screenshot is no longer available.')
    expect(out).toContain('After step 1')
  })

  it('embeds an image with its caption as alt text', () => {
    const c = cell({ captures: [{ stepIndex: 0, name: '', path: 'p.png', kind: 'step' }] })
    const out = html(run([c]), () => png(1, 2))
    expect(out).toMatch(
      /<figure class="shot phone"><img src="data:image\/png;base64,[^"]+" alt="[^"]*After step 1/,
    )
  })

  it('a downloaded file is listed by name, no image', () => {
    const c = cell({ captures: [{ stepIndex: 1, name: 'bill.pdf', path: 'f.pdf', file: true }] })
    const out = html(run([c]), () => png(1, 1))
    expect(out).toContain('File downloaded: bill.pdf')
    expect(out).not.toContain('<img')
  })

  it('old run', () => {
    const out = html(run([cell()], { plans: undefined }))
    expect(out).toContain('The detail of the steps was not recorded')
    expect(out).not.toContain('<table')
  })

  it('verdict comes first', () => {
    const summary = { passed: 0, failed: 1, flaky: 0, notRun: 0, notApplicable: 0, ok: false }
    const out = html(run([cell({ status: 'failed' })], { summary }))
    expect(out).toMatch(/^<!doctype html>\s*<html lang="en">/)
    expect(out.indexOf('1 plan failed out of 1')).toBeGreaterThan(-1)
    expect(out.indexOf('1 plan failed out of 1')).toBeLessThan(out.indexOf('Order'))
  })

  it('status never by colour only', () => {
    const out = html(
      run([
        cell({ status: 'failed', failure: { stepIndex: 1, code: 'timeout', params: {}, raw: '' } }),
        cell({ browser: 'firefox' }),
      ]),
    )
    const cells = [...out.matchAll(/<td class="o ([a-zA-Z]+)">(.*?)<\/td>/g)]
    expect(cells).toHaveLength(4)
    const word = { passed: 'Passed', failed: 'Failed', notRun: 'Not run' } as Record<string, string>
    for (const [, outcome, inner] of cells) expect(inner).toContain(word[outcome!])
  })

  it('a plan for none of these browsers and devices says so', () => {
    const out = html(run([cell({ status: 'notApplicable' })]))
    expect(out).toContain('This plan is not meant for the browsers and devices of this run.')
  })

  it('counts agree in number, by the rule of the language', () => {
    const summary = { passed: 2, failed: 1, flaky: 0, notRun: 0, notApplicable: 0, ok: false }
    const r = run([cell({ status: 'failed' })], { summary })
    const en = renderReportHtml(reportModel(r, 'en'), () => undefined)
    expect(en).toContain('<li>2 results passed</li>')
    expect(en).toContain('<li>1 result failed</li>')
    expect(en).toContain('<li>0 results not run</li>')
    expect(renderReportHtml(reportModel(r, 'fr'), () => undefined)).toContain(
      '<li>0 résultat non lancé</li>',
    )
  })

  it('screenshots of the same step share one heading, one picture per browser and device', () => {
    const at = { stepIndex: 0, name: '', path: 'p.png', kind: 'step' as const }
    const out = html(run([cell({ captures: [at] }), cell({ browser: 'firefox', captures: [at] })]))
    expect(out.match(/<h4>After step 1/g)).toHaveLength(1)
    expect(out).toContain('<figcaption><strong>Chromium · Computer</strong></figcaption>')
    expect(out).toContain('<figcaption><strong>Firefox · Computer</strong></figcaption>')
  })

  it('a failure is one block: where, the step, why and its screenshot, not shown again below', () => {
    const failure = {
      stepIndex: 1,
      code: 'timeout' as const,
      params: {},
      raw: '',
      screenshot: 'fail.png',
      look: { name: 'home', actual: 'a.png', expected: 'e.png', diff: 'd.png' },
    }
    const captures = [{ stepIndex: 1, name: '', path: 'fail.png', kind: 'step' as const }]
    const out = html(run([cell({ status: 'failed', failure, captures })]), (p) =>
      p === 'fail.png' ? png(3, 2) : png(2, 1),
    )
    const block = /<div class="fail failed">([\s\S]*?)<\/div>\n<\/div>/.exec(out)?.[1] ?? ''
    expect(block).toContain('Failed · Chromium · Computer')
    expect(block).toContain('Step 2')
    expect(block).toContain(png(3, 2))
    for (const name of ['Reference', 'Obtained', 'Differences']) expect(block).toContain(name)
    expect(out.split(png(3, 2))).toHaveLength(2) // once, in the block
  })

  it('has no long dash', () => {
    expect(html(run([cell({ status: 'notRun' })]))).not.toMatch(/[—–]/)
  })
})

describe('a filmed run', () => {
  it('says its videos are watched in the app', () => {
    const r = run([cell({ videos: ['artifacts/a.webm'] } as never)])
    expect(renderReportHtml(reportModel(r, 'en'), (p) => p)).toContain(
      'This run was filmed: its videos are watched in Allgreen, on the page of this run.',
    )
    expect(renderReportHtml(reportModel(run([cell()]), 'en'), (p) => p)).not.toContain('was filmed')
  })
})

describe('a run that recorded the network', () => {
  it('says its network files are in the app', () => {
    const r = run([cell({ har: 'artifacts/a/network.har' } as never)])
    expect(renderReportHtml(reportModel(r, 'en'), (p) => p)).toContain(
      'This run recorded the network: its .har files are downloaded in Allgreen, on the page of this run.',
    )
    expect(renderReportHtml(reportModel(run([cell()]), 'en'), (p) => p)).not.toContain(
      'recorded the network',
    )
  })
})
