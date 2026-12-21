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

// the app's Lucide icons (circle-check, circle-x, triangle-alert, circle-minus): a status reads by shape and word, never colour alone
const ICONS: Record<Kind, string> = {
  passed: '<circle cx="12" cy="12" r="10"/><path d="m16 9l-5.5 5.5L8 12"/>',
  failed: '<circle cx="12" cy="12" r="10"/><path d="m15 9l-6 6m0-6l6 6"/>',
  flaky:
    '<path d="m21.73 18l-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4m0 4h.01"/>',
  notRun: '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/>',
  notApplicable: '',
}
const icon = (k: Kind) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`
/** The app's mark: a white check in an emerald circle. */
export const LOGO =
  '<svg class="logo" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="18" fill="#065f46"/><path d="M26 12 15 23l-5-5" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'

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

/** A picture's header says its size (PNG or WebP): taller than wide (a phone, a full page) goes two to a row. */
export function portrait(src: string): boolean {
  const m = /^data:image\/(png|webp);base64,((?:[A-Za-z0-9+/]{4}){8,10})/.exec(src)
  if (!m) return false
  const b = atob(m[2]!)
  const at = (i: number) => b.charCodeAt(i)
  const size = m[1] === 'png' ? pngSize(at) : webpSize(b, at)
  return !!size && size.width < size.height
}

const pngSize = (at: (i: number) => number) => {
  const u32 = (i: number) =>
    ((at(i) << 24) | (at(i + 1) << 16) | (at(i + 2) << 8) | at(i + 3)) >>> 0
  return { width: u32(16), height: u32(20) }
}

/** Playwright's WebP encoder always writes the extended kind (`VP8X`), whose header holds the size. */
function webpSize(b: string, at: (i: number) => number) {
  if (b.length < 30 || b.slice(0, 4) !== 'RIFF' || b.slice(8, 16) !== 'WEBPVP8X') return undefined
  return {
    width: 1 + (at(24) | (at(25) << 8) | (at(26) << 16)),
    height: 1 + (at(27) | (at(28) << 8) | (at(29) << 16)),
  }
}

/** `failuresOnly`: every plan stays in the summary, only failed, unstable or not run ones are detailed. */
export function renderReportHtml(
  model: ReportModel,
  image: Image,
  opts: { failuresOnly?: boolean } = {},
): string {
  const t = REPORT_TEXTS[model.locale]
  const title = fill(t.title, { project: model.projectName })
  const colon = model.locale === 'fr' ? '\u00a0: ' : ': ' // French puts a space before it, as the app does

  const stepText = (plan: ReportPlan, i: number) => {
    const phrase = plan.steps?.[i]
    return `${t.step} ${i + 1}${phrase ? `${colon}${phrase}` : ''}`
  }
  const figure = (path: string | undefined, alt: string, caption?: string) => {
    const src = path === undefined ? undefined : image(path)
    const cap = caption ? `<figcaption><strong>${esc(caption)}</strong></figcaption>` : ''
    if (!src)
      return `<figure class="shot missing"><p>${esc(t.screenshotMissing)}</p>${cap}</figure>`
    return `<figure class="shot${portrait(src) ? ' phone' : ''}"><img src="${esc(src)}" alt="${esc(alt)}">${cap}</figure>`
  }
  const captureText = (plan: ReportPlan, c: Capture) =>
    c.kind === 'step'
      ? fill(t.afterStep, { n: c.stepIndex + 1 }) +
        (plan.steps?.[c.stepIndex] ? `${colon}${plan.steps[c.stepIndex]}` : '')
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
    return `<table class="steps">
<colgroup><col class="n"><col>${cells.map(() => '<col class="r">').join('')}</colgroup>
<thead><tr><th scope="col" colspan="2">${esc(t.step)}</th>${head}</tr></thead>
<tbody>
${rows}
</tbody>
</table>`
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
    const label = c.column.label
    const shot = f?.screenshot
      ? `<div class="shots">${figure(f.screenshot, `${label} · ${at || word(t, c.status)}`)}</div>`
      : ''
    const looks = f?.look
      ? (
          [
            [f.look.expected, t.reference],
            [f.look.actual, t.obtained],
            [f.look.diff, t.differences],
          ] as const
        )
          .filter(([p]) => p)
          .map(([p, name]) => figure(p, `${name} · ${label}`, name))
          .join('')
      : ''
    // one block that stays on one page: the images inside are sized so that it always fits one
    // like the app's failure detail: where, the step, then why
    return `<div class="fail ${c.status}">
