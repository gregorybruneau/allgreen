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
const A4_HEIGHT_PX = 971 // 297 mm minus 2 x 20 mm margins

let browser: Browser
let dir: string
let html: string
let pdf: Buffer

// a small shop, drawn with shapes only (no font or picture to fetch), so the sample reads like a real report
const PRODUCTS = [
  ['Linen shirt', '49.00', '#d9cbb3'],
  ['Wool scarf', '35.00', '#b7c4cf'],
  ['Canvas tote', '24.00', '#cfd8c4'],
  ['Leather belt', '39.00', '#c9a88a'],
  ['Cotton cap', '19.00', '#e2d5c0'],
  ['Denim jacket', '89.00', '#9fb1c4'],
  ['Knit sweater', '65.00', '#d8c3c3'],
  ['Silk tie', '29.00', '#c4c0d8'],
]
function shop(rows: number) {
  const cards = Array.from({ length: rows * 4 }, (_, i) => {
    const [name, price, tint] = PRODUCTS[i % PRODUCTS.length]!
    return `<div class="card"><div class="pic" style="background:${tint}"><div class="item"></div></div><p class="name">${name}</p><p class="price">€${price}</p><button>Add to cart</button></div>`
  }).join('')
  return `<style>
body { margin: 0; font: 15px/1.4 Arial, sans-serif; color: #222; background: #fff }
header { display: flex; align-items: center; gap: 24px; padding: 18px 32px; border-bottom: 1px solid #eee }
.logo { font: bold 22px Georgia, serif; letter-spacing: .02em; margin-right: auto }
nav a { color: #444; text-decoration: none; margin-left: 18px }
.cart { background: #222; color: #fff; padding: 8px 14px; border-radius: 4px }
.hero { margin: 24px 32px; padding: 40px; background: #f3efe8; border-radius: 6px }
.hero h1 { margin: 0 0 8px; font: 32px Georgia, serif }
main { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 24px; padding: 0 32px 32px }
.pic { height: 180px; border-radius: 6px; display: grid; place-items: center }
.item { width: 46%; height: 56%; background: rgb(255 255 255 / .45); border-radius: 40% 40% 8px 8px }
.name { margin: 10px 0 2px; font-weight: bold }
.price { margin: 0 0 8px; color: #555 }
button { border: 1px solid #222; background: #fff; padding: 6px 12px; border-radius: 4px; font: inherit }
footer { padding: 24px 32px; background: #f5f5f5; color: #666 }
@media (max-width: 500px) { nav { display: none } .hero { padding: 24px } main { grid-template-columns: 1fr 1fr; gap: 14px } .pic { height: 130px } }
</style>
<header><span class="logo">Boutique Martin</span><nav><a href="#">New in</a><a href="#">Men</a><a href="#">Women</a></nav><span class="cart">Cart (1)</span></header>
<section class="hero"><h1>Autumn collection</h1><p>Natural fabrics, made to last. Free delivery from €60.</p></section>
<main>${cards}</main>
<footer>Boutique Martin · 12 rue des Lilas, Lyon · Opening hours: 10 am to 7 pm</footer>`
}

async function png(width: number, height: number, rows: number, fullPage = false, webp = false) {
  const page = await browser.newPage({ viewport: { width, height } })
  await page.setContent(shop(rows))
  const shot = await page.screenshot({
    fullPage,
    ...(webp && { type: 'webp' as const, quality: 80 }),
  })
  await page.close()
  return shot
}

beforeAll(async () => {
  browser = await chromium.launch()
  dir = await mkdtemp(join(tmpdir(), 'allgreen-report-'))
  const store = fileStore(dir)
  const runDir = join(store.runsDir, ID)
  await mkdir(runDir, { recursive: true })
  await writeFile(join(runDir, 'full.png'), await png(1280, 800, 24, true)) // over 6000 px tall: taller than a page once shrunk
  await writeFile(join(runDir, 'page.png'), await png(1280, 800, 2))
  await writeFile(join(runDir, 'phone.png'), await png(390, 844, 4))
  // captures are WebP, as runs take them; one cannot be read, so the PDF cannot redraw it as a JPEG
  await writeFile(join(runDir, 'phone.webp'), await png(390, 844, 4, false, true))
  await writeFile(join(runDir, 'broken.webp'), Buffer.from('RIFF\0\0\0\0WEBPVP8X not an image'))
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
          c.failure = { stepIndex: 1, code: 'timeout', params: {}, raw: '', screenshot: 'page.png' }
        }
        if (plan === 'login' && browserName === 'firefox' && device === 'Desktop') {
          c.status = 'failed'
          c.failure = {
            stepIndex: 2,
            code: 'expectationFailed',
            params: {},
            raw: '',
            screenshot: 'full.png',
            look: { name: 'home', expected: 'page.png', actual: 'page.png', diff: 'page.png' },
          }
        }
        if (plan === 'search' && browserName === 'chromium' && device === 'Pixel 7')
          c.status = 'flaky'
        if (plan === 'order' && browserName === 'chromium' && device === 'Desktop')
          c.captures = [{ stepIndex: 2, name: '', path: 'full.png', kind: 'step' }]
        if (plan === 'order' && device === 'iPhone 13')
          c.captures = [{ stepIndex: 2, name: '', path: 'phone.png', kind: 'step' }]
        if (plan === 'search' && device === 'iPhone 13')
          c.captures = [
            { stepIndex: 1, name: '', path: 'phone.webp', kind: 'step' },
            { stepIndex: 2, name: 'Whole page', path: 'broken.webp' },
          ]
        cells.push(c)
      }
  const result: RunResult = {
    version: 1,
    id: ID,
    startedAt: '2026-12-02T09:12:00.000Z',
    finishedAt: '2026-12-02T09:15:41.000Z',
    projectName: 'Boutique Martin',
    baseUrl: 'https://preprod.boutique-martin.example.com/collections/autumn?preview=1',
    plans: ['order', 'login', 'search'].map((slug) => ({ slug, name: `Plan ${slug}`, steps })),
    cells,
    summary: { passed: 24, failed: 2, flaky: 1, notRun: 0, notApplicable: 0, ok: false },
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

test('WebP captures show in the web page, phones side by side, and print in the PDF', () => {
  expect(html).toContain('data:image/webp')
  expect(html).toMatch(/<figure class="shot phone"><img src="data:image\/webp/)
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-')
})

test('the PDF is a few A4 pages', () => {
  expect(pdf.subarray(0, 4).toString()).toBe('%PDF')
  const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g)?.length ?? 0
  expect(pages).toBeGreaterThanOrEqual(4) // the cover and one per plan
  expect(pages).toBeLessThanOrEqual(20)
})

test('the page fits A4 width, no picture is taller than a page, each failure block fits one', async () => {
  const page = await browser.newPage({ viewport: { width: A4_CONTENT_PX, height: 1000 } })
  await page.emulateMedia({ media: 'print' })
  await page.setContent(html, { waitUntil: 'load' })
  const m = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    imgs: [...document.images].map((i) => i.getBoundingClientRect().height),
    tables: [...document.querySelectorAll('table')].map((t) => t.getBoundingClientRect().width),
    fails: [...document.querySelectorAll('.fail')].map((f) => f.getBoundingClientRect().height),
  }))
  expect(m.fails).toHaveLength(3)
  for (const h of m.fails) expect(h).toBeLessThanOrEqual(A4_HEIGHT_PX) // a failure block always fits one page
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
