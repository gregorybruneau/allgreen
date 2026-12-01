import { describe, expect, it } from 'vitest'
import type { AriaRole, Step, Target } from '../schema.js'
import { stepPhrase, targetPhrase } from './de.js'

const buy: Target = { by: 'role', role: 'button', name: 'Kaufen' }
const terms: Target = { by: 'role', role: 'checkbox', name: 'AGB' }
const q: Target = { by: 'label', text: 'Suche' }

describe('German targets', () => {
  it('names a role with its name', () => {
    expect(targetPhrase(buy)).toBe('die Schaltfläche „Kaufen“')
  })
  it('articles, ordinals and "letzte" agree with the gender and the case', () => {
    const de = (role: AriaRole, more: Partial<Target> = {}) =>
      targetPhrase({ by: 'role', role, ...more } as Target)
    expect(de('link')).toBe('der Link')
    expect(de('button')).toBe('die Schaltfläche')
    expect(de('textbox')).toBe('das Textfeld')
    expect(de('link', { nth: 2 })).toBe('der 2. Link')
    expect(de('button', { nth: 2 })).toBe('die 2. Schaltfläche')
    expect(de('textbox', { nth: 3 })).toBe('das 3. Textfeld')
    expect(de('link', { last: true })).toBe('der letzte Link')
    expect(de('button', { last: true })).toBe('die letzte Schaltfläche')
    expect(de('textbox', { last: true })).toBe('das letzte Textfeld')
    expect(de('marquee', { nth: 2 })).toBe('das 2. Element vom Typ marquee')
    const lastLink: Target = { by: 'role', role: 'link', last: true }
    expect(stepPhrase({ action: 'click', target: lastLink })).toBe('Auf den letzten Link klicken')
    expect(stepPhrase({ action: 'scrollTo', target: lastLink })).toBe('Zum letzten Link scrollen')
    expect(stepPhrase({ action: 'scrollTo', target: buy })).toBe(
      'Zur Schaltfläche „Kaufen“ scrollen',
    )
  })
  it('a relative clause agrees in gender and closes with a comma when the sentence goes on', () => {
    expect(targetPhrase({ by: 'role', role: 'listitem', hasText: 'Bestellung 42' })).toBe(
      'der Listeneintrag, der „Bestellung 42“ enthält',
    )
    expect(targetPhrase({ by: 'role', role: 'row', hasText: 'A' })).toBe(
      'die Tabellenzeile, die „A“ enthält',
    )
    expect(targetPhrase({ by: 'text', text: 'Karte', hasText: 'A' })).toBe(
      'das Element „Karte“, das „A“ enthält',
    )
    expect(stepPhrase({ action: 'click', target: { by: 'role', role: 'row', hasText: 'A' } })).toBe(
      'Auf die Tabellenzeile, die „A“ enthält, klicken',
    )
    expect(
      targetPhrase({
        by: 'role',
        role: 'row',
        hasText: 'A',
        within: { by: 'role', role: 'table', name: 'Bestellungen' },
      }),
    ).toBe('die Tabellenzeile, die „A“ enthält, in der Tabelle „Bestellungen“')
  })
  it('nests areas in the dative', () => {
    const t: Target = {
      ...buy,
      nth: 2,
      within: {
        by: 'role',
        role: 'region',
        name: 'Produkt B',
        within: { by: 'role', role: 'form', last: true },
      },
    }
    expect(targetPhrase(t)).toBe(
      'die 2. Schaltfläche „Kaufen“ im Bereich „Produkt B“ im letzten Formular',
    )
  })
  it('embedded frames, by title and by position', () => {
    expect(targetPhrase({ ...buy, frame: { title: 'Zahlung' } })).toBe(
      'die Schaltfläche „Kaufen“ im eingebetteten Rahmen „Zahlung“',
    )
    expect(targetPhrase({ ...buy, frame: { nth: 2 } })).toBe(
      'die Schaltfläche „Kaufen“ im 2. eingebetteten Rahmen',
    )
  })
  it.each([
    [{ by: 'placeholder', text: 'E-Mail' }, 'das Feld mit dem Hinweistext „E-Mail“'],
    [{ by: 'label', text: 'Name' }, '„Name“'],
    [{ by: 'text', text: 'Hallo' }, '„Hallo“'],
    [{ by: 'text', text: 'Hallo', nth: 2 }, 'das 2. Element „Hallo“'],
    [{ by: 'alt', text: 'Logo' }, 'das Bild „Logo“'],
    [{ by: 'title', text: 'Hilfe' }, 'das Element mit dem Tooltip „Hilfe“'],
    [{ by: 'testId', text: 'cart' }, 'das Element mit der Test-ID „cart“'],
    [{ by: 'css', text: 'div.card' }, 'das Element mit dem Code „div.card“'],
  ] as [Target, string][])('names %o', (target, phrase) => {
    expect(targetPhrase(target)).toBe(phrase)
  })
})

