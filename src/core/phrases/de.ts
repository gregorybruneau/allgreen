import { stepValue } from '../refs.js'
import type { ELEMENT_STATES, Step, Target } from '../schema.js'
import { shown } from './common.js'

const q = (s: string) => `„${s}“`

type Gender = 'm' | 'f' | 'n'
type Case = 'nom' | 'acc' | 'dat'

const ROLES: Record<string, [Gender, string]> = {
  button: ['f', 'Schaltfläche'],
  link: ['m', 'Link'],
  textbox: ['n', 'Textfeld'],
  searchbox: ['n', 'Suchfeld'],
  spinbutton: ['n', 'Zahlenfeld'],
  checkbox: ['n', 'Kontrollkästchen'],
  radio: ['n', 'Optionsfeld'],
  switch: ['m', 'Schalter'],
  slider: ['m', 'Schieberegler'],
  heading: ['f', 'Überschrift'],
  paragraph: ['m', 'Absatz'],
  region: ['m', 'Bereich'],
  dialog: ['n', 'Fenster'],
  alert: ['f', 'Hinweismeldung'],
  status: ['f', 'Statusmeldung'],
  navigation: ['f', 'Navigation'],
  banner: ['m', 'Seitenkopf'],
  contentinfo: ['m', 'Seitenfuß'],
  main: ['m', 'Hauptinhalt'],
  article: ['m', 'Artikel'],
  form: ['n', 'Formular'],
  list: ['f', 'Liste'],
  listitem: ['m', 'Listeneintrag'],
  combobox: ['f', 'Auswahlliste'],
  listbox: ['f', 'Optionsliste'],
  option: ['f', 'Option'],
  menu: ['n', 'Menü'],
  menuitem: ['m', 'Menüeintrag'],
  img: ['n', 'Bild'],
  tab: ['m', 'Tab'],
  tabpanel: ['m', 'Tab-Inhalt'],
  table: ['f', 'Tabelle'],
  row: ['f', 'Tabellenzeile'],
  cell: ['f', 'Tabellenzelle'],
  tooltip: ['m', 'Tooltip'],
}

const ARTICLES: Record<Case, Record<Gender, string>> = {
  nom: { m: 'der', f: 'die', n: 'das' },
  acc: { m: 'den', f: 'die', n: 'das' },
  dat: { m: 'dem', f: 'der', n: 'dem' },
}
const RELATIVE: Record<Gender, string> = { m: 'der', f: 'die', n: 'das' }

/** "letzte" after a definite article: -en in the dative and the masculine accusative. */
const last = (g: Gender, c: Case): string =>
  c === 'dat' || (c === 'acc' && g === 'm') ? 'letzten' : 'letzte'

/** A phrase ending in a relative clause closes it with a comma when the sentence goes on. */
const close = (p: string): string => (p.endsWith(' enthält') ? `${p},` : p)

const CONTRACT: Record<string, Record<string, string>> = {
  in: { dem: 'im', das: 'ins' },
  zu: { dem: 'zum', der: 'zur' },
  von: { dem: 'vom' },
  bei: { dem: 'beim' },
}
/** A preposition and a noun phrase: in dem → im, zu der → zur… */
const prep = (p: string, np: string): string => {
  const [art, ...rest] = np.split(' ')
  const short = CONTRACT[p]?.[art ?? '']
  return short ? [short, ...rest].join(' ') : `${p} ${np}`
}

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)

/** The noun and gender of a target; a bare text or label has none unless an article must stand. */
function noun(target: Target): [Gender, string | undefined] {
  switch (target.by) {
    case 'role':
      return ROLES[target.role] ?? ['n', `Element vom Typ ${target.role}`]
    case 'alt':
      return ['n', 'Bild']
    case 'title':
      return ['n', 'Element mit dem Tooltip']
    case 'testId':
      return ['n', 'Element mit der Test-ID']
    case 'css':
      return ['n', 'Element mit dem Code']
    case 'placeholder':
      return ['n', 'Feld mit dem Hinweistext']
    default:
      return ['n', undefined]
  }
}

