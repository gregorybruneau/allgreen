import { shownUrl } from './run.js'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { exportReport, printPdf, reportFileName, RunNotDoneError } from './report.js'
import { BrowsersMissingError, type RunResult } from './results.js'
import { fileStore } from './store.js'

const ID = '2026-12-02T13-05-00-000Z'
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==',
  'base64',
)

describe('reportFileName', () => {
  it('names the file after the project and the run start in UTC', () => {
    expect(reportFileName('Boutique Martin', '2026-12-02T13:05:07.000Z', 'pdf')).toBe(
      'Boutique-Martin-report-2026-12-02-130507.pdf',
    )
  })
  it('keeps only what every system accepts, short, never empty', () => {
    const odd = reportFileName('a/b\\c:*?"<>|', '2026-12-02T13:05:00.000Z', 'html')
    expect(odd).toMatch(/^[\p{L}\p{N}._-]+$/u)
    expect(odd).not.toMatch(/[/\\:*?"<>|]/)
    const long = reportFileName('é'.repeat(200), '2026-12-02T13:05:00.000Z', 'html')
    expect(long.length).toBeLessThan(120)
    expect(reportFileName('???', '2026-12-02T13:05:00.000Z', 'html')).toMatch(/^report-report-/)
    expect(reportFileName('CON', '2026-12-02T13:05:07.000Z', 'html')).toBe(
      'CON-report-2026-12-02-130507.html',
    )
  })
})

describe('exportReport', () => {
  async function runFolder(withResult: boolean, capture = 'cap.png') {
    const dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
    const store = fileStore(dir)
    const runDir = join(store.runsDir, ID)
    await mkdir(join(runDir, 'auth'), { recursive: true })
    await writeFile(join(runDir, 'auth', 'state.json'), 'SECRET-SESSION')
    await writeFile(join(runDir, 'cap.png'), PNG)
    if (withResult) {
      const result: RunResult = {
        version: 1,
        id: ID,
        startedAt: '2026-12-02T13:05:00.000Z',
        finishedAt: '2026-12-02T13:06:00.000Z',
        projectName: 'Shop',
        plans: [{ slug: 'home', name: 'Home', steps: [{ action: 'goto', path: '/' }] as never }],
        cells: [
          {
            plan: 'home',
            browser: 'chromium',
            device: 'Desktop',
            status: 'passed',
            durationMs: 1,
            captures: [{ stepIndex: 0, name: '', path: capture, kind: 'step' }],
          },
        ],
        summary: { passed: 1, failed: 0, flaky: 0, notRun: 0, notApplicable: 0, ok: true },
      }
      await writeFile(join(runDir, 'result.json'), JSON.stringify(result))
    }
    return { store, dir }
  }

  it('refuses a run without a result', async () => {
    const { store, dir } = await runFolder(false)
    await expect(
      exportReport(store, ID, { format: 'html', locale: 'en', to: dir }),
    ).rejects.toBeInstanceOf(RunNotDoneError)
  })
  it('writes the page with the run captures, and nothing else from the run folder', async () => {
    const { store, dir } = await runFolder(true)
    const { file } = await exportReport(store, ID, { format: 'html', locale: 'en', to: dir })
    expect(file).toBe(join(dir, 'Shop-report-2026-12-02-130500.html'))
    const html = await readFile(file, 'utf8')
    expect(html).toContain(PNG.toString('base64'))
    expect(html).not.toContain('SECRET-SESSION')
    expect(Buffer.from(html).includes(Buffer.from('U0VDUkVULVNFU1NJT04='))).toBe(false)
  })
  it('never reads a picture outside the run folder', async () => {
    const { store, dir } = await runFolder(true, '../outside.png')
    await writeFile(
      join(store.runsDir, 'outside.png'),
      Buffer.concat([PNG, Buffer.from('OUTSIDE')]),
    )
    const { file } = await exportReport(store, ID, { format: 'html', locale: 'en', to: dir })
    const html = await readFile(file, 'utf8')
    expect(html).not.toContain(Buffer.concat([PNG, Buffer.from('OUTSIDE')]).toString('base64'))
    expect(html).not.toContain(PNG.toString('base64'))
  })
})

describe('printPdf', () => {
  const none = () => Promise.reject(new Error("browserType.launch: Executable doesn't exist at /x"))
  const tpl = { headerTemplate: '', footerTemplate: '' }
  it('tries the installed Chrome and Edge, then says the browsers are missing', async () => {
    const channels: unknown[] = []
    await expect(
      printPdf('', tpl, (o) => (channels.push(o?.channel), none()) as never),
    ).rejects.toBeInstanceOf(BrowsersMissingError)
    expect(channels).toEqual([undefined, 'chrome', 'msedge'])
  })
  it('waits as long as a large report needs', async () => {
    let loading: unknown
    const page = {
      setContent: (_h: string, o: unknown) => ((loading = o), Promise.resolve()),
      evaluate: () => Promise.resolve(),
      pdf: () => Promise.resolve(Buffer.from('')), // Playwright's page.pdf has no time limit
    }
    const browser = { newPage: () => Promise.resolve(page), close: () => Promise.resolve() }
    await printPdf('', tpl, () => Promise.resolve(browser) as never)
    expect(loading).toEqual({ waitUntil: 'load', timeout: 0 })
  })
  it('rethrows any other launch error', async () => {
    await expect(printPdf('', tpl, () => Promise.reject(new Error('boom')))).rejects.toThrow('boom')
  })
})

describe('shownUrl', () => {
  it('drops a name or password written in the address', () => {
    expect(shownUrl('https://bob:s3cret@preprod.example.com/shop')).toBe(
      'https://preprod.example.com/shop',
    )
    expect(shownUrl('http://localhost:3000')).toBe('http://localhost:3000/')
    expect(shownUrl('not an address')).toBe('not an address')
  })
})