<p class="where st ${c.status}">${icon(c.status)}<span>${esc(`${word(t, c.status)} · ${label}`)}${f && extra ? ` · ${esc(extra)}` : ''}</span></p>
${at ? `<p class="at">${esc(at)}</p>` : ''}<p class="why">${esc(f ? f.text : extra)}</p>
${shot}${looks ? `<div class="shots looks">${looks}</div>` : ''}
</div>`
  }

  // like the app: one heading per step, a picture per browser and device under it
  const shots = (plan: ReportPlan, cells: ReportCell[]) => {
    const steps = new Map<
      string,
      { at: number; text: string; thumbs: boolean; pics: string[]; files: string[] }
    >()
    for (const c of cells)
      // the failure's own screenshot is already in its block
      for (const x of c.captures.filter((x) => x.path !== c.failure?.screenshot)) {
        const key = `${x.stepIndex}|${x.kind ?? ''}|${x.name}|${x.file ? 'file' : ''}`
        const text = x.file ? stepText(plan, x.stepIndex) : captureText(plan, x)
        // a picture at each step is many pictures: small, side by side
        const s = steps.get(key) ?? {
          at: x.stepIndex,
          text,
          thumbs: x.kind === 'step',
          pics: [],
          files: [],
        }
        steps.set(key, s)
        if (x.file)
          s.files.push(
            `<li>${esc(fill(t.downloadedFile, { name: x.name }))} <span class="muted">· ${esc(c.column.label)}</span></li>`,
          )
        else s.pics.push(figure(x.path, `${c.column.label} · ${text}`, c.column.label))
      }
    // computers on one row, phones on the next: a mixed row leaves gaps
    const byShape = (pics: string[]) =>
      [...pics].sort(
        (x, y) => +x.includes('class="shot phone"') - +y.includes('class="shot phone"'),
      )
    const groups = [...steps.values()]
      .sort((a, b) => a.at - b.at)
      .map(
        (s) => `<h4>${esc(s.text)}</h4>
${s.pics.length ? `<div class="shots${s.thumbs ? ' thumbs' : ''}">${(s.thumbs ? byShape(s.pics) : s.pics).join('')}</div>` : ''}
${s.files.length ? `<ul class="files">${s.files.join('')}</ul>` : ''}`,
      )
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
${shots(plan, opts.failuresOnly ? plan.cells.filter((c) => c.status !== 'passed') : plan.cells)}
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
  const plural = new Intl.PluralRules(model.locale)
  const counts = (
    [
      ['passed', model.summary.passed, t.countPassed],
      ['failed', model.summary.failed, t.countFailed],
      ['flaky', model.summary.flaky, t.countUnstable],
      ['notRun', model.summary.notRun, t.countNotRun],
    ] as const
  )
    .map(([, n, text]) => {
      const [one, other] = text.split(' | ')
      return `<li>${esc(fill(plural.select(n) === 'one' ? one! : (other ?? one!), { n }))}</li>`
    })
    .join('')
  const detailed = (p: ReportPlan) =>
    !opts.failuresOnly || (p.status !== 'passed' && p.status !== 'notApplicable')
  const contents = model.plans
    .map((p, i) => {
      const name = `<span class="num">${i + 1}.</span> ${esc(p.name)}`
      return `<li>${detailed(p) ? `<a href="#plan-${i + 1}">${name}</a>` : `<span class="name">${name}</span>`}${badge(t, p.status)}</li>`
    })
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
<p class="brand">${LOGO}Allgreen</p>
<h1 class="verdict ${model.ok ? 'passed' : 'failed'}">${icon(model.ok ? 'passed' : 'failed')}<span>${esc(verdict)}</span></h1>
<p class="meta">${esc(title)}<br>${esc(fill(t.runDate, { date }))} · ${esc(fill(t.duration, { duration: took }))}</p>
${model.siteUrl ? `<dl class="facts site"><div><dt>${esc(t.site)}</dt><dd>${esc(model.siteUrl)}</dd></div></dl>\n` : ''}<dl class="facts">
<div><dt>${esc(t.browsers)}</dt><dd>${esc(model.browsers.join(', '))}</dd></div>
<div><dt>${esc(t.devices)}</dt><dd>${esc(model.devices.join(', '))}</dd></div>
</dl>
<ul class="counts">${counts}</ul>
<nav aria-labelledby="contents-h">
<h2 id="contents-h">${esc(t.contents)}</h2>
<ol class="contents">
${contents}
</ol>
${opts.failuresOnly ? `<p class="na only">${esc(t.failuresOnly)}</p>` : ''}
${model.filmed ? `<p class="na only">${esc(t.filmed)}</p>` : ''}
${model.network ? `<p class="na only">${esc(t.network)}</p>` : ''}
</nav>
</header>
${model.plans.map((p, i) => (detailed(p) ? section(p, i + 1) : '')).join('\n')}
</main>
</body>
</html>
`
}

