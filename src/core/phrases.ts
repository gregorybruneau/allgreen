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
  const base = article + body
  return target.within
    ? `${base} ${fr ? 'dans' : 'in'} ${targetPhrase(target.within, locale)}`
    : base
}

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
      return fr ? `Cliquer sur ${t}` : `Click ${t}`
    case 'fill':
      return fr ? `Remplir ${t} avec ${v}` : `Fill ${t} with ${v}`
    case 'select':
      return fr ? `Sélectionner ${v} dans ${t}` : `Select ${v} in ${t}`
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
