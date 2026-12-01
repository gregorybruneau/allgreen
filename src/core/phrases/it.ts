import { stepValue } from '../refs.js'
import type { ELEMENT_STATES, Step, Target } from '../schema.js'
import { shown } from './common.js'

const q = (s: string) => `«${s}»`

type Gender = 'm' | 'f'
const ROLES: Record<string, [Gender, string]> = {
  button: ['m', 'pulsante'],
  link: ['m', 'link'],
  textbox: ['m', 'campo'],
  checkbox: ['f', 'casella di spunta'],
  heading: ['m', 'titolo'],
  region: ['f', 'area'],
  dialog: ['f', 'finestra di dialogo'],
  navigation: ['f', 'navigazione'],
  list: ['m', 'elenco'],
  listitem: ['f', 'voce di elenco'],
  img: ['f', 'immagine'],
  combobox: ['m', 'elenco a discesa'],
  radio: ['m', 'pulsante di opzione'],
  tab: ['f', 'scheda'],
  main: ['m', 'contenuto principale'],
  form: ['m', 'modulo'],
  search: ['m', 'spazio di ricerca'],
  switch: ['m', 'interruttore'],
  menuitem: ['f', 'voce di menu'],
  option: ['f', 'opzione'],
  row: ['f', 'riga'],
  cell: ['f', 'cella'],
  table: ['f', 'tabella'],
}

/** Definite article: l’ before a vowel, lo before s + consonant, z, gn, ps, x, y (masculine). */
const article = (g: Gender, next: string): string =>
  /^[aeiouhàèéìòù]/i.test(next)
    ? 'l’'
    : g === 'f'
      ? 'la '
      : /^(s[^aeiouàèéìòù]|z|gn|ps|pn|x|y)/i.test(next)
        ? 'lo '
        : 'il '

/** `2º`, `2ª`, with its article: l’ when the ordinal is said with a vowel (ottavo, undicesimo). */
const nthArticle = (n: number, g: Gender): string =>
  `${/^8|^11(\d{3})?$/.test(String(n)) ? 'l’' : g === 'f' ? 'la ' : 'il '}${n}${g === 'f' ? 'ª' : 'º'} `

/** The grammatical gender of a target's phrase (the role's noun; a quoted text reads as masculine). */
const genderOf = (target: Target): Gender =>
  target.by === 'role' ? (ROLES[target.role]?.[0] ?? 'm') : target.by === 'alt' ? 'f' : 'm'

const ARTICLES = ['il ', 'lo ', 'la ', 'l’']
const JOINED = {
  a: ['al ', 'allo ', 'alla ', 'all’'],
  di: ['del ', 'dello ', 'della ', 'dell’'],
  in: ['nel ', 'nello ', 'nella ', 'nell’'],
  su: ['sul ', 'sullo ', 'sulla ', 'sull’'],
}

/** A preposition before a noun phrase, joined to its article: su + il → sul, in + l’ → nell’. */
const prep = (p: keyof typeof JOINED, t: string): string => {
  const a = ARTICLES.find((x) => t.startsWith(x))
  return a === undefined ? `${p} ${t}` : `${JOINED[p][ARTICLES.indexOf(a)]}${t.slice(a.length)}`
}

/** Readable noun phrase for a target, e.g. `il 2º pulsante «Aggiungi» nell’area «Prodotto B»`. */
export function targetPhrase(target: Target): string {
  let art = ''
  const gender = genderOf(target)
  let body: string
  if (target.by === 'role') {
    const name = target.name === undefined ? '' : q(target.name)
    const noun = ROLES[target.role]?.[1] ?? `elemento ${target.role}`
    art = article(gender, noun)
    body = [noun, name].filter(Boolean).join(' ')
  } else if (
    target.by === 'alt' ||
    target.by === 'title' ||
    target.by === 'testId' ||
    target.by === 'css'
  ) {
    const noun = {
      alt: 'immagine',
      title: 'elemento con il suggerimento',
      testId: 'elemento con l’ID di test',
      css: 'elemento corrispondente a',
    }[target.by]
    art = article(gender, noun)
    body = `${noun} ${q(target.text)}`
  } else if (target.by === 'placeholder') {
    art = 'il '
    body = `campo con il testo indicativo ${q(target.text)}`
  } else {
    body = q(target.text)
  }
  if (target.nth !== undefined) art = nthArticle(target.nth, gender)
  if (target.last) art = gender === 'f' ? 'l’ultima ' : 'l’ultimo '
  const contains = target.hasText === undefined ? '' : ` che contiene ${q(target.hasText)}`
  const base = art + body + contains
  const inArea = target.within ? `${base} ${prep('in', targetPhrase(target.within))}` : base
  const f = target.frame
  if (!f) return inArea
  const frame =
    'title' in f
      ? `il riquadro incorporato ${q(f.title)}`
      : `${nthArticle(f.nth, 'm')}riquadro incorporato`
  return `${inArea} ${prep('in', frame)}`
}

/** A state check's phrase, agreed with the element's gender, its opposite in plain negation. */
function statePhrase(
  action: (typeof ELEMENT_STATES)[number],
  t: string,
  g: Gender,
  not: boolean,
): string {
  const o = g === 'f' ? 'a' : 'o'
  const [yes, no] = {
    expectAttached: [`sia nella pagina, anche se nascost${o}`, 'non sia nella pagina'],
    expectEnabled: [`sia attiv${o}`, `non sia attiv${o}`],
    expectDisabled: [`sia disattivat${o}`, `non sia disattivat${o}`],
    expectChecked: [`sia spuntat${o}`, `non sia spuntat${o}`],
    expectEditable: ['sia modificabile', 'non sia modificabile'],
    expectEmpty: [`sia vuot${o}`, `non sia vuot${o}`],
    expectFocused: ['abbia il focus', 'non abbia il focus'],
    expectInViewport: ['sia sullo schermo senza scorrere', 'non sia sullo schermo senza scorrere'],
  }[action]
  return `Verificare che ${t} ${not ? no : yes}`
}

