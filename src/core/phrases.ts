import type { ELEMENT_STATES, Step, Target } from './schema.js'
import { secretRefName, stepValue } from './refs.js'

/** Supported phrase languages. */
export type Locale = 'en' | 'fr'

const MASK = '••••'
const quote: Record<Locale, (s: string) => string> = {
  en: (s) => `"${s}"`,
  fr: (s) => `«\u00a0${s}\u00a0»`,
}

type Gender = 'm' | 'f'
const roleFr: Record<string, [Gender, string]> = {
  button: ['m', 'bouton'],
  link: ['m', 'lien'],
  textbox: ['m', 'champ'],
  checkbox: ['f', 'case à cocher'],
  heading: ['m', 'titre'],
  region: ['f', 'région'],
  dialog: ['f', 'boîte de dialogue'],
  navigation: ['f', 'navigation'],
  list: ['f', 'liste'],
  listitem: ['m', 'élément de liste'],
  img: ['f', 'image'],
  combobox: ['f', 'liste déroulante'],
  radio: ['m', 'bouton radio'],
  tab: ['m', 'onglet'],
  main: ['f', 'zone principale'],
  form: ['m', 'formulaire'],
}

/** French definite article: elided before a vowel, otherwise by gender. */
const articleFr = (g: Gender, next: string): string =>
  /^[aeiouyéèê]/i.test(next) ? "l'" : g === 'f' ? 'la ' : 'le '

const ordinal = (n: number, l: Locale, g: Gender = 'm'): string =>
  l === 'fr'
    ? n === 1
      ? g === 'f'
        ? '1re'
        : '1er'
      : `${n}e`
    : `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`

/** Readable noun phrase for a target, e.g. `the 2nd "Add to cart" button in the "Product B" region`. */
export function targetPhrase(target: Target, locale: Locale): string {
  const q = quote[locale]
  const fr = locale === 'fr'
  let article = ''
  let gender: Gender = 'm'
  let body: string
  if (target.by === 'role') {
    const name = target.name === undefined ? '' : q(target.name)
    if (fr) {
      const [g, noun] = roleFr[target.role] ?? ['m', `élément ${target.role}`]
      gender = g
      article = articleFr(g, noun)
      body = [noun, name].filter(Boolean).join(' ')
    } else {
      article = 'the '
      body = [name, target.role].filter(Boolean).join(' ')
    }
  } else if (
    target.by === 'alt' ||
    target.by === 'title' ||
    target.by === 'testId' ||
    target.by === 'css'
  ) {
    gender = target.by === 'alt' ? 'f' : 'm'
    const noun = {
      alt: fr ? 'image' : 'image',
      title: fr ? `élément avec l’infobulle` : 'element with the tooltip',
      testId: fr ? `élément d’identifiant de test` : 'element with the test id',
      css: fr ? 'élément correspondant à' : 'element matching',
    }[target.by]
    article = fr ? articleFr(gender, noun) : 'the '
    body = `${noun} ${q(target.text)}`
  } else if (target.by === 'placeholder') {
    article = fr ? 'le ' : 'the '
    body = fr
      ? `champ avec le texte indicatif ${q(target.text)}`
      : `field with placeholder ${q(target.text)}`
  } else {
    body = q(target.text)
  }
  if (target.nth !== undefined)
    article = `${fr ? articleFr(gender, '') : 'the '}${ordinal(target.nth, locale, gender)} `
  if (target.last) article = fr ? (gender === 'f' ? 'la dernière ' : 'le dernier ') : 'the last '
  const contains =
    target.hasText === undefined
      ? ''
      : fr
        ? ` qui contient ${q(target.hasText)}`
        : ` that contains ${q(target.hasText)}`
  const base = article + body + contains
  const inArea = target.within
    ? `${base} ${fr ? 'dans' : 'in'} ${targetPhrase(target.within, locale)}`
    : base
  const f = target.frame
  if (!f) return inArea
  return fr
    ? `${inArea} dans ${'title' in f ? `le cadre intégré ${q(f.title)}` : `le ${ordinal(f.nth, locale)} cadre intégré`}`
    : `${inArea} in ${'title' in f ? `the embedded frame ${q(f.title)}` : `the ${ordinal(f.nth, locale)} embedded frame`}`
}

