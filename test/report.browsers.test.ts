import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { chromium, type Browser } from '@playwright/test'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { exportReport } from '../src/core/report.js'
import type { Cell, RunResult } from '../src/core/results.js'
import { fileStore } from '../src/core/store.js'

const ID = '2026-12-02T09-12-00-000Z'
const OUT = join(process.cwd(), 'test-results', 'report')
const A4_CONTENT_PX = 680 // 210 mm minus 2 x 15 mm margins, at 96 dpi
const MAX_IMG_PX = 907 // 240 mm

let browser: Browser
let dir: string
let html: string
let pdf: Buffer

async function png(width: number, height: number, fullPage: boolean) {
  const page = await browser.newPage({ viewport: { width, height: fullPage ? 800 : height } })
  await page.setContent(
    `<body style="margin:0;font:20px sans-serif">${Array.from({ length: Math.ceil(height / 100) }, (_, i) => `<p style="margin:0;height:100px;background:hsl(${i * 9} 60% 85%)">Section ${i}</p>`).join('')}</body>`,
  )
  const shot = await page.screenshot({ fullPage })
  await page.close()
  return shot
}

beforeAll(async () => {
  browser = await chromium.launch()
  dir = await mkdtemp(join(tmpdir(), 'allgreen-report-'))
  const store = fileStore(dir)
  const runDir = join(store.runsDir, ID)
  await mkdir(runDir, { recursive: true })
  await writeFile(join(runDir, 'full.png'), await png(1280, 6000, true))
  await writeFile(join(runDir, 'phone.png'), await png(390, 844, false))
  const steps = [
    {
      action: 'goto',
      path: '/a/very/long/path/without/any/space/in/it?query=parameter&more=parameters',
    },
    { action: 'click', target: { text: 'Add to cart' } },
    { action: 'expectVisible', target: { text: 'Order confirmed, thank you for your purchase' } },
  ] as never
  const cells: Cell[] = []
  for (const plan of ['order', 'login', 'search'])
    for (const browserName of ['chromium', 'firefox', 'webkit'] as const)
      for (const device of ['Desktop', 'iPhone 13', 'Pixel 7']) {
        const c: Cell = { plan, browser: browserName, device, status: 'passed', durationMs: 1 }
        if (plan === 'order' && browserName === 'webkit' && device === 'Desktop') {
          c.status = 'failed'
          c.failure = { stepIndex: 1, code: 'timeout', params: {}, raw: '', screenshot: 'full.png' }
        }
        if (plan === 'order' && browserName === 'chromium' && device === 'Desktop')
          c.captures = [{ stepIndex: 2, name: '', path: 'full.png', kind: 'step' }]
        if (plan === 'order' && device === 'iPhone 13')
          c.captures = [{ stepIndex: 2, name: '', path: 'phone.png', kind: 'step' }]
        cells.push(c)
      }
  const result: RunResult = {
    version: 1,
    id: ID,
    startedAt: '2026-12-02T09:12:00.000Z',
    finishedAt: '2026-12-02T09:15:41.000Z',
    projectName: 'Boutique Martin',
    plans: ['order', 'login', 'search'].map((slug) => ({ slug, name: `Plan ${slug}`, steps })),
    cells,
    summary: { passed: 26, failed: 1, flaky: 0, notRun: 0, notApplicable: 0, ok: false },
  }
  await writeFile(join(runDir, 'result.json'), JSON.stringify(result))
  html = await readFile(
    (await exportReport(store, ID, { format: 'html', locale: 'en', to: dir })).file,
    'utf8',
  )
  const file = (await exportReport(store, ID, { format: 'pdf', locale: 'en', to: dir })).file
  pdf = await readFile(file)
  await mkdir(OUT, { recursive: true })
  await writeFile(join(OUT, 'sample.pdf'), pdf)
}, 120_000)
afterAll(() => browser?.close())

test('the PDF is a few A4 pages', () => {
  expect(pdf.subarray(0, 4).toString()).toBe('%PDF')
  const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g)?.length ?? 0
  expect(pages).toBeGreaterThanOrEqual(4) // the cover and one per plan
  expect(pages).toBeLessThanOrEqual(20)
})

test('the page fits A4 width, and no picture is taller than a page', async () => {
  const page = await browser.newPage({ viewport: { width: A4_CONTENT_PX, height: 1000 } })
  await page.emulateMedia({ media: 'print' })
  await page.setContent(html, { waitUntil: 'load' })
  const m = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    imgs: [...document.images].map((i) => i.getBoundingClientRect().height),
    tables: [...document.querySelectorAll('table')].map((t) => t.getBoundingClientRect().width),
  }))
  expect(m.imgs.length).toBeGreaterThan(0)
  expect(m.scroll).toBeLessThanOrEqual(A4_CONTENT_PX)
  for (const h of m.imgs) expect(h).toBeLessThanOrEqual(MAX_IMG_PX + 1) // sub-pixel rounding
  for (const w of m.tables) expect(w).toBeLessThanOrEqual(A4_CONTENT_PX)
  await page.close()
})

test('the page has no accessibility violation', async () => {
  const page = await (await browser.newContext()).newPage()
  await page.setContent(html, { waitUntil: 'load' })
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(violations.map((v) => v.id)).toEqual([])
  await page.close()
})
