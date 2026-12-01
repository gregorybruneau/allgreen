// docs/playwright-coverage.md: its summary must be what its rows say, so the score is never a guess.
import { readFile } from 'node:fs/promises'
import { expect, test } from 'vitest'

const STATUSES = ['✅', '🟡', '❌', '➖'] as const

/** The summary table as the rows of each area make it. */
function summary(doc: string): string {
  const areas = doc
    .split(/^## /m)
    .slice(1)
    .filter((s) => !s.startsWith('Summary'))
  const line = (name: string, n: number[]) => {
    const [ok = 0, part = 0, no = 0] = n
    const pct = Math.round(((ok + part / 2) / (ok + part + no)) * 100)
    return `| ${name} | ${n.join(' | ')} | ${pct} % |`
  }
  const total = [0, 0, 0, 0]
  const lines = areas.map((area) => {
    const name = area.slice(0, area.indexOf('\n')).trim()
    const cells = [...area.matchAll(/^\|[^|\n]*\|[^|\n]*\| *(\S+) *\|/gm)].map((m) => m[1])
    const n = STATUSES.map((s) => cells.filter((c) => c === s).length)
    n.forEach((v, i) => (total[i] = (total[i] ?? 0) + v))
    return line(name, n)
  })
  const [ok, part, no, out] = total as [number, number, number, number]
  const pct = Math.round(((ok + part / 2) / (ok + part + no)) * 100)
  return [
    '| Area | ✅ | 🟡 | ❌ | ➖ | Coverage |',
    '| --- | --- | --- | --- | --- | --- |',
    ...lines,
    `| **Total** | **${ok}** | **${part}** | **${no}** | **${out}** | **${pct} %** |`,
  ].join('\n')
}

test('the coverage summary matches its rows', async () => {
  const doc = await readFile(new URL('../../docs/playwright-coverage.md', import.meta.url), 'utf8')
  const shown = /<!-- coverage-summary:start -->\s*([\s\S]*?)\s*<!-- coverage-summary:end -->/.exec(
    doc,
  )?.[1]
  // every row has a known status
  const areas = doc.slice(doc.indexOf('<!-- coverage-summary:end -->'))
  const rows = [...areas.matchAll(/^\| (?!Capability|---)[^|\n]*\|[^|\n]*\| *(\S+) *\|/gm)]
  for (const [row, status] of rows) expect(STATUSES, row).toContain(status)
  // Prettier aligns the columns: compared without it
  const plain = (t: string | undefined) => t?.replace(/ +/g, ' ').replace(/-+/g, '-')
  expect(plain(shown)).toBe(plain(summary(doc)))
})

test('the README gives the same score', async () => {
  const doc = await readFile(new URL('../../docs/playwright-coverage.md', import.meta.url), 'utf8')
  const readme = await readFile(new URL('../../README.md', import.meta.url), 'utf8')
  const total = /\| \*\*Total\*\*.*\*\*(\d+) %\*\* \|/.exec(doc)?.[1]
  expect(total).toBeDefined()
  expect(readme).toContain(`Allgreen covers ${total} % of what Playwright lets a test do`)
})

test('the documentation site gives the same score, in every language', async () => {
  const doc = await readFile(new URL('../../docs/playwright-coverage.md', import.meta.url), 'utf8')
  const total = /\| \*\*Total\*\*.*\*\*(\d+) %\*\* \|/.exec(doc)?.[1]
  const site = new URL('../../site/src/content/docs/', import.meta.url)
  for (const lang of ['', 'fr/', 'de/', 'es/', 'it/'])
    for (const page of ['index.mdx', 'reference/playwright-coverage.mdx']) {
      const text = await readFile(new URL(`${lang}${page}`, site), 'utf8')
      const said = [...text.matchAll(/\*\*(\d+)(?:\s| )?%\*\*/g)].map((m) => m[1])
      expect(said, `${lang}${page}`).toEqual([total])
    }
})
