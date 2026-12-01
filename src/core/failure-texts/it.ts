import type { Failure, FailureCode } from '../failures.js'

type Texts = Record<FailureCode, (p: Failure['params']) => string>

/** The state checks' sentences: "non è attivo", or with `not` "è ancora attivo". */
function states(p: Failure['params']): Record<string, string | false> {
  const w = p.what
  const out: Record<string, string | false> = {}
  for (const [check, state] of Object.entries({
    expectAttached: 'nella pagina',
    expectEnabled: 'attivo',
    expectDisabled: 'disattivato',
    expectChecked: 'spuntato',
    expectEditable: 'modificabile',
    expectEmpty: 'vuoto',
    expectInViewport: 'sullo schermo senza scorrere',
  }))
    out[check] = !!w && (p.not ? `«${w}» è ancora ${state}.` : `«${w}» non è ${state}.`)
  out.expectFocused = !!w && (p.not ? `«${w}» ha ancora il focus.` : `«${w}» non ha il focus.`)
  return out
}

/** A share (0..1) as a percentage: one decimal at most, decimal comma, no space. */
const percent = (share: number): string =>
  `${String(Math.round(share * 1000) / 10).replace('.', ',')}%`

/** A percentage with its article: l’ when said with a vowel (uno, otto, undici, ottanta…), lo 0. */
const withArticle = (pc: string): string =>
  `${/^(1|11)(,|%)|^8/.test(pc) ? 'l’' : /^0/.test(pc) ? 'lo ' : 'il '}${pc}`

export const texts: Texts = {
  notFound: () =>
    'Nessun elemento corrisponde: controlla il suo testo o il suo tipo di elemento nella pagina.',
  ambiguous: (p) =>
    `${p.count} elementi corrispondono: indica quale (la sua posizione, o la zona in cui si trova).`,
  expectationFailed: (p) =>
    ({
      expectVisible: p.what && `«${p.what}» non è visibile nella pagina.`,
      expectHidden: p.what && `«${p.what}» è ancora visibile nella pagina.`,
      expectUrl:
        p.expected &&
        (p.received
          ? `L’indirizzo della pagina era ${p.received}: non contiene ${p.expected}.`
          : `L’indirizzo della pagina non contiene ${p.expected}.`),
      expectDialog:
        p.expected &&
        (p.received
          ? `L’ultima finestra di dialogo diceva «${p.received}»: non contiene «${p.expected}».`
          : `Non è comparsa nessuna finestra di dialogo, quindi nessuna diceva «${p.expected}».`),
      expectTitle:
        p.expected &&
        (p.received !== undefined
          ? `Il titolo della pagina era «${p.received}»: non contiene «${p.expected}».`
          : `Il titolo della pagina non contiene «${p.expected}».`),
      expectValue:
        p.expected !== undefined &&
        p.received !== undefined &&
        `Il campo contiene «${p.received}» invece di «${p.expected}».`,
      expectText:
        p.what &&
        p.expected !== undefined &&
        (p.not
          ? `«${p.what}» ${p.exact ? 'ha ancora esattamente' : 'contiene ancora'} «${p.expected}».`
          : p.received !== undefined
            ? p.exact
              ? `«${p.what}» mostra «${p.received}» invece di «${p.expected}».`
              : `«${p.what}» mostra «${p.received}»: non contiene «${p.expected}».`
            : `«${p.what}» ${p.exact ? 'non ha esattamente' : 'non contiene'} «${p.expected}».`),
      expectCount:
        p.what &&
        (p.not
          ? `Esattamente ${p.expected} elementi corrispondono a «${p.what}».`
          : p.received !== undefined
            ? `${p.received} elementi corrispondono a «${p.what}» invece di ${p.expected}.`
            : `Il numero di elementi corrispondenti a «${p.what}» non è ${p.expected}.`),
      expectAttribute:
        p.what &&
        p.name &&
        (p.not
          ? `«${p.what}» ha ancora l’attributo «${p.name}» con il valore «${p.expected}».`
          : p.received !== undefined
            ? `«${p.what}» ha l’attributo «${p.name}» con il valore «${p.received}» invece di «${p.expected}».`
            : `«${p.what}» non ha l’attributo «${p.name}» con il valore «${p.expected}».`),
      ...states(p),
    })[String(p.check)] || 'La verifica non è riuscita: la pagina non è nello stato atteso.',
  lookChanged: (p) =>
    p.changed === undefined
      ? 'L’aspetto è cambiato.'
      : `L’aspetto è cambiato: ${withArticle(percent(Number(p.changed)))} della zona è diverso.`,
  lookUnstable: () =>
    'La pagina continuava a cambiare: aggiungi le zone che cambiano alle zone da ignorare.',
  lookSize: (p) => `Le dimensioni non sono più le stesse: ${p.received} invece di ${p.expected}.`,
  siteUnreachable: (p) =>
    `Il sito non è raggiungibile all’indirizzo ${p.url}: controlla che sia attivo e che l’indirizzo sia giusto.`,
  timeout: () => 'Il passaggio ha impiegato troppo tempo ed è stato interrotto.',
  stillShown: () => 'L’elemento era ancora visibile allo scadere del tempo.',
  noDownload: () => 'Il clic non ha scaricato nessun file.',
  browserNotInstalled: (p) =>
    `${p.browser} non è installato su questo computer: installalo, oppure scegli Chromium nelle impostazioni del progetto.`,
  pageError: (p) => `La pagina ha avuto un errore: «${p.message}».`,
  noTab: () => 'Il clic non ha aperto una nuova scheda.',
  downloadName: (p) =>
    `Il file scaricato si chiama «${p.received}», senza «${p.expected}» nel nome.`,
  badCode: () =>
    'Il codice dell’elemento nella pagina non è valido: controllalo, o riconosci l’elemento in un altro modo.',
  unknown: () => 'Il passaggio non è riuscito per un errore imprevisto (dettagli qui sotto).',
}
