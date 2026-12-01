import type { Failure, FailureCode } from '../failures.js'

type Texts = Record<FailureCode, (p: Failure['params']) => string>

/** The state checks' sentences: "n’est pas activé", or with `not` "est toujours activé". */
function states(p: Failure['params']): Record<string, string | false> {
  const w = p.what
  const out: Record<string, string | false> = {}
  for (const [check, state] of Object.entries({
    expectAttached: 'dans la page',
    expectEnabled: 'activé',
    expectDisabled: 'désactivé',
    expectChecked: 'coché',
    expectEditable: 'modifiable',
    expectEmpty: 'vide',
    expectInViewport: 'à l’écran sans défiler',
  }))
    out[check] =
      !!w &&
      (p.not
        ? `«\u00a0${w}\u00a0» est toujours ${state}.`
        : `«\u00a0${w}\u00a0» n’est pas ${state}.`)
  out.expectFocused =
    !!w &&
    (p.not ? `«\u00a0${w}\u00a0» a toujours le focus.` : `«\u00a0${w}\u00a0» n’a pas le focus.`)
  return out
}

/** A share (0..1) as a percentage: one decimal at most, comma and space. */
const percent = (share: number): string =>
  `${String(Math.round(share * 1000) / 10).replace('.', ',')}\u00a0%`

export const texts: Texts = {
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
      ...states(p),
    })[String(p.check)] ||
    'La vérification n’est pas passée\u00a0: la page n’est pas dans l’état attendu.',
  lookChanged: (p) =>
    p.changed === undefined
      ? 'L’apparence a changé.'
      : `L’apparence a changé\u00a0: ${percent(Number(p.changed))} de la zone est différente.`,
  lookUnstable: () =>
    'La page n’a pas cessé de bouger\u00a0: ajoutez les zones qui changent aux zones à ignorer.',
  lookSize: (p) => `La taille n’est plus la même\u00a0: ${p.received} au lieu de ${p.expected}.`,
  siteUnreachable: (p) =>
    `Le site est injoignable à ${p.url}\u00a0: vérifiez qu’il tourne et que l’adresse est la bonne.`,
  timeout: () => 'L’étape a pris trop de temps et a été arrêtée.',
  stillShown: () => 'L’élément était toujours affiché à la fin du délai.',
  noDownload: () => 'Le clic n’a pas téléchargé de fichier.',
  browserNotInstalled: (p) =>
    `${p.browser} n’est pas installé sur cet ordinateur\u00a0: installez-le, ou choisissez Chromium dans les réglages du projet.`,
  pageError: (p) => `La page a eu une erreur\u00a0: «\u00a0${p.message}\u00a0».`,
  noTab: () => 'Le clic n’a pas ouvert de nouvel onglet.',
  downloadName: (p) =>
    `Le fichier téléchargé s’appelle «\u00a0${p.received}\u00a0», sans «\u00a0${p.expected}\u00a0» dans son nom.`,
  badCode: () =>
    'Le code de l’élément dans la page n’est pas valide\u00a0: vérifiez-le, ou reconnaissez l’élément autrement.',
  unknown: () => 'L’étape a échoué sur une erreur inattendue (détails ci-dessous).',
}
