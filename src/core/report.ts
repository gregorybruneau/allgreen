import { mkdir, readFile } from 'node:fs/promises'
import { join, resolve, sep } from 'node:path'
import { chromium } from '@playwright/test'
import { writeFileAtomic } from './atomic.js'
import type { Locale } from './locales.js'
import { LOGO, renderReportHtml } from './report-html.js'
import { REPORT_TEXTS, fill, reportModel } from './report-model.js'
import { BrowsersMissingError } from './results.js'
import { readRun, runFiles } from './runs-history.js'
import type { ProjectStore } from './store.js'

export type ReportFormat = 'html' | 'pdf'

/** The run has no result yet: it is still going, or was interrupted. */
export class RunNotDoneError extends Error {
  constructor() {
    super('This run has no result yet')
  }
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** `<project>-report-<UTC date>-<hhmmss>.<ext>`: letters and digits of any language, nothing a file system refuses, under 120 characters. */
export function reportFileName(projectName: string, startedAt: string, format: ReportFormat) {
  const project =
    projectName
      .normalize('NFC')
      .replace(/[^\p{L}\p{N}._-]+/gu, '-')
      .replace(/^[-.]+|[-.]+$/g, '')
      .slice(0, 60)
      .replace(/-+$/, '') || 'report'
  const d = new Date(startedAt).toISOString()
  return `${project}-report-${d.slice(0, 10)}-${d.slice(11, 19).replaceAll(':', '')}.${format}`
}

const missing = (e: unknown) => e instanceof Error && e.message.includes("Executable doesn't exist")

/** Prints a report page to A4 with Chromium; the header and footer are small HTML templates. */
export async function printPdf(
  html: string,
  opts: { headerTemplate: string; footerTemplate: string },
  launch: typeof chromium.launch = (o) => chromium.launch(o), // a test seam
): Promise<Buffer> {
  let browser
  for (const channel of [undefined, 'chrome', 'msedge']) {
    try {
      browser = await launch({ headless: true, handleSIGINT: false, channel })
      break
    } catch (e) {
      if (!missing(e)) throw e
    }
  }
  if (!browser) throw new BrowsersMissingError(['chromium'])
  try {
    const page = await browser.newPage()
    // no time limit: a large run with a picture at each step takes long to load (page.pdf has none in Playwright)
    await page.setContent(html, { waitUntil: 'load', timeout: 0 })
    // a PDF keeps a JPEG as it is but re-packs a WebP's pixels without loss, which then weighs more
    await page.evaluate(async () => {
      for (const img of document.querySelectorAll<HTMLImageElement>(
        'img[src^="data:image/webp"]',
      )) {
        const canvas = Object.assign(document.createElement('canvas'), {
          width: img.naturalWidth,
          height: img.naturalHeight,
        })
        canvas.getContext('2d')?.drawImage(img, 0, 0)
        // too large for a canvas (a very long full-page capture): it stays as it is
        const jpeg = canvas.toDataURL('image/jpeg', 0.8)
        if (!jpeg.startsWith('data:image/jpeg')) continue
        const before = img.src
        img.src = jpeg
        await img.decode().catch(() => (img.src = before))
      }
    })
    // the page's own @page rule sets A4 and its margins; the header and footer live inside them
    return await page.pdf({
      preferCSSPageSize: true,
      printBackground: true,
      displayHeaderFooter: true,
      ...opts,
    })
  } finally {
    await browser.close()
  }
}

/** Writes the report of a finished run into the folder `to`. */
export async function exportReport(
  store: Pick<ProjectStore, 'runsDir'>,
  runId: string,
  opts: { format: ReportFormat; locale: Locale; to: string; failuresOnly?: boolean },
): Promise<{ file: string }> {
  const result = await readRun(store, runId).catch((e: NodeJS.ErrnoException) => {
    throw e.code === 'ENOENT' ? new RunNotDoneError() : e
  })
  // only the run's own pictures: never its session state, traces or videos
  const runDir = resolve(store.runsDir, runId)
  const allowed = new Set(
    runFiles(result).filter(
      (f) => /\.(png|webp)$/i.test(f) && resolve(runDir, f).startsWith(runDir + sep), // a tampered result must not reach outside the run
    ),
  )
  const images = new Map<string, string>()
  for (const path of allowed) {
    try {
      const data = await readFile(join(runDir, path))
      const type = /\.webp$/i.test(path) ? 'webp' : 'png'
      images.set(path, `data:image/${type};base64,${data.toString('base64')}`)
    } catch {
      // a missing capture shows as "no longer available"
    }
  }
  const model = reportModel(result, opts.locale)
  const html = renderReportHtml(model, (p) => images.get(p), {
    failuresOnly: opts.failuresOnly,
  })
  await mkdir(opts.to, { recursive: true })
  const file = join(opts.to, reportFileName(result.projectName, result.startedAt, opts.format))
  if (opts.format === 'html') {
    await writeFileAtomic(file, html)
    return { file }
  }
  const t = REPORT_TEXTS[opts.locale]
  const date = new Intl.DateTimeFormat(opts.locale, {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(result.startedAt))
  // the templates inherit nothing from the page: the app's font and muted stone set here
  const style =
    "style=\"font: 8px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', 'Noto Sans', Arial, sans-serif; width: 100%; margin: 0 15mm; color: #78716c; display: flex; align-items: center; gap: 5px;"
  const pdf = await printPdf(html, {
    headerTemplate: `<div ${style}">${LOGO.replace('class="logo"', 'width="10" height="10"')}<span>Allgreen</span><span>·</span><span>${escapeHtml(result.projectName)}</span><span>·</span><span>${escapeHtml(date)}</span></div>`,
    footerTemplate: `<div ${style} justify-content: flex-end;"><span>${escapeHtml(
      fill(t.page, { page: '@@p', pages: '@@n' }),
    )
      .replace('@@p', '<span class="pageNumber"></span>')
      .replace('@@n', '<span class="totalPages"></span>')}</span></div>`, // one item: no flex gaps between the words
  })
  await writeFileAtomic(file, pdf)
  return { file }
}