/** The grammatical gender of a target's French phrase (the role's noun; a quoted text reads as masculine). */
const genderOf = (target: Target): Gender =>
  target.by === 'role' ? (roleFr[target.role]?.[0] ?? 'm') : target.by === 'alt' ? 'f' : 'm'

/** A state check's phrase: "is enabled" / "est activé(e)", its opposite in plain negation. */
function statePhrase(
  action: (typeof ELEMENT_STATES)[number],
  t: string,
  g: Gender,
  not: boolean,
  locale: Locale,
): string {
  const e = g === 'f' ? 'e' : ''
  if (locale === 'fr') {
    const [yes, no] = {
      expectAttached: [`est dans la page, même caché${e}`, `n’est pas dans la page`],
      expectEnabled: [`est activé${e}`, `n’est pas activé${e}`],
      expectDisabled: [`est désactivé${e}`, `n’est pas désactivé${e}`],
      expectChecked: [`est coché${e}`, `n’est pas coché${e}`],
      expectEditable: ['est modifiable', 'n’est pas modifiable'],
      expectEmpty: ['est vide', 'n’est pas vide'],
      expectFocused: ['a le focus', 'n’a pas le focus'],
      expectInViewport: ['est à l’écran sans défiler', 'n’est pas à l’écran sans défiler'],
    }[action]
    return `Vérifier que ${t} ${not ? no : yes}`
  }
  const [yes, no] = {
    expectAttached: ['is in the page, even hidden', 'is not in the page'],
    expectEnabled: ['is enabled', 'is not enabled'],
    expectDisabled: ['is disabled', 'is not disabled'],
    expectChecked: ['is checked', 'is not checked'],
    expectEditable: ['is editable', 'is not editable'],
    expectEmpty: ['is empty', 'is not empty'],
    expectFocused: ['has the focus', 'does not have the focus'],
    expectInViewport: ['is on screen without scrolling', 'is not on screen without scrolling'],
  }[action]
  return `Verify that ${t} ${not ? no : yes}`
}

/** « jusqu’à » + a French noun phrase: à + le → au, à + les → aux. */
const toFr = (t: string): string =>
  t.startsWith('le ') ? `au ${t.slice(3)}` : t.startsWith('les ') ? `aux ${t.slice(4)}` : `à ${t}`

