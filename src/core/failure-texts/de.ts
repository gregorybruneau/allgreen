import type { Failure, FailureCode } from '../failures.js'

type Texts = Record<FailureCode, (p: Failure['params']) => string>

/** The state checks' sentences: "ist nicht aktiviert", or with `not` "ist noch aktiviert". */
function states(p: Failure['params']): Record<string, string | false> {
  const w = p.what
  const out: Record<string, string | false> = {}
  for (const [check, state] of Object.entries({
    expectAttached: 'auf der Seite',
    expectEnabled: 'aktiviert',
    expectDisabled: 'deaktiviert',
    expectChecked: 'angehakt',
    expectEditable: 'bearbeitbar',
    expectEmpty: 'leer',
    expectInViewport: 'ohne Scrollen sichtbar',
  }))
    out[check] = !!w && (p.not ? `„${w}“ ist noch ${state}.` : `„${w}“ ist nicht ${state}.`)
  out.expectFocused = !!w && (p.not ? `„${w}“ hat noch den Fokus.` : `„${w}“ hat keinen Fokus.`)
  return out
}

/** A share (0..1) as a percentage: one decimal at most, comma and space. */
const percent = (share: number): string =>
  `${String(Math.round(share * 1000) / 10).replace('.', ',')}\u00a0%`

export const texts: Texts = {
  notFound: () => 'Kein Element passt: Prüfen Sie seinen Text oder seine Elementart auf der Seite.',
  ambiguous: (p) =>
    `${p.count} Elemente passen: Geben Sie an, welches gemeint ist (seine Position oder den Bereich, in dem es liegt).`,
  expectationFailed: (p) =>
    ({
      expectVisible: p.what && `„${p.what}“ wird auf der Seite nicht angezeigt.`,
      expectHidden: p.what && `„${p.what}“ wird auf der Seite noch angezeigt.`,
      expectUrl:
        p.expected &&
        (p.received
          ? `Die Adresse der Seite war ${p.received}: Sie enthält ${p.expected} nicht.`
          : `Die Adresse der Seite enthält ${p.expected} nicht.`),
      expectDialog:
        p.expected &&
        (p.received
          ? `Der letzte Dialog lautete „${p.received}“: Das enthält „${p.expected}“ nicht.`
          : `Es wurde kein Dialog angezeigt, also lautete keiner „${p.expected}“.`),
      expectTitle:
        p.expected &&
        (p.received !== undefined
          ? `Der Titel der Seite war „${p.received}“: Er enthält „${p.expected}“ nicht.`
          : `Der Titel der Seite enthält „${p.expected}“ nicht.`),
      expectValue:
        p.expected !== undefined &&
        p.received !== undefined &&
        `Das Feld enthält „${p.received}“ statt „${p.expected}“.`,
      expectText:
        p.what &&
        p.expected !== undefined &&
        (p.not
          ? `„${p.what}“ ${p.exact ? 'hat noch genau den Text' : 'enthält noch'} „${p.expected}“.`
          : p.received !== undefined
            ? p.exact
              ? `„${p.what}“ zeigt „${p.received}“ statt „${p.expected}“.`
              : `„${p.what}“ zeigt „${p.received}“: Das enthält „${p.expected}“ nicht.`
            : p.exact
              ? `„${p.what}“ hat nicht genau den Text „${p.expected}“.`
              : `„${p.what}“ enthält „${p.expected}“ nicht.`),
      expectCount:
        p.what &&
        (p.not
          ? `Genau ${p.expected} Elemente passen zu „${p.what}“.`
          : p.received !== undefined
            ? `${p.received} Elemente passen zu „${p.what}“ statt ${p.expected}.`
            : `Die Anzahl der Elemente, die zu „${p.what}“ passen, ist nicht ${p.expected}.`),
      expectAttribute:
        p.what &&
        p.name &&
        (p.not
          ? `„${p.what}“ hat noch das Attribut „${p.name}“ mit dem Wert „${p.expected}“.`
          : p.received !== undefined
            ? `„${p.what}“ hat das Attribut „${p.name}“ mit dem Wert „${p.received}“ statt „${p.expected}“.`
            : `„${p.what}“ hat das Attribut „${p.name}“ nicht mit dem Wert „${p.expected}“.`),
      ...states(p),
    })[String(p.check)] ||
    'Die Prüfung ist fehlgeschlagen: Die Seite ist nicht im erwarteten Zustand.',
  lookChanged: (p) =>
    p.changed === undefined
      ? 'Das Aussehen hat sich geändert.'
      : `Das Aussehen hat sich geändert: ${percent(Number(p.changed))} des Bereichs sind anders.`,
  lookUnstable: () =>
    'Die Seite hat sich ständig verändert: Fügen Sie die Bereiche, die sich ändern, zu den ignorierten Bereichen hinzu.',
  lookSize: (p) => `Die Größe ist nicht mehr dieselbe: ${p.received} statt ${p.expected}.`,
  siteUnreachable: (p) =>
    `Die Website ist unter ${p.url} nicht erreichbar: Prüfen Sie, ob sie läuft und die Adresse stimmt.`,
  timeout: () => 'Der Schritt hat zu lange gedauert und wurde abgebrochen.',
  stillShown: () => 'Das Element wurde nach Ablauf der Zeit noch angezeigt.',
  noDownload: () => 'Der Klick hat keine Datei heruntergeladen.',
  browserNotInstalled: (p) =>
    `${p.browser} ist auf diesem Computer nicht installiert: Installieren Sie ihn oder wählen Sie Chromium in den Projekteinstellungen.`,
  pageError: (p) => `Die Seite hatte einen Fehler: „${p.message}“.`,
  noTab: () => 'Der Klick hat keinen neuen Tab geöffnet.',
  downloadName: (p) =>
    `Die heruntergeladene Datei heißt „${p.received}“, ohne „${p.expected}“ im Namen.`,
  badCode: () =>
    'Der Code des Elements in der Seite ist ungültig: Prüfen Sie ihn oder beschreiben Sie das Element auf andere Weise.',
  unknown: () => 'Der Schritt ist mit einem unerwarteten Fehler fehlgeschlagen (Details unten).',
}
