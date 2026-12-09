// `pnpm docs:og`: the docs' share pictures (og:image), one per language, in site/public/og/, from the logo and the report's screenshot.
import { mkdir, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url))
const TAGLINES = {
  en: 'Plain-language browser tests for your site. No code.',
  fr: 'Des tests de navigateur en mots simples pour votre site. Sans code.',
  de: 'Browsertests in einfachen Worten für Ihre Website. Ohne Code.',
  es: 'Pruebas de navegador en palabras sencillas para tu sitio. Sin código.',
  it: 'Test del browser in parole semplici per il tuo sito. Senza codice.',
}

const logo = await readFile(root('site/src/assets/logo.svg'), 'utf8')
// Playwright's own logo, from the installed playwright-core (Apache-2.0)
const require = createRequire(import.meta.url)
const core = require.resolve('playwright-core/package.json', {
  paths: [dirname(require.resolve('@playwright/test/package.json'))],
})
const playwright = (
  await readFile(join(dirname(core), 'lib/vite/traceViewer/playwright-logo.svg'))
).toString('base64')
await mkdir(root('site/public/og'), { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
for (const [lang, tagline] of Object.entries(TAGLINES)) {
  const shot = (await readFile(root(`site/src/assets/screens/${lang}/report-pass.png`))).toString(
    'base64',
  )
  await page.setContent(`<!doctype html><html lang="${lang}"><body style="margin:0;width:1200px;height:630px;overflow:hidden;
    background:linear-gradient(135deg,#022c22,#065f46);font-family:system-ui,'Segoe UI',Roboto,sans-serif;color:#fafaf9">
    <div style="position:absolute;left:72px;top:0;bottom:0;width:470px;display:flex;flex-direction:column;justify-content:center;gap:28px">
      <div style="display:flex;align-items:center;gap:20px"><div style="width:84px;height:84px;border-radius:50%;box-shadow:0 0 0 3px #34d399">${logo}</div>
        <span style="font-size:68px;font-weight:700;letter-spacing:-1px">Allgreen</span></div>
      <span style="align-self:flex-start;display:flex;align-items:center;gap:12px;padding:6px 18px 6px 10px;border-radius:999px;background:#fafaf9;color:#022c22;font-size:28px;font-weight:700"><img src="data:image/svg+xml;base64,${playwright}" style="height:38px">Playwright GUI</span>
      <p style="margin:0;font-size:34px;line-height:1.25;color:#d1fae5">${tagline}</p>
    </div>
    <div style="position:absolute;left:600px;top:135px;width:900px;height:360px;overflow:hidden;border-radius:14px;
      box-shadow:0 24px 60px rgba(0,0,0,.45)"><img src="data:image/png;base64,${shot}" style="width:900px;display:block"></div>
  </body></html>`)
  await page.screenshot({ path: root(`site/public/og/${lang}.png`) })
}
await browser.close()
