import { stepValue } from '../refs.js'
import type { ELEMENT_STATES, Step, Target } from '../schema.js'
import { shown } from './common.js'

const q = (s: string) => `« ${s} »`

type Gender = 'm' | 'f'
const ROLES: Record<string, [Gender, string]> = {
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

/** Definite article: elided before a vowel, otherwise by gender. */
const article = (g: Gender, next: string): string =>
  /^[aeiouyéèê]/i.test(next) ? "l'" : g === 'f' ? 'la ' : 'le '

const ordinal = (n: number, g: Gender = 'm'): string =>
  n === 1 ? (g === 'f' ? '1re' : '1er') : `${n}e`

/** The grammatical gender of a target's phrase (the role's noun; a quoted text reads as masculine). */
const genderOf = (target: Target): Gender =>
  target.by === 'role' ? (ROLES[target.role]?.[0] ?? 'm') : target.by === 'alt' ? 'f' : 'm'

/** Readable noun phrase for a target, e.g. `le 2e bouton « Ajouter » dans la région « Produit B »`. */
export function targetPhrase(target: Target): string {
  let art = ''
  const gender = genderOf(target)
  let body: string
  if (target.by === 'role') {
    const name = target.name === undefined ? '' : q(target.name)
    const noun = ROLES[target.role]?.[1] ?? `élément ${target.role}`
    art = article(gender, noun)
    body = [noun, name].filter(Boolean).join(' ')
  } else if (
    target.by === 'alt' ||
    target.by === 'title' ||
    target.by === 'testId' ||
    target.by === 'css'
  ) {
    const noun = {
      alt: 'image',
      title: 'élément avec l’infobulle',
      testId: 'élément d’identifiant de test',
      css: 'élément correspondant à',
    }[target.by]
    art = article(gender, noun)
    body = `${noun} ${q(target.text)}`
  } else if (target.by === 'placeholder') {
    art = 'le '
    body = `champ avec le texte indicatif ${q(target.text)}`
  } else {
    body = q(target.text)
  }
  if (target.nth !== undefined) art = `${article(gender, '')}${ordinal(target.nth, gender)} `
  if (target.last) art = gender === 'f' ? 'la dernière ' : 'le dernier '
  const contains = target.hasText === undefined ? '' : ` qui contient ${q(target.hasText)}`
  const base = art + body + contains
  const inArea = target.within ? `${base} dans ${targetPhrase(target.within)}` : base
  const f = target.frame
  if (!f) return inArea
  return `${inArea} dans ${'title' in f ? `le cadre intégré ${q(f.title)}` : `le ${ordinal(f.nth)} cadre intégré`}`
}

/** A state check's phrase, agreed with the element's gender, its opposite in plain negation. */
function statePhrase(
  action: (typeof ELEMENT_STATES)[number],
  t: string,
  g: Gender,
  not: boolean,
): string {
  const e = g === 'f' ? 'e' : ''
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

/** « à » + a noun phrase: à + le → au, à + les → aux. */
const to = (t: string): string =>
  t.startsWith('le ') ? `au ${t.slice(3)}` : t.startsWith('les ') ? `aux ${t.slice(4)}` : `à ${t}`

/** Readable phrase for a step; secret values show as `••••` (neither value nor name). */
export function stepPhrase(step: Step): string {
  const t = 'target' in step && step.target ? targetPhrase(step.target) : ''
  const raw = stepValue(step)
  const v = raw === undefined ? '' : shown(raw, q)
  switch (step.action) {
    case 'goto':
      return `Aller à ${step.path}`
    case 'click': {
      const how = step.opensTab
        ? ', qui ouvre un nouvel onglet'
        : step.download
          ? ' et télécharger un fichier' +
            (step.download.name === undefined
              ? ''
              : ` dont le nom contient ${q(step.download.name)}`)
          : ''
      const base = step.double
        ? `Double-cliquer sur ${t}`
        : step.button === 'right'
          ? `Faire un clic droit sur ${t}`
          : `Cliquer sur ${t}`
      return base + how
    }
    case 'firstTab':
      return 'Revenir au premier onglet'
    case 'dialog':
      return `À la prochaine boîte de dialogue, ${step.accept ? 'accepter' : 'refuser'}${step.answer === undefined ? '' : ` en répondant ${q(step.answer)}`}`
    case 'expectDialog':
      return `Vérifier que le message de la dernière boîte de dialogue contient ${q(step.text)}`
    case 'hover':
      return `Survoler ${t}`
    case 'scrollTo':
      return `Faire défiler jusqu’${to(t)}`
    case 'upload':
      return `Envoyer ${step.files.map(q).join(', ')} dans ${t}`
    case 'drag':
      return `Glisser ${t} sur ${targetPhrase(step.to)}`
    case 'fill':
      if (step.value === '') return `Vider ${t}`
      return step.sequentially ? `Taper ${v} dans ${t} touche par touche` : `Remplir ${t} avec ${v}`
    case 'select': {
      const vs = step.options ? step.options.map((o) => shown(o, q)).join(', ') : v
      return `Sélectionner ${vs} dans ${t}`
    }
    case 'check':
      return `${step.checked ? 'Cocher' : 'Décocher'} ${t}`
    case 'press':
      return `Appuyer sur ${q(step.key)}${t ? ` dans ${t}` : ''}`
    case 'wait':
      return `Attendre ${step.ms} ms`
    case 'goBack':
      return 'Revenir en arrière'
    case 'goForward':
      return 'Avancer'
    case 'reload':
      return 'Recharger la page'
    case 'focus':
      return `Donner le focus ${to(t)}`
    case 'tap':
      return `Toucher ${t}`
    case 'scroll': {
      const n = step.screens
      return `Faire défiler la page de ${n} ${n > 1 ? 'écrans' : 'écran'} vers le ${step.direction === 'up' ? 'haut' : 'bas'}`
    }
    case 'waitFor':
      return `Attendre que ${t} ${step.state === 'hidden' ? 'disparaisse' : 'apparaisse'} (${step.seconds} s au plus)`
    case 'expectVisible':
      return `Vérifier que ${t} est visible`
    case 'expectHidden':
      return `Vérifier que ${t} n’est pas visible`
    case 'expectUrl':
      return step.exact
        ? `Vérifier que l’adresse est exactement ${step.path}`
        : `Vérifier que l’adresse contient ${step.path}`
    case 'expectTitle':
      return step.exact
        ? `Vérifier que le titre est exactement ${q(step.text)}`
        : `Vérifier que le titre contient ${q(step.text)}`
    case 'expectValue':
      return step.values
        ? `Vérifier que ${t} a les valeurs ${step.values.map((o) => shown(o, q)).join(', ')}`
        : `Vérifier que ${t} a la valeur ${v}`
    case 'expectText': {
      const text = shown(step.text, q)
      const what = step.exact
        ? [`a exactement le texte ${text}`, `n’a pas exactement le texte ${text}`]
        : [`contient le texte ${text}`, `ne contient pas le texte ${text}`]
      return `Vérifier que ${t} ${what[step.not ? 1 : 0]}`
    }
    case 'expectCount': {
      const n = step.count
      return step.not
        ? `Vérifier que le nombre d’éléments correspondant ${to(t)} n’est pas ${n}`
        : `Vérifier que ${n} ${n > 1 ? 'éléments correspondent' : 'élément correspond'} ${to(t)}`
    }
    case 'expectAttribute':
      return `Vérifier que ${t} ${step.not ? 'n’a pas' : 'a'} l’attribut ${q(step.name)} à ${shown(step.value, q)}`
    case 'expectAttached':
    case 'expectEnabled':
    case 'expectDisabled':
    case 'expectChecked':
    case 'expectEditable':
    case 'expectEmpty':
    case 'expectFocused':
    case 'expectInViewport':
      return statePhrase(step.action, t, genderOf(step.target), !!step.not)
    case 'screenshot': {
      const of = step.target ? ` de ${t}` : step.full ? ' de toute la page' : ''
      return `Prendre une capture${of} ${q(step.name)}`
    }
    case 'expectPageLook':
    case 'expectLook': {
      const what = step.action === 'expectLook' ? t : step.full ? 'toute la page' : 'la page'
      const n = step.mask?.length ?? 0
      const ignoring = n ? ` (en ignorant ${n} ${n > 1 ? 'zones' : 'zone'})` : ''
      return `Vérifier que ${what} a la même apparence que ${q(step.name)}${ignoring}`
    }
  }
}
