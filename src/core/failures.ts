import * as de from './failure-texts/de.js'
import * as en from './failure-texts/en.js'
import * as es from './failure-texts/es.js'
import * as fr from './failure-texts/fr.js'
import * as it from './failure-texts/it.js'
import type { Locale } from './locales.js'

/** Why a step failed, in terms a non-developer can act on. */
export type FailureCode =
  | 'notFound'
  | 'ambiguous'
  | 'expectationFailed'
  | 'lookChanged'
  | 'lookUnstable'
  | 'lookSize'
  | 'siteUnreachable'
  | 'timeout'
  | 'stillShown'
  | 'badCode'
  | 'noDownload'
  | 'noTab'
  | 'downloadName'
  | 'pageError'
  | 'browserNotInstalled'
  | 'unknown'

/**
 * A failed cell's diagnosis. `stepPhrase` is the failed step as it ran, in the run's language (absent in older
 * results). `screenshot`, `trace` and `video` are paths relative to the run directory.
 */
export type Failure = {
  stepIndex: number | null
  stepPhrase?: string
  code: FailureCode
  params: Record<string, string | number>
  raw: string
  screenshot?: string
  trace?: string
  video?: string
  /** A look check's images, paths relative to the run directory (`expected`: the run's own copy of the reference). */
  look?: { name: string; expected?: string; actual: string; diff?: string; previous?: string }
}

// Local ANSI-escape stripper: keeps this module free of node:util so the browser can import it.
const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g

/** Maps a raw Playwright error message to a failure code and its parameters. */
export function classifyFailure(raw: string): Pick<Failure, 'code' | 'params'> {
  const text = raw.replace(ANSI, '')
  // Chrome or Edge chosen in the project settings, not on this computer
  const channel = /Chromium distribution '(chrome|msedge)[^']*' is not found/.exec(text)
  if (channel)
    return {
      code: 'browserNotInstalled',
      params: { browser: channel[1] === 'msedge' ? 'Microsoft Edge' : 'Google Chrome' },
    }
  // first: the page's own message may contain anything, "net::ERR_" included
  const pageError = /allgreen:pageError ("(?:[^"\\]|\\.)*")/.exec(text)
  if (pageError) {
    const message = JSON.parse(pageError[1]!) as string
    // cut here, after the run hid its secrets: never half a secret
    return {
      code: 'pageError',
      params: { message: message.length > 300 ? `${message.slice(0, 300)}…` : message },
    }
  }
  const strict = /strict mode violation: .* resolved to (\d+) elements/.exec(text)
  if (strict) return { code: 'ambiguous', params: { count: Number(strict[1]) } }
  // WebKit: 'Could not connect to'/'Error resolving' captured on Linux; the rest covers its other ports, uncaptured.
  if (
    /net::ERR_|NS_ERROR_|ECONNREFUSED|Could not connect|Could not resolve host|Connection refused|Error resolving /.test(
      text,
    )
  ) {
    const url =
      /navigating to "([^"]+)"/.exec(text)?.[1] ?? / at (https?:\/\/\S+)/.exec(text)?.[1] ?? ''
    return { code: 'siteUnreachable', params: { url } }
  }
  if (/\.toHaveScreenshot\(/.test(text)) {
    if (/stable screenshots/i.test(text)) return { code: 'lookUnstable', params: {} }
    const size = /Expected an image (\d+)px by (\d+)px, received (\d+)px by (\d+)px/.exec(text)
    if (size)
      return {
        code: 'lookSize',
        params: { expected: `${size[1]}×${size[2]}`, received: `${size[3]}×${size[4]}` },
      }
    const pixels = /(\d+) pixels \(ratio/.exec(text)
    return { code: 'lookChanged', params: pixels ? { pixels: Number(pixels[1]) } : {} }
  }
  if (/\bexpect\(\w+\)(\.not)?\.\w+\(/.test(text)) return { code: 'expectationFailed', params: {} }
  if (/while waiting for event "download"/.test(text)) return { code: 'noDownload', params: {} }
  if (/while waiting for event "(page|popup)"/.test(text)) return { code: 'noTab', params: {} }
  const name = /allgreen:downloadName (\{.*\})/.exec(text)
  if (name) {
    const { expected, received } = JSON.parse(name[1]!) as { expected: string; received: string }
    return { code: 'downloadName', params: { expected, received } }
  }
  // "Its code in the page" that Playwright cannot read
  if (/while parsing (css )?selector|Unexpected token .* selector/.test(text))
    return { code: 'badCode', params: {} }
  // "Wait until… disappears" ran out of time
  if (/locator\.waitFor: Timeout/.test(text) && /to be hidden/.test(text))
    return { code: 'stillShown', params: {} }
  if (/timeout (of )?\d+ms exceeded/i.test(text))
    return {
      code: /resolved to/.test(text) || !/waiting for /.test(text) ? 'timeout' : 'notFound',
      params: {},
    }
  return { code: 'unknown', params: {} }
}

const TEXTS: Record<Locale, Record<FailureCode, (p: Failure['params']) => string>> = {
  en: en.texts,
  fr: fr.texts,
  de: de.texts,
  es: es.texts,
  it: it.texts,
}

/** Readable sentence explaining a failure. */
export function failureText(failure: Failure, locale: Locale): string {
  return TEXTS[locale][failure.code](failure.params)
}
