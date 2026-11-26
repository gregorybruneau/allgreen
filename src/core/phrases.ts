import type { Step, Target } from './schema.js'
import { secretRefName, stepValue } from './secrets.js'

/** Supported phrase languages. */
export type Locale = 'en' | 'fr'

const MASK = '••••'
const quote: Record<Locale, (s: string) => string> = { en: (s) => `"${s}"`, fr: (s) => `«\u00a0${s}\u00a0»` }

const roleFr: Record<string, [string, string]> = {
  button: ['le ', 'bouton'], link: ['le ', 'lien'], textbox: ['le ', 'champ'], checkbox: ['la ', 'case à cocher'], heading: ['le ', 'titre'],
  region: ['la ', 'région'], dialog: ['la ', 'boîte de dialogue'], navigation: ['la ', 'navigation'], list: ['la ', 'liste'],
  listitem: ["l'", 'élément de liste'], img: ["l'", 'image'], combobox: ['la ', 'liste déroulante'], radio: ['le ', 'bouton radio'],
  tab: ["l'", 'onglet'], main: ['la ', 'zone principale'], form: ['le ', 'formulaire'],
}

const ordinal = (n: number, l: Locale): string =>
  l === 'fr' ? (n === 1 ? '1er' : `${n}e`) : `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`

/** Readable noun phrase for a target, e.g. `the 2nd "Add to cart" button in the "Product B" region`. */
export function targetPhrase(target: Target, locale: Locale): string {
  const q = quote[locale]
  const fr = locale === 'fr'
  let article = ''
  let body: string
  if (target.by === 'role') {
    const name = target.name === undefined ? '' : q(target.name)
    if (fr) {
      const [det, noun] = (roleFr[target.role] ?? ["l'", `élément ${target.role}`])
      article = det
      body = [noun, name].filter(Boolean).join(' ')
    } else {
      article = 'the '
      body = [name, target.role].filter(Boolean).join(' ')
    }
  } else if (target.by === 'placeholder') {
    article = fr ? 'le ' : 'the '
    body = fr ? `champ avec le texte indicatif ${q(target.text)}` : `field with placeholder ${q(target.text)}`
  } else {
    body = q(target.text)
  }
  if (target.nth !== undefined) article = `${fr ? 'le' : 'the'} ${ordinal(target.nth, locale)} `
  const base = article + body
  return target.within ? `${base} ${fr ? 'dans' : 'in'} ${targetPhrase(target.within, locale)}` : base
}

/** Readable phrase for a step; secret values show as `••••` (neither value nor name). */
export function stepPhrase(step: Step, locale: Locale): string {
  const fr = locale === 'fr'
  const q = quote[locale]
  const t = 'target' in step && step.target ? targetPhrase(step.target, locale) : ''
  const raw = stepValue(step)
  const v = raw === undefined ? '' : secretRefName(raw) ? MASK : q(raw)
  switch (step.action) {
    case 'goto': return fr ? `Aller à ${step.path}` : `Go to ${step.path}`
    case 'click': return fr ? `Cliquer sur ${t}` : `Click ${t}`
    case 'fill': return fr ? `Remplir ${t} avec ${v}` : `Fill ${t} with ${v}`
    case 'select': return fr ? `Sélectionner ${v} dans ${t}` : `Select ${v} in ${t}`
    case 'check': return fr ? `${step.checked ? 'Cocher' : 'Décocher'} ${t}` : `${step.checked ? 'Check' : 'Uncheck'} ${t}`
    case 'press': return fr ? `Appuyer sur ${q(step.key)}${t ? ` dans ${t}` : ''}` : `Press ${q(step.key)}${t ? ` in ${t}` : ''}`
    case 'wait': return fr ? `Attendre ${step.ms} ms` : `Wait ${step.ms} ms`
    case 'expectVisible': return fr ? `Vérifier que ${t} est visible` : `Verify that ${t} is visible`
    case 'expectHidden': return fr ? `Vérifier que ${t} n'est pas visible` : `Verify that ${t} is not visible`
    case 'expectUrl': return fr ? `Vérifier que l'URL est ${step.path}` : `Verify that the URL is ${step.path}`
    case 'expectTitle': return fr ? `Vérifier que le titre est ${q(step.text)}` : `Verify that the title is ${q(step.text)}`
    case 'expectValue': return fr ? `Vérifier que ${t} a la valeur ${v}` : `Verify that ${t} has the value ${v}`
  }
}
