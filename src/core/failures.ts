import type { Locale } from './phrases.js'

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

/** The state checks' sentences: "is not enabled", or with `not` "is still enabled". */
function stateTexts(locale: Locale, p: Failure['params']): Record<string, string | false> {
  const states: Record<string, [string, string]> = {
    expectAttached: ['in the page', 'dans la page'],
    expectEnabled: ['enabled', 'activé'],
    expectDisabled: ['disabled', 'désactivé'],
    expectChecked: ['checked', 'coché'],
    expectEditable: ['editable', 'modifiable'],
    expectEmpty: ['empty', 'vide'],
    expectInViewport: ['on screen without scrolling', 'à l’écran sans défiler'],
  }
  const out: Record<string, string | false> = {}
  const w = p.what
  for (const [check, [en, fr]] of Object.entries(states))
    out[check] =
      !!w &&
      (locale === 'en'
        ? p.not
          ? `“${w}” is still ${en}.`
          : `“${w}” is not ${en}.`
        : p.not
          ? `«\u00a0${w}\u00a0» est toujours ${fr}.`
          : `«\u00a0${w}\u00a0» n’est pas ${fr}.`)
  out.expectFocused =
    !!w &&
    (locale === 'en'
      ? p.not
        ? `“${w}” still has the focus.`
        : `“${w}” does not have the focus.`
      : p.not
        ? `«\u00a0${w}\u00a0» a toujours le focus.`
        : `«\u00a0${w}\u00a0» n’a pas le focus.`)
  return out
}

/** A share (0..1) as a percentage: one decimal at most, French comma and space. */
const percent = (share: number, locale: Locale): string => {
  const n = Math.round(share * 1000) / 10
  return locale === 'fr' ? `${String(n).replace('.', ',')}\u00a0%` : `${n}%`
}