/** Readable phrase for a step; secret values show as `••••` (neither value nor name). */
export function stepPhrase(step: Step): string {
  const t = 'target' in step && step.target ? targetPhrase(step.target) : ''
  const raw = stepValue(step)
  const v = raw === undefined ? '' : shown(raw, q)
  switch (step.action) {
    case 'goto':
      return `Andare a ${step.path}`
    case 'click': {
      const how = step.opensTab
        ? ', che apre una nuova scheda'
        : step.download
          ? ' e scaricare un file' +
            (step.download.name === undefined
              ? ''
              : ` il cui nome contiene ${q(step.download.name)}`)
          : ''
      const base = step.double
        ? `Fare doppio clic ${prep('su', t)}`
        : step.button === 'right'
          ? `Fare clic destro ${prep('su', t)}`
          : `Fare clic ${prep('su', t)}`
      return base + how
    }
    case 'firstTab':
      return 'Tornare alla prima scheda'
    case 'dialog':
      return `Alla prossima finestra di dialogo, ${step.accept ? 'accettare' : 'rifiutare'}${step.answer === undefined ? '' : ` rispondendo ${q(step.answer)}`}`
    case 'expectDialog':
      return `Verificare che il messaggio dell’ultima finestra di dialogo contenga ${q(step.text)}`
    case 'hover':
      return `Passare il mouse ${prep('su', t)}`
    case 'scrollTo':
      return `Scorrere fino ${prep('a', t)}`
    case 'upload':
      return `Caricare ${step.files.map(q).join(', ')} ${prep('in', t)}`
    case 'drag':
      return `Trascinare ${t} ${prep('su', targetPhrase(step.to))}`
    case 'fill':
      if (step.value === '') return `Svuotare ${t}`
      return step.sequentially
        ? `Digitare ${v} ${prep('in', t)} tasto per tasto`
        : `Compilare ${t} con ${v}`
    case 'select': {
      const vs = step.options ? step.options.map((o) => shown(o, q)).join(', ') : v
      return `Selezionare ${vs} ${prep('in', t)}`
    }
    case 'check':
      return step.checked ? `Spuntare ${t}` : `Togliere la spunta ${prep('a', t)}`
    case 'press':
      return `Premere ${q(step.key)}${t ? ` ${prep('in', t)}` : ''}`
    case 'wait':
      return `Attendere ${step.ms} ms`
    case 'goBack':
      return 'Tornare indietro'
    case 'goForward':
      return 'Andare avanti'
    case 'reload':
      return 'Ricaricare la pagina'
    case 'focus':
      return `Mettere il cursore ${prep('su', t)}`
    case 'tap':
      return `Toccare ${t}`
    case 'scroll': {
      const n = step.screens
      return `Scorrere la pagina di ${n} ${n > 1 ? 'schermate' : 'schermata'} verso ${step.direction === 'up' ? 'l’alto' : 'il basso'}`
    }
    case 'waitFor':
      return `Attendere che ${t} ${step.state === 'hidden' ? 'scompaia' : 'compaia'} (al massimo ${step.seconds} s)`
    case 'expectVisible':
      return `Verificare che ${t} sia visibile`
    case 'expectHidden':
      return `Verificare che ${t} non sia visibile`
    case 'expectUrl':
      return step.exact
        ? `Verificare che l’indirizzo sia esattamente ${step.path}`
        : `Verificare che l’indirizzo contenga ${step.path}`
    case 'expectTitle':
      return step.exact
        ? `Verificare che il titolo sia esattamente ${q(step.text)}`
        : `Verificare che il titolo contenga ${q(step.text)}`
    case 'expectValue':
      return step.values
        ? `Verificare che ${t} abbia i valori ${step.values.map((o) => shown(o, q)).join(', ')}`
        : `Verificare che ${t} abbia il valore ${v}`
    case 'expectText': {
      const text = shown(step.text, q)
      const what = step.exact
        ? [`abbia esattamente il testo ${text}`, `non abbia esattamente il testo ${text}`]
        : [`contenga il testo ${text}`, `non contenga il testo ${text}`]
      return `Verificare che ${t} ${what[step.not ? 1 : 0]}`
    }
    case 'expectCount': {
      const n = step.count
      return step.not
        ? `Verificare che il numero di elementi corrispondenti ${prep('a', t)} non sia ${n}`
        : `Verificare che ${n} ${n === 1 ? 'elemento corrisponda' : 'elementi corrispondano'} ${prep('a', t)}`
    }
    case 'expectAttribute':
      return `Verificare che ${t} ${step.not ? 'non abbia' : 'abbia'} l’attributo ${q(step.name)} con il valore ${shown(step.value, q)}`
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
      const of = step.target ? ` ${prep('di', t)}` : step.full ? ' di tutta la pagina' : ''
      return `Fare uno screenshot${of} ${q(step.name)}`
    }
    case 'expectPageLook':
    case 'expectLook': {
      const what = step.action === 'expectLook' ? t : step.full ? 'tutta la pagina' : 'la pagina'
      const n = step.mask?.length ?? 0
      const ignoring = n ? ` (ignorando ${n} ${n > 1 ? 'zone' : 'zona'})` : ''
      return `Verificare che ${what} abbia lo stesso aspetto di ${q(step.name)}${ignoring}`
    }
  }
}