// the app's look: Tailwind's sans stack and stone neutrals, Nuxt UI's status colours at their 800 shade (AA on white)
const STYLE = `
@page { size: A4; margin: 20mm 15mm }
:root {
  color-scheme: light;
  --text: oklch(37.4% 0.01 67.558); --highlighted: oklch(21.6% 0.006 56.043); --muted: oklch(55.3% 0.013 58.071);
  --line: oklch(92.3% 0.003 48.717); --line-strong: oklch(86.9% 0.005 56.366); --soft: oklch(98.5% 0.001 106.423);
  --passed: oklch(44.8% 0.119 151.328); --failed: oklch(44.4% 0.177 26.899);
  --flaky: oklch(47.6% 0.114 61.907); --notRun: var(--muted);
}
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact }
body {
  margin: 0; color: var(--text); background: #fff;
  font: 10pt/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", Arial, sans-serif;
}
main { display: block; max-width: 210mm; margin: 0 auto; padding: 12mm 15mm }
@media print { main { max-width: none; padding: 0 } }
h1, h2, h3, h4 { color: var(--highlighted); line-height: 1.3; letter-spacing: -0.01em; break-after: avoid }
h2 { font-size: 14pt; font-weight: 600; margin: 0 }
h3 { font-size: 12pt; font-weight: 600; margin: 9mm 0 3mm }
h4 { font-size: 10.5pt; font-weight: 500; margin: 5mm 0 2mm }
p { margin: 0 }
.num, .muted, .meta, .facts, .where { color: var(--muted) }
svg { width: 1.15em; height: 1.15em; vertical-align: -0.2em; margin-right: 0.4em; flex: none }
.passed { --k: var(--passed) }
.failed { --k: var(--failed) }
.flaky { --k: var(--flaky) }
.notRun { --k: var(--notRun) }
.st svg, .verdict { color: var(--k) }
.st { white-space: normal }

.brand { display: flex; align-items: center; gap: 2.5mm; font-size: 11pt; font-weight: 600; color: var(--highlighted); letter-spacing: -0.01em; margin: 0 0 9mm }
.brand .logo { width: 7mm; height: 7mm; margin: 0 }
h1.verdict { display: flex; align-items: center; gap: 3mm; font-size: 20pt; font-weight: 600; margin: 0 0 2mm; overflow-wrap: anywhere }
h1.verdict svg { width: 9mm; height: 9mm; margin: 0 }
.meta { margin: 0 0 1.5mm }
.facts { margin: 0 0 6mm }
.facts.site { margin-bottom: 1mm; overflow-wrap: anywhere } /* the address on its own line: proof of which site was tested */
.facts div { display: inline }
.facts div + div::before { content: " · " }
.facts dt { display: inline }
.facts dt::after { content: ": " }
:lang(fr) .facts dt::after { content: "\\a0: " }
.facts dd { display: inline; margin: 0 }
.counts { display: flex; flex-wrap: wrap; gap: 2mm; list-style: none; padding: 0; margin: 0 0 9mm }
.counts li { border: 1px solid var(--line-strong); border-radius: 1.5mm; padding: 1mm 2.5mm; font-size: 9.5pt; color: var(--text) }
nav h2 { font-size: 12pt; margin: 0 0 2mm }
.contents, .results { list-style: none; padding: 0; margin: 0; border: 1px solid var(--line); border-radius: 2mm }
.contents li, .results li { display: flex; gap: 4mm; justify-content: space-between; align-items: baseline; padding: 2.2mm 3.5mm; break-inside: avoid }
.contents li + li, .results li + li { border-top: 1px solid var(--line) }
.contents a, .contents .name { color: var(--highlighted); font-weight: 500; text-decoration: none; overflow-wrap: anywhere }
.contents .st, .plan-head .st { white-space: nowrap }
.results { margin: 3mm 0 }
.only { margin: 2mm 0 0 }
.results strong { font-weight: 500; color: var(--highlighted) }

.plan { margin-top: 14mm; padding-top: 10mm; border-top: 1px solid var(--line); break-before: page }
@media print { .plan { margin-top: 0; padding-top: 0; border-top: 0 } }
.plan-head { display: flex; gap: 4mm; justify-content: space-between; align-items: baseline; margin-bottom: 5mm; break-after: avoid }
.plan-head h2 { overflow-wrap: anywhere }
.na { color: var(--muted); margin: 0 0 3mm }

/* like the app's run table: a light rounded frame, a light header row, rows split by thin lines */
table.steps { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; margin: 0 0 5mm; font-size: 9pt; border: 1px solid var(--line); border-radius: 2mm }
thead { display: table-header-group }
tr { break-inside: avoid }
col.n { width: 9mm }
col.r { width: 31mm } /* the step column takes what is left */
th, td { padding: 2mm; text-align: left; vertical-align: top; overflow-wrap: anywhere; hyphens: manual }
tbody td, tbody th { border-top: 1px solid var(--line) }
thead th { font-weight: 500; color: var(--highlighted); vertical-align: bottom; background: var(--soft) }
thead th:first-child { border-top-left-radius: 2mm }
thead th:last-child { border-top-right-radius: 2mm }
/* names and status words never break mid-word nor hyphenate: they wrap at spaces only */
thead th:not(:first-child), td.o { padding-left: 1.4mm; padding-right: 1.2mm; overflow-wrap: normal; hyphens: manual }
thead th .st { display: block; margin-top: 1mm; font-weight: 400; color: var(--text) }
tbody th { font-weight: 400 }
td.n { color: var(--muted); text-align: right; padding-right: 2.5mm; font-variant-numeric: tabular-nums }
/* a failed or unstable step stands out as the app's soft button does */
td.o .st.failed, td.o .st.flaky { display: inline-block; margin: -0.6mm -1mm; padding: 0.6mm 1.5mm 0.6mm 1mm; border-radius: 1.2mm; color: var(--k); font-weight: 500; background: color-mix(in oklch, var(--k) 10%, #fff) }

/* each failure in its own frame, like the app's cards, with its images inside; sized so the whole block fits a page */
.fail { break-inside: avoid; page-break-inside: avoid; margin: 6mm 0; padding: 3.5mm 4mm; border: 1px solid var(--k); border-radius: 2mm; background: color-mix(in oklch, var(--k) 3%, #fff) }
.fail .where { display: flex; align-items: flex-start; font-weight: 500; color: var(--k) }
.fail .where svg { margin-top: 0.2em }
.fail .at { font-weight: 500; color: var(--highlighted); margin: 1mm 0 0.5mm; overflow-wrap: anywhere }
.fail .why { overflow-wrap: anywhere }
.fail .shots { margin: 3mm 0 0 }
.fail .shot, .fail .shot.phone { width: auto; max-width: 100%; margin: 0 }
.fail .shot img { max-height: 75mm; margin: 0; background: #fff }
/* reference, obtained, differences side by side */
.fail .looks { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 3mm }
.fail .looks .shot img { max-height: 60mm }

.shots { margin: 2mm 0; orphans: 1; widows: 1 } /* each row of images is a line: let a lone one start or end a page */
.shot { display: inline-block; vertical-align: top; width: 100%; margin: 0 0 5mm; break-inside: avoid; page-break-inside: avoid }
.shot.phone { width: 32% } /* three to a row, as the app shows them */
.shot.phone:not(:nth-child(3n of .phone)) { margin-right: 2% }
/* short enough that the headings above an image still fit on its page */
.shot img { display: block; max-width: 100%; max-height: 195mm; width: auto; height: auto; object-fit: contain; margin: 0 auto; border: 1px solid var(--line); border-radius: 1.5mm }
.shot figcaption { font-size: 9pt; color: var(--muted); margin-top: 1.5mm; overflow-wrap: anywhere }
.shot figcaption strong { color: var(--text); font-weight: 500 }
.shot.missing p { padding: 6mm 4mm; text-align: center; color: var(--muted); background: var(--soft); border: 1px dashed var(--line-strong); border-radius: 1.5mm }
/* a picture at each step: three computers or five phones to a row */
.thumbs { display: flex; flex-wrap: wrap; gap: 3mm; align-items: flex-start }
.thumbs .shot { width: calc((100% - 6mm) / 3); margin: 0 }
.thumbs .shot.phone { width: calc((100% - 12mm) / 5); margin: 0 }
.thumbs .shot img { max-height: 60mm }
.thumbs .shot figcaption { font-size: 8pt }
.files { margin: 2mm 0; padding-left: 5mm }
.files li { overflow-wrap: anywhere }
`