/** Readable phrase for a step; secret values show as `••••` (neither value nor name). */
export function stepPhrase(step: Step, locale: Locale): string {
  const fr = locale === 'fr'
  const q = quote[locale]
  const t = 'target' in step && step.target ? targetPhrase(step.target, locale) : ''
  const raw = stepValue(step)
  const v = raw === undefined ? '' : secretRefName(raw) ? MASK : q(raw)
  switch (step.action) {
    case 'goto':
      return fr ? `Aller à ${step.path}` : `Go to ${step.path}`
    case 'click': {
      const how = step.opensTab
        ? fr
          ? ', qui ouvre un nouvel onglet'
          : ', which opens a new tab'
        : step.download
          ? (fr ? ' et télécharger un fichier' : ' and download a file') +
            (step.download.name === undefined
              ? ''
              : fr
                ? ` dont le nom contient ${q(step.download.name)}`
                : ` whose name contains ${q(step.download.name)}`)
          : ''
      const base = step.double
        ? fr
          ? `Double-cliquer sur ${t}`
          : `Double-click ${t}`
        : step.button === 'right'
          ? fr
            ? `Faire un clic droit sur ${t}`
            : `Right-click ${t}`
          : fr
            ? `Cliquer sur ${t}`
            : `Click ${t}`
      return base + how
    }
    case 'firstTab':
      return fr ? 'Revenir au premier onglet' : 'Go back to the first tab'
    case 'dialog':
      return fr
        ? `À la prochaine boîte de dialogue, ${step.accept ? 'accepter' : 'refuser'}${step.answer === undefined ? '' : ` en répondant ${q(step.answer)}`}`
        : `At the next dialog, ${step.accept ? 'accept' : 'dismiss'}${step.answer === undefined ? '' : `, answering ${q(step.answer)}`}`
    case 'expectDialog':
      return fr
        ? `Vérifier que le message de la dernière boîte de dialogue contient ${q(step.text)}`
        : `Verify that the last dialog’s message contains ${q(step.text)}`
    case 'hover':
      return fr ? `Survoler ${t}` : `Hover over ${t}`
    case 'scrollTo':
      return fr ? `Faire défiler jusqu’${toFr(t)}` : `Scroll to ${t}`
    case 'upload': {
      const names = step.files.map(q).join(', ')
      return fr ? `Envoyer ${names} dans ${t}` : `Upload ${names} in ${t}`
    }
    case 'drag':
      return fr
        ? `Glisser ${t} sur ${targetPhrase(step.to, locale)}`
        : `Drag ${t} onto ${targetPhrase(step.to, locale)}`
    case 'fill':
      if (step.value === '') return fr ? `Vider ${t}` : `Clear ${t}`
      return step.sequentially
        ? fr
          ? `Taper ${v} dans ${t} touche par touche`
          : `Type ${v} into ${t} key by key`
        : fr
          ? `Remplir ${t} avec ${v}`
          : `Fill ${t} with ${v}`
    case 'select': {
      const vs = step.options
        ? step.options.map((o) => (secretRefName(o) ? MASK : q(o))).join(', ')
        : v
      return fr ? `Sélectionner ${vs} dans ${t}` : `Select ${vs} in ${t}`
    }
    case 'check':
      return fr
        ? `${step.checked ? 'Cocher' : 'Décocher'} ${t}`
        : `${step.checked ? 'Check' : 'Uncheck'} ${t}`
    case 'press':
      return fr
        ? `Appuyer sur ${q(step.key)}${t ? ` dans ${t}` : ''}`
        : `Press ${q(step.key)}${t ? ` in ${t}` : ''}`
    case 'wait':
      return fr ? `Attendre ${step.ms} ms` : `Wait ${step.ms} ms`
    case 'goBack':
      return fr ? 'Revenir en arrière' : 'Go back'
    case 'goForward':
      return fr ? 'Avancer' : 'Go forward'
    case 'reload':
      return fr ? 'Recharger la page' : 'Reload the page'
    case 'focus':
      return fr ? `Donner le focus ${toFr(t)}` : `Focus ${t}`
    case 'tap':
      return fr ? `Toucher ${t}` : `Tap ${t}`
    case 'scroll': {
      const n = step.screens
      return fr
        ? `Faire défiler la page de ${n} ${n > 1 ? 'écrans' : 'écran'} vers le ${step.direction === 'up' ? 'haut' : 'bas'}`
        : `Scroll the page ${step.direction} ${n} ${n > 1 ? 'screens' : 'screen'}`
    }
    case 'waitFor': {
      const s = step.seconds
      const verb = step.state === 'hidden'
      return fr
        ? `Attendre que ${t} ${verb ? 'disparaisse' : 'apparaisse'} (${s}\u00a0s au plus)`
        : `Wait until ${t} ${verb ? 'disappears' : 'appears'} (up to ${s} s)`
    }
    case 'expectVisible':
      return fr ? `Vérifier que ${t} est visible` : `Verify that ${t} is visible`
    case 'expectHidden':
      return fr ? `Vérifier que ${t} n’est pas visible` : `Verify that ${t} is not visible`
    case 'expectUrl':
      return step.exact
        ? fr
          ? `Vérifier que l’adresse est exactement ${step.path}`
          : `Verify that the address is exactly ${step.path}`
        : fr
          ? `Vérifier que l’adresse contient ${step.path}`
          : `Verify that the address contains ${step.path}`
    case 'expectTitle':
      return step.exact
        ? fr
          ? `Vérifier que le titre est exactement ${q(step.text)}`
          : `Verify that the title is exactly ${q(step.text)}`
        : fr
          ? `Vérifier que le titre contient ${q(step.text)}`
          : `Verify that the title contains ${q(step.text)}`
    case 'expectValue': {
      if (step.values) {
        const vs = step.values.map((o) => (secretRefName(o) ? MASK : q(o))).join(', ')
        return fr
          ? `Vérifier que ${t} a les valeurs ${vs}`
          : `Verify that ${t} has the values ${vs}`
      }
      return fr ? `Vérifier que ${t} a la valeur ${v}` : `Verify that ${t} has the value ${v}`
    }
    case 'expectText': {
      const text = secretRefName(step.text) ? MASK : q(step.text)
      const what = fr
        ? step.exact
          ? [`a exactement le texte ${text}`, `n’a pas exactement le texte ${text}`]
          : [`contient le texte ${text}`, `ne contient pas le texte ${text}`]
        : step.exact
          ? [`has exactly the text ${text}`, `does not have exactly the text ${text}`]
          : [`contains the text ${text}`, `does not contain the text ${text}`]
      return `${fr ? 'Vérifier que' : 'Verify that'} ${t} ${what[step.not ? 1 : 0]}`
    }
    case 'expectCount': {
      const n = step.count
      if (fr)
        return step.not
          ? `Vérifier que le nombre d’éléments correspondant ${toFr(t)} n’est pas ${n}`
          : `Vérifier que ${n} ${n > 1 ? 'éléments correspondent' : 'élément correspond'} ${toFr(t)}`
      return step.not
        ? `Verify that the number of elements matching ${t} is not ${n}`
        : `Verify that ${n} ${n === 1 ? 'element matches' : 'elements match'} ${t}`
    }
    case 'expectAttribute': {
      const val = secretRefName(step.value) ? MASK : q(step.value)
      return fr
        ? `Vérifier que ${t} ${step.not ? 'n’a pas' : 'a'} l’attribut ${q(step.name)} à ${val}`
        : `Verify that ${t} ${step.not ? 'does not have' : 'has'} the attribute ${q(step.name)} set to ${val}`
    }
    case 'expectAttached':
    case 'expectEnabled':
    case 'expectDisabled':
    case 'expectChecked':
    case 'expectEditable':
    case 'expectEmpty':
    case 'expectFocused':
    case 'expectInViewport':
      return statePhrase(step.action, t, genderOf(step.target), !!step.not, locale)
    case 'screenshot': {
      const of = step.target
        ? fr
          ? ` de ${t}`
          : ` of ${t}`
        : step.full
          ? fr
            ? ' de toute la page'
            : ' of the whole page'
          : ''
      return fr
        ? `Prendre une capture${of} ${q(step.name)}`
        : `Take a screenshot${of} ${q(step.name)}`
    }
    case 'expectPageLook':
    case 'expectLook': {
      const what =
        step.action === 'expectLook'
          ? t
          : step.full
            ? fr
              ? 'toute la page'
              : 'the whole page'
            : fr
              ? 'la page'
              : 'the page'
      const n = step.mask?.length ?? 0
      const ignoring = !n
        ? ''
        : fr
          ? ` (en ignorant ${n} ${n > 1 ? 'zones' : 'zone'})`
          : ` (ignoring ${n} ${n > 1 ? 'areas' : 'area'})`
      return fr
        ? `Vérifier que ${what} a la même apparence que ${q(step.name)}${ignoring}`
        : `Verify that ${what} looks the same as ${q(step.name)}${ignoring}`
    }
  }
}