/** A target's noun phrase in a case, e.g. `die 2. Schaltfläche „Kaufen“ im Bereich „Produkt B“`. */
function np(target: Target, c: Case): string {
  const [g, n] = noun(target)
  const name = target.by === 'role' ? target.name : target.text
  const needsArticle =
    n !== undefined || target.nth !== undefined || !!target.last || target.hasText !== undefined
  const head = n ?? (needsArticle ? 'Element' : undefined)
  const adj = target.last ? last(g, c) : target.nth !== undefined ? `${target.nth}.` : ''
  const base = [needsArticle ? ARTICLES[c][g] : '', adj, head, name === undefined ? '' : q(name)]
    .filter(Boolean)
    .join(' ')
  const contains =
    target.hasText === undefined ? base : `${base}, ${RELATIVE[g]} ${q(target.hasText)} enthält`
  const inArea = target.within
    ? `${close(contains)} ${prep('in', np(target.within, 'dat'))}`
    : contains
  const f = target.frame
  if (!f) return inArea
  return `${close(inArea)} ${'title' in f ? `im eingebetteten Rahmen ${q(f.title)}` : `im ${f.nth}. eingebetteten Rahmen`}`
}

/** Readable noun phrase for a target, e.g. `die 2. Schaltfläche „Kaufen“ im Bereich „Produkt B“`. */
export const targetPhrase = (target: Target): string => np(target, 'nom')

const STATES: Record<(typeof ELEMENT_STATES)[number], [string, string]> = {
  expectAttached: [
    'auf der Seite vorhanden ist, auch wenn unsichtbar',
    'nicht auf der Seite vorhanden ist',
  ],
  expectEnabled: ['aktiviert ist', 'nicht aktiviert ist'],
  expectDisabled: ['deaktiviert ist', 'nicht deaktiviert ist'],
  expectChecked: ['angehakt ist', 'nicht angehakt ist'],
  expectEditable: ['bearbeitbar ist', 'nicht bearbeitbar ist'],
  expectEmpty: ['leer ist', 'nicht leer ist'],
  expectFocused: ['den Fokus hat', 'nicht den Fokus hat'],
  expectInViewport: [
    'ohne Scrollen auf dem Bildschirm zu sehen ist',
    'ohne Scrollen nicht auf dem Bildschirm zu sehen ist',
  ],
}