const texts: Record<Locale, Record<FailureCode, (p: Failure['params']) => string>> = {
  en: {
    notFound: () => 'No element matches: check its text or its kind of element on the page.',
    ambiguous: (p) =>
      `${p.count} elements match: say which one (its position, or the area it is in).`,
    expectationFailed: (p) =>
      ({
        expectVisible: p.what && `“${p.what}” is not shown on the page.`,
        expectHidden: p.what && `“${p.what}” is still shown on the page.`,
        expectUrl:
          p.expected &&
          (p.received
            ? `The page address was ${p.received}: it does not contain ${p.expected}.`
            : `The page address does not contain ${p.expected}.`),
        expectDialog:
          p.expected &&
          (p.received
            ? `The last dialog said “${p.received}”: it does not contain “${p.expected}”.`
            : `No dialog showed, so none said “${p.expected}”.`),
        expectTitle:
          p.expected &&
          (p.received !== undefined
            ? `The page title was “${p.received}”: it does not contain “${p.expected}”.`
            : `The page title does not contain “${p.expected}”.`),
        expectValue:
          p.expected !== undefined &&
          p.received !== undefined &&
          `The field holds “${p.received}” instead of “${p.expected}”.`,
        expectText:
          p.what &&
          p.expected !== undefined &&
          (p.not
            ? `“${p.what}” still ${p.exact ? 'has exactly' : 'contains'} “${p.expected}”.`
            : p.received !== undefined
              ? p.exact
                ? `“${p.what}” shows “${p.received}” instead of “${p.expected}”.`
                : `“${p.what}” shows “${p.received}”: it does not contain “${p.expected}”.`
              : `“${p.what}” does not ${p.exact ? 'have exactly' : 'contain'} “${p.expected}”.`),
        expectCount:
          p.what &&
          (p.not
            ? `Exactly ${p.expected} elements match “${p.what}”.`
            : p.received !== undefined
              ? `${p.received} elements match “${p.what}” instead of ${p.expected}.`
              : `The number of elements matching “${p.what}” is not ${p.expected}.`),
        expectAttribute:
          p.what &&
          p.name &&
          (p.not
            ? `“${p.what}” still has its “${p.name}” attribute set to “${p.expected}”.`
            : p.received !== undefined
              ? `“${p.what}” has its “${p.name}” attribute set to “${p.received}” instead of “${p.expected}”.`
              : `“${p.what}” does not have its “${p.name}” attribute set to “${p.expected}”.`),
        ...stateTexts('en', p),
      })[String(p.check)] || 'The check did not pass: the page is not in the expected state.',
    lookChanged: (p) =>
      p.changed === undefined
        ? 'The look changed.'
        : `The look changed: ${percent(Number(p.changed), 'en')} of the area differs.`,
    lookUnstable: () => 'The page kept changing: add the areas that change to the areas to ignore.',
    lookSize: (p) => `The size is not the same: ${p.received} instead of ${p.expected}.`,
    siteUnreachable: (p) =>
      `The site cannot be reached at ${p.url}: check that it is running and the address is right.`,
    timeout: () => 'The step took too long and was stopped.',
    stillShown: () => 'The element was still shown when the time ran out.',
    noDownload: () => 'The click did not download a file.',
    pageError: (p) => `The page had an error: “${p.message}”.`,
    noTab: () => 'The click did not open a new tab.',
    downloadName: (p) =>
      `The file downloaded is named “${p.received}”, without “${p.expected}” in its name.`,
    badCode: () =>
      'The element’s code in the page is not valid: check it, or recognize the element another way.',
    unknown: () => 'The step failed with an unexpected error (details below).',
  },
  fr: {
    notFound: () =>
      'Aucun élément ne correspond\u00a0: vérifiez son texte ou son type d’élément sur la page.',
    ambiguous: (p) =>
      `${p.count} éléments correspondent\u00a0: précisez lequel (sa position, ou la zone où il se trouve).`,
    expectationFailed: (p) =>
      ({
        expectVisible: p.what && `«\u00a0${p.what}\u00a0» n’est pas affiché sur la page.`,
        expectHidden: p.what && `«\u00a0${p.what}\u00a0» est toujours affiché sur la page.`,
        expectUrl:
          p.expected &&
          (p.received
            ? `L’adresse de la page était ${p.received}\u00a0: elle ne contient pas ${p.expected}.`
            : `L’adresse de la page ne contient pas ${p.expected}.`),
        expectDialog:
          p.expected &&
          (p.received
            ? `La dernière boîte de dialogue disait «\u00a0${p.received}\u00a0»\u00a0: cela ne contient pas «\u00a0${p.expected}\u00a0».`
            : `Aucune boîte de dialogue ne s’est affichée, donc aucune ne disait «\u00a0${p.expected}\u00a0».`),
        expectTitle:
          p.expected &&
          (p.received !== undefined
            ? `Le titre de la page était «\u00a0${p.received}\u00a0»\u00a0: il ne contient pas «\u00a0${p.expected}\u00a0».`
            : `Le titre de la page ne contient pas «\u00a0${p.expected}\u00a0».`),
        expectValue:
          p.expected !== undefined &&
          p.received !== undefined &&
          `Le champ contient «\u00a0${p.received}\u00a0» au lieu de «\u00a0${p.expected}\u00a0».`,
        expectText:
          p.what &&
          p.expected !== undefined &&
          (p.not
            ? `«\u00a0${p.what}\u00a0» ${p.exact ? 'a toujours exactement' : 'contient toujours'} «\u00a0${p.expected}\u00a0».`
            : p.received !== undefined
              ? p.exact
                ? `«\u00a0${p.what}\u00a0» affiche «\u00a0${p.received}\u00a0» au lieu de «\u00a0${p.expected}\u00a0».`
                : `«\u00a0${p.what}\u00a0» affiche «\u00a0${p.received}\u00a0»\u00a0: il ne contient pas «\u00a0${p.expected}\u00a0».`
              : `«\u00a0${p.what}\u00a0» ${p.exact ? 'n’a pas exactement' : 'ne contient pas'} «\u00a0${p.expected}\u00a0».`),
        expectCount:
          p.what &&
          (p.not
            ? `Exactement ${p.expected} éléments correspondent à «\u00a0${p.what}\u00a0».`
            : p.received !== undefined
              ? `${p.received} éléments correspondent à «\u00a0${p.what}\u00a0» au lieu de ${p.expected}.`
              : `Le nombre d’éléments correspondant à «\u00a0${p.what}\u00a0» n’est pas ${p.expected}.`),
        expectAttribute:
          p.what &&
          p.name &&
          (p.not
            ? `«\u00a0${p.what}\u00a0» a toujours l’attribut «\u00a0${p.name}\u00a0» à «\u00a0${p.expected}\u00a0».`
            : p.received !== undefined
              ? `«\u00a0${p.what}\u00a0» a l’attribut «\u00a0${p.name}\u00a0» à «\u00a0${p.received}\u00a0» au lieu de «\u00a0${p.expected}\u00a0».`
              : `«\u00a0${p.what}\u00a0» n’a pas l’attribut «\u00a0${p.name}\u00a0» à «\u00a0${p.expected}\u00a0».`),
        ...stateTexts('fr', p),
      })[String(p.check)] ||
      'La vérification n’est pas passée\u00a0: la page n’est pas dans l’état attendu.',
    lookChanged: (p) =>
      p.changed === undefined
        ? 'L’apparence a changé.'
        : `L’apparence a changé\u00a0: ${percent(Number(p.changed), 'fr')} de la zone est différente.`,
    lookUnstable: () =>
      'La page n’a pas cessé de bouger\u00a0: ajoutez les zones qui changent aux zones à ignorer.',
    lookSize: (p) => `La taille n’est plus la même\u00a0: ${p.received} au lieu de ${p.expected}.`,
    siteUnreachable: (p) =>
      `Le site est injoignable à ${p.url}\u00a0: vérifiez qu’il tourne et que l’adresse est la bonne.`,
    timeout: () => 'L’étape a pris trop de temps et a été arrêtée.',
    stillShown: () => 'L’élément était toujours affiché à la fin du délai.',
    noDownload: () => 'Le clic n’a pas téléchargé de fichier.',
    pageError: (p) => `La page a eu une erreur\u00a0: «\u00a0${p.message}\u00a0».`,
    noTab: () => 'Le clic n’a pas ouvert de nouvel onglet.',
    downloadName: (p) =>
      `Le fichier téléchargé s’appelle «\u00a0${p.received}\u00a0», sans «\u00a0${p.expected}\u00a0» dans son nom.`,
    badCode: () =>
      'Le code de l’élément dans la page n’est pas valide\u00a0: vérifiez-le, ou reconnaissez l’élément autrement.',
    unknown: () => 'L’étape a échoué sur une erreur inattendue (détails ci-dessous).',
  },
}

/** Readable sentence explaining a failure. */
export function failureText(failure: Failure, locale: Locale): string {
  return texts[locale][failure.code](failure.params)
}
