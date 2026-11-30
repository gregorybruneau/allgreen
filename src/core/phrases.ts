import type { Step, Target } from './schema.js'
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
  return target.within
    ? `${base} ${fr ? 'dans' : 'in'} ${targetPhrase(target.within, locale)}`
    : base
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
    case 'click':
      return step.double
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
    case 'hover':
      return fr ? `Survoler ${t}` : `Hover over ${t}`
    case 'scrollTo':
      return fr ? `Faire défiler jusqu’${toFr(t)}` : `Scroll to ${t}`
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
    case 'expectVisible':
      return fr ? `Vérifier que ${t} est visible` : `Verify that ${t} is visible`
    case 'expectHidden':
      return fr ? `Vérifier que ${t} n’est pas visible` : `Verify that ${t} is not visible`
    case 'expectUrl':
      return fr
        ? `Vérifier que l’adresse contient ${step.path}`
        : `Verify that the address contains ${step.path}`
    case 'expectTitle':
      return fr
        ? `Vérifier que le titre contient ${q(step.text)}`
        : `Verify that the title contains ${q(step.text)}`
    case 'expectValue':
      return fr ? `Vérifier que ${t} a la valeur ${v}` : `Verify that ${t} has the value ${v}`
    case 'screenshot':
      return fr ? `Prendre une capture ${q(step.name)}` : `Take a screenshot ${q(step.name)}`
  }
}