describe('German steps', () => {
  it.each([
    [{ action: 'goto', path: '/kasse' }, 'Zur Seite /kasse gehen'],
    [{ action: 'click', target: buy }, 'Auf die Schaltfläche „Kaufen“ klicken'],
    [{ action: 'click', target: buy, double: true }, 'Auf die Schaltfläche „Kaufen“ doppelklicken'],
    [
      { action: 'click', target: buy, button: 'right' },
      'Mit der rechten Maustaste auf die Schaltfläche „Kaufen“ klicken',
    ],
    [
      { action: 'click', target: buy, opensTab: true },
      'Auf die Schaltfläche „Kaufen“ klicken, was einen neuen Tab öffnet',
    ],
    [
      { action: 'click', target: buy, download: { name: 'pdf' } },
      'Auf die Schaltfläche „Kaufen“ klicken und eine Datei herunterladen, deren Name „pdf“ enthält',
    ],
    [{ action: 'fill', target: q, value: 'Schuhe' }, '„Suche“ mit „Schuhe“ ausfüllen'],
    [
      { action: 'fill', target: { by: 'label', text: 'Passwort' }, value: '{{PASSWORD}}' },
      '„Passwort“ mit •••• ausfüllen',
    ],
    [{ action: 'fill', target: q, value: '' }, '„Suche“ leeren'],
    [
      {
        action: 'fill',
        target: { by: 'role', role: 'textbox', name: 'Suche' },
        value: 'ab',
        sequentially: true,
      },
      '„ab“ Taste für Taste ins Textfeld „Suche“ eingeben',
    ],
    [
      { action: 'select', target: { by: 'label', text: 'Größen' }, options: ['S', '{{M}}'] },
      '„S“, •••• in „Größen“ auswählen',
    ],
    [{ action: 'check', target: terms, checked: true }, 'Haken beim Kontrollkästchen „AGB“ setzen'],
    [
      { action: 'check', target: terms, checked: false },
      'Haken beim Kontrollkästchen „AGB“ entfernen',
    ],
    [{ action: 'press', key: 'Enter' }, 'Taste „Enter“ drücken'],
    [{ action: 'press', key: 'Enter', target: q }, 'Taste „Enter“ in „Suche“ drücken'],
    [
      { action: 'scroll', direction: 'down', screens: 2 },
      'Die Seite um 2 Bildschirme nach unten scrollen',
    ],
    [
      { action: 'scroll', direction: 'up', screens: 1 },
      'Die Seite um 1 Bildschirm nach oben scrollen',
    ],
    [
      { action: 'waitFor', target: buy, state: 'visible', seconds: 30 },
      'Warten, bis die Schaltfläche „Kaufen“ erscheint (höchstens 30 s)',
    ],
    [
      { action: 'waitFor', target: buy, state: 'hidden', seconds: 5 },
      'Warten, bis die Schaltfläche „Kaufen“ verschwindet (höchstens 5 s)',
    ],
    [
      { action: 'expectVisible', target: buy },
      'Prüfen, dass die Schaltfläche „Kaufen“ sichtbar ist',
    ],
    [
      { action: 'expectHidden', target: buy },
      'Prüfen, dass die Schaltfläche „Kaufen“ nicht sichtbar ist',
    ],
    [
      { action: 'expectText', target: buy, text: 'Hi', exact: true },
      'Prüfen, dass die Schaltfläche „Kaufen“ genau den Text „Hi“ hat',
    ],
    [
      { action: 'expectText', target: buy, text: 'Hi', not: true },
      'Prüfen, dass die Schaltfläche „Kaufen“ den Text „Hi“ nicht enthält',
    ],
    [
      { action: 'expectCount', target: buy, count: 1 },
      'Prüfen, dass die Schaltfläche „Kaufen“ genau 1-mal vorhanden ist',
    ],
    [
      { action: 'expectCount', target: buy, count: 3 },
      'Prüfen, dass die Schaltfläche „Kaufen“ genau 3-mal vorhanden ist',
    ],
    [
      { action: 'expectCount', target: buy, count: 3, not: true },
      'Prüfen, dass die Schaltfläche „Kaufen“ nicht genau 3-mal vorhanden ist',
    ],
    [
      { action: 'expectAttribute', target: buy, name: 'href', value: '/a' },
      'Prüfen, dass die Schaltfläche „Kaufen“ das Attribut „href“ mit dem Wert „/a“ hat',
    ],
    [{ action: 'screenshot', name: 'Warenkorb' }, 'Bildschirmfoto „Warenkorb“ aufnehmen'],
    [
      { action: 'screenshot', name: 'Alles', full: true },
      'Bildschirmfoto „Alles“ der ganzen Seite aufnehmen',
    ],
    [
      {
        action: 'screenshot',
        name: 'Eins',
        target: { by: 'role', role: 'region', name: 'Warenkorb' },
      },
      'Bildschirmfoto „Eins“ vom Bereich „Warenkorb“ aufnehmen',
    ],
    [
      { action: 'expectPageLook', name: 'Start', full: true, mask: [buy, buy] },
      'Prüfen, dass die ganze Seite genauso aussieht wie „Start“ (2 Bereiche ignoriert)',
    ],
    [
      { action: 'expectLook', target: buy, name: 'Knopf', mask: [buy] },
      'Prüfen, dass die Schaltfläche „Kaufen“ genauso aussieht wie „Knopf“ (1 Bereich ignoriert)',
    ],
    [
      { action: 'dialog', accept: true, answer: 'Bob' },
      'Beim nächsten Dialog „Bob“ eingeben und bestätigen',
    ],
    [{ action: 'dialog', accept: false }, 'Beim nächsten Dialog ablehnen'],
    [
      { action: 'expectDialog', text: 'Sicher?' },
      'Prüfen, dass die Meldung des letzten Dialogs „Sicher?“ enthält',
    ],
    [{ action: 'firstTab' }, 'Zum ersten Tab zurückkehren'],
    [{ action: 'goBack' }, 'Zurückgehen'],
    [{ action: 'goForward' }, 'Vorwärtsgehen'],
    [{ action: 'reload' }, 'Die Seite neu laden'],
    [{ action: 'focus', target: buy }, 'Die Schaltfläche „Kaufen“ fokussieren'],
    [{ action: 'tap', target: buy }, 'Die Schaltfläche „Kaufen“ antippen'],
    [
      { action: 'drag', target: buy, to: { by: 'role', role: 'region', name: 'Korb' } },
      'Die Schaltfläche „Kaufen“ auf den Bereich „Korb“ ziehen',
    ],
    [
      { action: 'upload', target: { by: 'label', text: 'Lebenslauf' }, files: ['cv.pdf'] },
      '„cv.pdf“ in „Lebenslauf“ hochladen',
    ],
    [{ action: 'wait', ms: 500 }, '500 ms warten'],
  ] as [Step, string][])('%o', (step, phrase) => {
    expect(stepPhrase(step)).toBe(phrase)
  })

  it.each([
    [
      'expectAttached',
      'auf der Seite vorhanden ist, auch wenn unsichtbar',
      'nicht auf der Seite vorhanden ist',
    ],
    ['expectEnabled', 'aktiviert ist', 'nicht aktiviert ist'],
    ['expectDisabled', 'deaktiviert ist', 'nicht deaktiviert ist'],
    ['expectChecked', 'angehakt ist', 'nicht angehakt ist'],
    ['expectEditable', 'bearbeitbar ist', 'nicht bearbeitbar ist'],
    ['expectEmpty', 'leer ist', 'nicht leer ist'],
    ['expectFocused', 'den Fokus hat', 'nicht den Fokus hat'],
    [
      'expectInViewport',
      'ohne Scrollen auf dem Bildschirm zu sehen ist',
      'ohne Scrollen nicht auf dem Bildschirm zu sehen ist',
    ],
  ])('%s and its opposite', (action, yes, no) => {
    expect(stepPhrase({ action, target: terms } as Step)).toBe(
      `Prüfen, dass das Kontrollkästchen „AGB“ ${yes}`,
    )
    expect(stepPhrase({ action, target: terms, not: true } as Step)).toBe(
      `Prüfen, dass das Kontrollkästchen „AGB“ ${no}`,
    )
  })

  it('a state check on an element with a relative clause closes it before the verb', () => {
    const row: Target = { by: 'role', role: 'row', hasText: 'A' }
    expect(stepPhrase({ action: 'expectVisible', target: row })).toBe(
      'Prüfen, dass die Tabellenzeile, die „A“ enthält, sichtbar ist',
    )
  })
})
