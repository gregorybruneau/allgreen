import {
  REPORT_TEXTS,
  fill,
  type ReportCell,
  type ReportModel,
  type ReportPlan,
  type ReportTexts,
} from './report-model.js'
import type { Capture, CellStatus } from './results.js'

type Kind = CellStatus // a step outcome is one of these too
type Image = (path: string) => string | undefined

const ESC: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]!)

// distinct shapes, so a status reads without colour and prints the same with backgrounds off
const ICONS: Record<Kind, string> = {
  passed:
    '<circle cx="8" cy="8" r="8"/><path d="M4.6 8.3l2.2 2.2 4.6-4.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  failed:
    '<rect x=".5" y=".5" width="15" height="15" rx="3"/><path d="M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
  flaky:
    '<path d="M8 1 15.4 14.5H.6z" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/><path d="M8 5.8v3.8" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="8" cy="12" r="1" fill="#fff"/>',
  notRun:
    '<circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 8h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  notApplicable: '',
}
const icon = (k: Kind) =>
  `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${ICONS[k]}</svg>`

const word = (t: ReportTexts, k: Kind) =>
  ({ passed: t.passed, failed: t.failed, flaky: t.unstable, notRun: t.notRun, notApplicable: '' })[
    k
  ]
/** Icon and word, never colour alone; nothing for a plan none of the run's browsers and devices ran. */
const badge = (t: ReportTexts, k: Kind) =>
  k === 'notApplicable' ? '' : `<span class="st ${k}">${icon(k)}${esc(word(t, k))}</span>`

function duration(ms: number, locale: string): string {
  const s = Math.max(0, Math.round(ms / 1000))
  const parts: [number, string][] = [
    [Math.floor(s / 3600), 'hour'],
    [Math.floor((s % 3600) / 60), 'minute'],
    [s % 60, 'second'],
  ]
  const shown = parts.filter(([n]) => n > 0)
  return (shown.length ? shown : parts.slice(2))
    .map(([n, unit]) =>
      new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'long' }).format(n),
    )
    .join(' ')
}

/** A PNG's header says its size: taller than wide (a phone, a full page) goes two to a row. */
function portrait(src: string): boolean {
  const head = /^data:image\/png;base64,([A-Za-z0-9+/]{32})/.exec(src)?.[1]
  if (!head) return false
  const b = atob(head)
  const u32 = (at: number) =>
    ((b.charCodeAt(at) << 24) |
      (b.charCodeAt(at + 1) << 16) |
      (b.charCodeAt(at + 2) << 8) |
      b.charCodeAt(at + 3)) >>>
    0
  return u32(16) < u32(20)
}

