import type { Locale } from './phrases.js'

/** Why a step failed, in terms a non-developer can act on. */
export type FailureCode =
  'notFound' | 'ambiguous' | 'expectationFailed' | 'siteUnreachable' | 'timeout' | 'unknown'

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
}

// Local ANSI-escape stripper: keeps this module free of node:util so the browser can import it.
const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g

/** Maps a raw Playwright error message to a failure code and its parameters. */
export function classifyFailure(raw: string): Pick<Failure, 'code' | 'params'> {
  const text = raw.replace(ANSI, '')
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
  if (/\bexpect\(\w+\)\.\w+\(/.test(text)) return { code: 'expectationFailed', params: {} }
  if (/timeout (of )?\d+ms exceeded/i.test(text))
    return {
      code: /resolved to/.test(text) || !/waiting for /.test(text) ? 'timeout' : 'notFound',
      params: {},
    }
  return { code: 'unknown', params: {} }
}

const texts: Record<Locale, Record<FailureCode, (p: Failure['params']) => string>> = {
  en: {
    notFound: () => 'No element matches this target: check its text or role on the page.',
    ambiguous: (p) =>
      `${p.count} elements match this target: say which one (its position or the region it is in).`,
    expectationFailed: (p) =>
      ({
        expectVisible: p.what && `“${p.what}” is not shown on the page.`,
        expectHidden: p.what && `“${p.what}” is still shown on the page.`,
        expectUrl:
          p.expected &&
          (p.received
            ? `The page address was ${p.received}: it does not contain ${p.expected}.`
            : `The page address does not contain ${p.expected}.`),
        expectTitle:
          p.expected &&
          (p.received !== undefined
            ? `The page title was “${p.received}”: it does not contain “${p.expected}”.`
            : `The page title does not contain “${p.expected}”.`),
        expectValue:
          p.expected !== undefined &&
          p.received !== undefined &&
          `The field holds “${p.received}” instead of “${p.expected}”.`,
      })[String(p.check)] || 'The check did not pass: the page is not in the expected state.',
    siteUnreachable: (p) =>
      `The site cannot be reached at ${p.url}: check that it is running and the address is right.`,
    timeout: () => 'The step took too long and was stopped.',
    unknown: () => 'The step failed with an unexpected error (details below).',
  },
  fr: {
    notFound: () =>
      'Aucun élément ne correspond à cette cible : vérifiez son texte ou son rôle sur la page.',
    ambiguous: (p) =>
      `${p.count} éléments correspondent à cette cible : précisez lequel (sa position ou la région où il se trouve).`,
    expectationFailed: (p) =>
      ({
        expectVisible: p.what && `«\u00a0${p.what}\u00a0» n’est pas affiché sur la page.`,
        expectHidden: p.what && `«\u00a0${p.what}\u00a0» est toujours affiché sur la page.`,
        expectUrl:
          p.expected &&
          (p.received
            ? `L’adresse de la page était ${p.received}\u00a0: elle ne contient pas ${p.expected}.`
            : `L’adresse de la page ne contient pas ${p.expected}.`),
        expectTitle:
          p.expected &&
          (p.received !== undefined
            ? `Le titre de la page était «\u00a0${p.received}\u00a0»\u00a0: il ne contient pas «\u00a0${p.expected}\u00a0».`
            : `Le titre de la page ne contient pas «\u00a0${p.expected}\u00a0».`),
        expectValue:
          p.expected !== undefined &&
          p.received !== undefined &&
          `Le champ contient «\u00a0${p.received}\u00a0» au lieu de «\u00a0${p.expected}\u00a0».`,
      })[String(p.check)] ||
      "La vérification n'est pas passée : la page n'est pas dans l'état attendu.",
    siteUnreachable: (p) =>
      `Le site est injoignable à ${p.url} : vérifiez qu'il tourne et que l'adresse est la bonne.`,
    timeout: () => "L'étape a pris trop de temps et a été arrêtée.",
    unknown: () => "L'étape a échoué sur une erreur inattendue (détails ci-dessous).",
  },
}

/** Readable sentence explaining a failure. */
export function failureText(failure: Failure, locale: Locale): string {
  return texts[locale][failure.code](failure.params)
}