/** Readable phrase for a step; secret values show as `••••` (neither value nor name). */
export function stepPhrase(step: Step): string {
  const target = 'target' in step ? step.target : undefined
  const nom = target ? close(np(target, 'nom')) : ''
  const acc = target ? close(np(target, 'acc')) : ''
  const dat = target ? np(target, 'dat') : ''
  const raw = stepValue(step)
  const v = raw === undefined ? '' : shown(raw, q)
  switch (step.action) {
    case 'goto':
      return `Zur Seite ${step.path} gehen`
    case 'click': {
      const base = step.double
        ? `Auf ${acc} doppelklicken`
        : step.button === 'right'
          ? `Mit der rechten Maustaste auf ${acc} klicken`
          : `Auf ${acc} klicken`
      const how = step.opensTab
        ? ', was einen neuen Tab öffnet'
        : step.download
          ? ' und eine Datei herunterladen' +
            (step.download.name === undefined
              ? ''
              : `, deren Name ${q(step.download.name)} enthält`)
          : ''
      return base + how
    }
    case 'firstTab':
      return 'Zum ersten Tab zurückkehren'
    case 'dialog':
      return `Beim nächsten Dialog ${step.answer === undefined ? '' : `${q(step.answer)} eingeben und `}${step.accept ? 'bestätigen' : 'ablehnen'}`
    case 'expectDialog':
      return `Prüfen, dass die Meldung des letzten Dialogs ${q(step.text)} enthält`
    case 'hover':
      return `Mit der Maus über ${acc} fahren`
    case 'scrollTo':
      return `${cap(close(prep('zu', dat)))} scrollen`
    case 'upload':
      return `${step.files.map(q).join(', ')} ${close(prep('in', dat))} hochladen`
    case 'drag':
      return `${cap(acc)} auf ${close(np(step.to, 'acc'))} ziehen`
    case 'fill':
      if (step.value === '') return `${cap(acc)} leeren`
      return step.sequentially
        ? `${v} Taste für Taste ${close(prep('in', np(step.target, 'acc')))} eingeben`
        : `${cap(acc)} mit ${v} ausfüllen`
    case 'select': {
      const vs = step.options ? step.options.map((o) => shown(o, q)).join(', ') : v
      return `${vs} ${close(prep('in', dat))} auswählen`
    }
    case 'check':
      return `Haken ${close(prep('bei', dat))} ${step.checked ? 'setzen' : 'entfernen'}`
    case 'press':
      return `Taste ${q(step.key)}${target ? ` ${close(prep('in', dat))}` : ''} drücken`
    case 'wait':
      return `${step.ms} ms warten`
    case 'goBack':
      return 'Zurückgehen'
    case 'goForward':
      return 'Vorwärtsgehen'
    case 'reload':
      return 'Die Seite neu laden'
    case 'focus':
      return `${cap(acc)} fokussieren`
    case 'tap':
      return `${cap(acc)} antippen`
    case 'scroll': {
      const n = step.screens
      return `Die Seite um ${n} ${n > 1 ? 'Bildschirme' : 'Bildschirm'} nach ${step.direction === 'up' ? 'oben' : 'unten'} scrollen`
    }
    case 'waitFor':
      return `Warten, bis ${nom} ${step.state === 'hidden' ? 'verschwindet' : 'erscheint'} (höchstens ${step.seconds} s)`
    case 'expectVisible':
      return `Prüfen, dass ${nom} sichtbar ist`
    case 'expectHidden':
      return `Prüfen, dass ${nom} nicht sichtbar ist`
    case 'expectUrl':
      return step.exact
        ? `Prüfen, dass die Adresse genau ${step.path} lautet`
        : `Prüfen, dass die Adresse ${step.path} enthält`
    case 'expectTitle':
      return step.exact
        ? `Prüfen, dass der Titel genau ${q(step.text)} lautet`
        : `Prüfen, dass der Titel ${q(step.text)} enthält`
    case 'expectValue':
      return step.values
        ? `Prüfen, dass ${nom} die Werte ${step.values.map((o) => shown(o, q)).join(', ')} hat`
        : `Prüfen, dass ${nom} den Wert ${v} hat`
    case 'expectText': {
      const text = shown(step.text, q)
      const what = step.exact
        ? [`genau den Text ${text} hat`, `nicht genau den Text ${text} hat`]
        : [`den Text ${text} enthält`, `den Text ${text} nicht enthält`]
      return `Prüfen, dass ${nom} ${what[step.not ? 1 : 0]}`
    }
    case 'expectCount':
      return `Prüfen, dass ${nom} ${step.not ? 'nicht genau' : 'genau'} ${step.count}-mal vorhanden ist`
    case 'expectAttribute':
      return `Prüfen, dass ${nom} das Attribut ${q(step.name)} mit dem Wert ${shown(step.value, q)} ${step.not ? 'nicht hat' : 'hat'}`
    case 'expectAttached':
    case 'expectEnabled':
    case 'expectDisabled':
    case 'expectChecked':
    case 'expectEditable':
    case 'expectEmpty':
    case 'expectFocused':
    case 'expectInViewport':
      return `Prüfen, dass ${nom} ${STATES[step.action][step.not ? 1 : 0]}`
    case 'screenshot': {
      const of = step.target ? ` ${close(prep('von', dat))}` : step.full ? ' der ganzen Seite' : ''
      return `Bildschirmfoto ${q(step.name)}${of} aufnehmen`
    }
    case 'expectPageLook':
    case 'expectLook': {
      const what = step.action === 'expectLook' ? nom : step.full ? 'die ganze Seite' : 'die Seite'
      const n = step.mask?.length ?? 0
      const ignoring = n ? ` (${n} ${n > 1 ? 'Bereiche' : 'Bereich'} ignoriert)` : ''
      return `Prüfen, dass ${what} genauso aussieht wie ${q(step.name)}${ignoring}`
    }
  }
}