export function renderReportHtml(model: ReportModel, image: Image): string {
  const t = REPORT_TEXTS[model.locale]
  const title = fill(t.title, { project: model.projectName })
  let legendShown = false

  const stepText = (plan: ReportPlan, i: number) => {
    const phrase = plan.steps?.[i]
    return `${t.step} ${i + 1}${phrase ? `: ${phrase}` : ''}`
  }
  const figure = (path: string | undefined, label: string, text: string) => {
    const src = path === undefined ? undefined : image(path)
    const caption = `<figcaption><strong>${esc(label)}</strong> · ${esc(text)}</figcaption>`
    if (!src)
      return `<figure class="shot missing"><p>${esc(t.screenshotMissing)}</p>${caption}</figure>`
    return `<figure class="shot${portrait(src) ? ' phone' : ''}"><img src="${esc(src)}" alt="${esc(`${label} · ${text}`)}">${caption}</figure>`
  }
  const captureText = (plan: ReportPlan, c: Capture) =>
    c.kind === 'step'
      ? fill(t.afterStep, { n: c.stepIndex + 1 }) +
        (plan.steps?.[c.stepIndex] ? `: ${plan.steps[c.stepIndex]}` : '')
      : stepText(plan, c.stepIndex)

  const table = (plan: ReportPlan, group: number[]) => {
    const cells = group.map((i) => plan.cells[i]!)
    // the step column narrows as result columns are added; all of it stays within the page
    // browser over device: a name breaks only between words, never mid-word
    const label = (c: ReportCell) => c.column.label.split(' · ').map(esc).join('<br>')
    const head = cells.map((c) => `<th scope="col">${label(c)}${badge(t, c.status)}</th>`).join('')
    const rows = (plan.steps ?? [])
      .map(
        (s, i) =>
          `<tr><td class="n">${i + 1}</td><th scope="row">${esc(s)}</th>${cells
            .map((c) => `<td class="o ${c.outcomes[i]}">${badge(t, c.outcomes[i]!)}</td>`)
            .join('')}</tr>`,
      )
      .join('\n')
    const legend = legendShown
      ? ''
      : `<p class="legend"><span>${esc(t.legend)}</span>${(
          ['passed', 'failed', 'notRun', 'flaky'] as const
        )
          .map((k) => badge(t, k))
          .join('')}</p>`
    legendShown = true
    return `<table class="steps">
<colgroup><col class="n"><col>${cells.map(() => '<col class="r">').join('')}</colgroup>
<thead><tr><th scope="col" colspan="2">${esc(t.step)}</th>${head}</tr></thead>
<tbody>
${rows}
</tbody>
</table>
${legend}`
  }

  const note = (plan: ReportPlan, c: ReportCell) => {
    const f = c.failure
    if (!f && c.status !== 'flaky') return ''
    const extra = c.repeats
      ? fill(t.passedNOfM, c.repeats)
      : c.status === 'flaky'
        ? t.passedSecondTry
        : ''
    const at = f && f.stepIndex !== null ? stepText(plan, f.stepIndex) : ''
    const look = f?.look
    const figures = [
      f?.screenshot && figure(f.screenshot, c.column.label, at || word(t, c.status)),
      ...(look
        ? (
            [
              [look.expected, t.reference],
              [look.actual, t.obtained],
              [look.diff, t.differences],
            ] as const
          )
            .filter(([p]) => p)
            .map(([p, name]) => figure(p, c.column.label, name))
        : []),
    ].filter(Boolean)
    // images stay out of the unbreakable block: with them inside, a tall one would leave a blank page
    return `<div class="note ${c.status}">
<p class="note-head">${badge(t, c.status)} <strong>${esc(c.column.label)}</strong>${extra ? ` · ${esc(extra)}` : ''}</p>
${at ? `<p class="at">${esc(at)}</p>` : ''}${f ? `<p>${esc(f.text)}</p>` : ''}
</div>
${figures.length ? `<div class="shots">${figures.join('')}</div>` : ''}`
  }

  const shots = (plan: ReportPlan) => {
    const groups = plan.cells
      .filter((c) => c.captures.length)
      .map((c) => {
        const pics = c.captures.filter((x) => !x.file)
        const files = c.captures.filter((x) => x.file)
        return `<h4>${esc(c.column.label)}</h4>
${pics.length ? `<div class="shots">${pics.map((x) => figure(x.path, c.column.label, captureText(plan, x))).join('')}</div>` : ''}
${files.length ? `<ul class="files">${files.map((x) => `<li>${esc(fill(t.downloadedFile, { name: x.name }))} <span class="muted">· ${esc(stepText(plan, x.stepIndex))}</span></li>`).join('')}</ul>` : ''}`
      })
    return groups.length ? `<h3>${esc(t.screenshots)}</h3>\n${groups.join('\n')}` : ''
  }

  const section = (plan: ReportPlan, n: number) => {
    const id = `plan-${n}`
    const head = `<div class="plan-head"><h2 id="${id}-h"><span class="num">${n}.</span> ${esc(plan.name)}</h2>${badge(t, plan.status)}</div>`
    if (!plan.cells.length)
      return `<section class="plan" id="${id}" aria-labelledby="${id}-h">${head}<p class="na">${esc(t.notApplicable)}</p></section>`
    const body = plan.steps?.length
      ? plan.columnGroups.map((g) => table(plan, g)).join('\n')
      : `<p class="na">${esc(plan.steps ? t.noSteps : t.stepsNotRecorded)}</p>
<ul class="results">${plan.cells.map((c) => `<li><strong>${esc(c.column.label)}</strong>${badge(t, c.status)}</li>`).join('')}</ul>`
    return `<section class="plan" id="${id}" aria-labelledby="${id}-h">
${head}
${body}
${plan.cells.map((c) => note(plan, c)).join('\n')}
${shots(plan)}
</section>`
  }

  const verdict = model.ok
    ? t.verdictOk
    : fill(model.failedPlans === 1 ? t.verdictKoOne : t.verdictKoMany, {
        failed: model.failedPlans,
        total: model.totalPlans,
      })
  const date = new Intl.DateTimeFormat(model.locale, {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(model.startedAt))
  const took = duration(Date.parse(model.finishedAt) - Date.parse(model.startedAt), model.locale)
  const counts = (
    [
      ['passed', model.summary.passed, t.countPassed],
      ['failed', model.summary.failed, t.countFailed],
      ['flaky', model.summary.flaky, t.countUnstable],
      ['notRun', model.summary.notRun, t.countNotRun],
    ] as const
  )
    .map(
      ([k, n, label]) =>
        `<li class="${k}"><span class="count">${n}</span><span class="st ${k}">${icon(k)}${esc(label)}</span></li>`,
    )
    .join('')
  const contents = model.plans
    .map(
      (p, i) =>
        `<li><a href="#plan-${i + 1}"><span class="num">${i + 1}.</span> ${esc(p.name)}</a>${badge(t, p.status)}</li>`,
    )
    .join('\n')

  return `<!doctype html>
<html lang="${model.locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>${STYLE}</style>
</head>
<body>
<main>
<header class="cover">
<h1>${esc(title)}</h1>
<p class="meta">${esc(fill(t.runDate, { date }))} · ${esc(fill(t.duration, { duration: took }))}</p>
<p class="verdict ${model.ok ? 'passed' : 'failed'}">${icon(model.ok ? 'passed' : 'failed')}<strong>${esc(verdict)}</strong></p>
<dl class="facts">
<div><dt>${esc(t.browsers)}</dt><dd>${esc(model.browsers.join(', '))}</dd></div>
<div><dt>${esc(t.devices)}</dt><dd>${esc(model.devices.join(', '))}</dd></div>
</dl>
<ul class="counts">${counts}</ul>
<nav aria-labelledby="contents-h">
<h2 id="contents-h">${esc(t.contents)}</h2>
<ol class="contents">
${contents}
</ol>
</nav>
</header>
${model.plans.map((p, i) => section(p, i + 1)).join('\n')}
</main>
</body>
</html>
`
}

const STYLE = `
@page { size: A4; margin: 20mm 15mm }
:root {
  color-scheme: light;
  --ink: #1b1f24; --muted: #545d68; --line: #d4d9df; --soft: #f5f6f8;
  --passed: #1a7f37; --failed: #b42318; --flaky: #8a4b00; --notRun: #545d68;
  --passed-bg: #e9f6ec; --failed-bg: #fdeceb; --flaky-bg: #fdf3e3; --notRun-bg: #f1f2f4;
}
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact }
html { background: #e9ebee }
body {
  margin: 0; color: var(--ink); background: #e9ebee;
  font: 10.5pt/1.45 system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}
main { display: block; background: #fff; max-width: 210mm; margin: 8mm auto; padding: 18mm 15mm; box-shadow: 0 1px 4px rgb(0 0 0 / 0.18) }
@media print {
  html, body { background: #fff }
  main { max-width: none; margin: 0; padding: 0; box-shadow: none }
}
h1, h2, h3, h4 { line-height: 1.25; break-after: avoid }
h1 { font-size: 22pt; font-weight: 700; margin: 0 0 2mm; letter-spacing: -0.01em; overflow-wrap: anywhere }
h2 { font-size: 15pt; font-weight: 650; margin: 0 }
h3 { font-size: 12pt; font-weight: 650; margin: 8mm 0 3mm }
h4 { font-size: 10pt; font-weight: 600; margin: 5mm 0 2mm; color: var(--muted) }
.num { color: var(--muted); font-weight: 500 }
.muted, .meta { color: var(--muted) }
.meta { margin: 0 0 7mm }
svg { width: 1.05em; height: 1.05em; vertical-align: -0.17em; margin-right: 0.35em; flex: none }
.st { font-weight: 600; white-space: normal }
.passed { --k: var(--passed); --k-bg: var(--passed-bg) }
.failed { --k: var(--failed); --k-bg: var(--failed-bg) }
.flaky { --k: var(--flaky); --k-bg: var(--flaky-bg) }
.notRun { --k: var(--notRun); --k-bg: var(--notRun-bg) }
.st, .verdict { color: var(--k) }

.verdict { font-size: 16pt; margin: 0 0 7mm; padding: 4.5mm 6mm; background: var(--k-bg); border: 1px solid var(--k); border-left-width: 6px; border-radius: 2mm }
.verdict svg { width: 1.2em; height: 1.2em; vertical-align: -0.22em; margin-right: 0.45em }
.facts { display: grid; grid-template-columns: max-content 1fr; gap: 1.5mm 6mm; margin: 0 0 6mm }
.facts div { display: contents }
.facts dt { font-weight: 600 }
.facts dd { margin: 0 }
.counts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; list-style: none; padding: 0; margin: 0 0 9mm }
.counts li { border: 1px solid var(--line); border-top: 3px solid var(--k); border-radius: 1.5mm; padding: 3mm 3.5mm; font-size: 9.5pt }
.counts .count { display: block; font-size: 20pt; font-weight: 700; line-height: 1.1; color: var(--ink); font-variant-numeric: tabular-nums }
nav h2 { font-size: 12pt; margin: 0 0 2mm }
.contents { list-style: none; padding: 0; margin: 0 }
.contents li { display: flex; gap: 4mm; justify-content: space-between; align-items: baseline; padding: 1.6mm 0; border-bottom: 1px solid var(--line); break-inside: avoid }
.contents a { color: var(--ink); text-decoration: none; overflow-wrap: anywhere }
.contents .st { font-size: 9pt; white-space: nowrap }

.plan { margin-top: 14mm; padding-top: 10mm; border-top: 2px solid var(--ink); break-before: page }
@media print { .plan { margin-top: 0; padding-top: 0; border-top: 0 } }
.plan-head { display: flex; gap: 4mm; justify-content: space-between; align-items: baseline; margin-bottom: 5mm; break-after: avoid }
.plan-head h2 { overflow-wrap: anywhere }
.plan-head .st { white-space: nowrap }
.na { padding: 3mm 4mm; background: var(--soft); border-left: 4px solid var(--line) }

table.steps { width: 100%; border-collapse: collapse; table-layout: fixed; margin: 0 0 2mm; font-size: 9.5pt }
thead { display: table-header-group }
tr { break-inside: avoid }
col.n { width: 9mm }
col.r { width: 31mm } /* the step column takes what is left */
th, td { padding: 1.8mm 1.8mm; text-align: left; vertical-align: top; overflow-wrap: anywhere; hyphens: manual; border-bottom: 1px solid var(--line) }
thead th { font-size: 8.5pt; font-weight: 600; vertical-align: bottom; border-bottom: 1.5px solid var(--ink); background: var(--soft) }
/* names and status words never break mid-word nor hyphenate: they wrap at spaces only */
thead th:not(:first-child), td.o { font-size: 8pt; padding-left: 1.4mm; padding-right: 1.2mm; overflow-wrap: normal; hyphens: manual }
td.o .st, thead th .st { font-weight: 500 }
thead th .st { display: block; margin-top: 1mm }
tbody th { font-weight: 400 }
td.n { color: var(--muted); text-align: right; padding-right: 2.5mm; font-variant-numeric: tabular-nums }
td.o.failed { background: var(--failed-bg) }
.legend { display: flex; flex-wrap: wrap; gap: 1.5mm 5mm; margin: 0 0 6mm; font-size: 8.5pt; color: var(--muted) }
.legend > span:first-child { font-weight: 600 }

.note { break-inside: avoid; margin: 4mm 0; padding: 3mm 4mm; border: 1px solid var(--line); border-left: 4px solid var(--k); border-radius: 1mm }
.note p { margin: 0 0 1.5mm }
.note .at { color: var(--muted); overflow-wrap: anywhere }
.note-head .st { margin-right: 2mm }
.results { list-style: none; padding: 0; margin: 3mm 0 }
.results li { display: flex; gap: 4mm; justify-content: space-between; padding: 1.6mm 0; border-bottom: 1px solid var(--line) }

.shots { margin: 2mm 0; orphans: 1; widows: 1 } /* each row of images is a line: let a lone one start or end a page */
.shot { display: inline-block; vertical-align: top; width: 100%; margin: 0 0 4mm; break-inside: avoid; page-break-inside: avoid }
.shot.phone { width: 48% }
.shot.phone:nth-child(odd of .phone) { margin-right: 4% }
.shot img { display: block; max-width: 100%; max-height: 240mm; width: auto; height: auto; object-fit: contain; margin: 0 auto; border: 1px solid var(--line) }
.shot figcaption { font-size: 8.5pt; color: var(--muted); margin-top: 1.5mm; overflow-wrap: anywhere }
.shot figcaption strong { color: var(--ink); font-weight: 600 }
.shot.missing p { margin: 0; padding: 6mm 4mm; text-align: center; color: var(--muted); background: var(--soft); border: 1px dashed var(--muted) }
.files { margin: 2mm 0; padding-left: 5mm }
.files li { overflow-wrap: anywhere }
`
