import { describe, expect, it } from 'vitest'
import type { AriaRole, Step, Target } from '../schema.js'
import * as italian from './it.js'

const { stepPhrase: say, targetPhrase: name } = italian
const buy: Target = { by: 'role', role: 'button', name: 'Acquista' }
const box: Target = { by: 'role', role: 'checkbox', name: 'Condizioni' }

describe('Italian targets', () => {
  it('names a role with its article: il, lo, la, l’', () => {
    const role = (role: AriaRole, nth?: number, last?: true) =>
      name({ by: 'role', role, nth, last })
    expect(name(buy)).toBe('il pulsante «Acquista»')
    expect(role('search')).toBe('lo spazio di ricerca')
    expect(role('checkbox')).toBe('la casella di spunta')
    expect(role('img')).toBe('l’immagine')
    expect(role('region')).toBe('l’area')
    expect(role('alert')).toBe('l’elemento alert')
    expect(role('button', 2)).toBe('il 2º pulsante')
    expect(role('checkbox', 2)).toBe('la 2ª casella di spunta')
    expect(role('button', 8)).toBe('l’8º pulsante')
    expect(role('tab', 11)).toBe('l’11ª scheda')
    expect(role('button', 18)).toBe('il 18º pulsante')
    expect(role('button', undefined, true)).toBe('l’ultimo pulsante')
    expect(role('checkbox', undefined, true)).toBe('l’ultima casella di spunta')
  })
  it('the one that contains, inside an area, in an embedded frame', () => {
    expect(name({ by: 'role', role: 'listitem', hasText: 'Ordine 42' })).toBe(
      'la voce di elenco che contiene «Ordine 42»',
    )
    const t: Target = {
      ...buy,
      nth: 2,
      within: {
        by: 'role',
        role: 'region',
        name: 'Prodotto B',
        within: { by: 'role', role: 'form' },
      },
    }
    expect(name(t)).toBe('il 2º pulsante «Acquista» nell’area «Prodotto B» nel modulo')
    expect(name({ ...buy, within: { by: 'role', role: 'search' } })).toBe(
      'il pulsante «Acquista» nello spazio di ricerca',
    )
    expect(name({ ...buy, frame: { title: 'Pagamento' } })).toBe(
      'il pulsante «Acquista» nel riquadro incorporato «Pagamento»',
    )
    expect(name({ ...buy, frame: { nth: 2 } })).toBe(
      'il pulsante «Acquista» nel 2º riquadro incorporato',
    )
    expect(name({ ...buy, within: { by: 'text', text: 'Carrello' } })).toBe(
      'il pulsante «Acquista» in «Carrello»',
    )
  })
  it.each([
    [{ by: 'placeholder', text: 'Email' }, 'il campo con il testo indicativo «Email»'],
    [{ by: 'label', text: 'Email' }, '«Email»'],
    [{ by: 'text', text: 'Ciao' }, '«Ciao»'],
    [{ by: 'alt', text: 'Logo' }, 'l’immagine «Logo»'],
    [{ by: 'title', text: 'Aiuto' }, 'l’elemento con il suggerimento «Aiuto»'],
    [{ by: 'testId', text: 'cart' }, 'l’elemento con l’ID di test «cart»'],
    [{ by: 'css', text: 'div.card' }, 'l’elemento corrispondente a «div.card»'],
    [{ by: 'alt', text: 'Logo', nth: 2 }, 'la 2ª immagine «Logo»'],
    [{ by: 'text', text: 'Ciao', last: true }, 'l’ultimo «Ciao»'],
  ] as [Target, string][])('names %o', (target, phrase) => {
    expect(name(target)).toBe(phrase)
  })
})

describe('Italian steps', () => {
  const q: Target = { by: 'label', text: 'Q' }
  it.each([
    [{ action: 'goto', path: '/a' }, 'Andare a /a'],
    [{ action: 'click', target: buy }, 'Fare clic sul pulsante «Acquista»'],
    [{ action: 'click', target: box }, 'Fare clic sulla casella di spunta «Condizioni»'],
    [{ action: 'click', target: { by: 'role', role: 'img' } }, 'Fare clic sull’immagine'],
    [
      { action: 'click', target: { by: 'role', role: 'search' } },
      'Fare clic sullo spazio di ricerca',
    ],
    [{ action: 'click', target: buy, double: true }, 'Fare doppio clic sul pulsante «Acquista»'],
    [{ action: 'click', target: buy, button: 'right' }, 'Fare clic destro sul pulsante «Acquista»'],
    [
      { action: 'click', target: buy, opensTab: true },
      'Fare clic sul pulsante «Acquista», che apre una nuova scheda',
    ],
    [
      { action: 'click', target: buy, download: {} },
      'Fare clic sul pulsante «Acquista» e scaricare un file',
    ],
    [
      { action: 'click', target: buy, download: { name: 'pdf' } },
      'Fare clic sul pulsante «Acquista» e scaricare un file il cui nome contiene «pdf»',
    ],
    [{ action: 'fill', target: q, value: 'ab' }, 'Compilare «Q» con «ab»'],
    [{ action: 'fill', target: q, value: '{{PASSWORD}}' }, 'Compilare «Q» con ••••'],
    [{ action: 'fill', target: q, value: '' }, 'Svuotare «Q»'],
    [
      { action: 'fill', target: q, value: 'ab', sequentially: true },
      'Digitare «ab» in «Q» tasto per tasto',
    ],
    [
      { action: 'select', target: { by: 'role', role: 'combobox' }, options: ['S', '{{M}}'] },
      'Selezionare «S», •••• nell’elenco a discesa',
    ],
    [{ action: 'check', target: box, checked: true }, 'Spuntare la casella di spunta «Condizioni»'],
    [
      { action: 'check', target: box, checked: false },
      'Togliere la spunta alla casella di spunta «Condizioni»',
    ],
    [{ action: 'press', key: 'Enter' }, 'Premere «Enter»'],
    [
      { action: 'press', key: 'Enter', target: { by: 'role', role: 'textbox', name: 'Cerca' } },
      'Premere «Enter» nel campo «Cerca»',
    ],
    [{ action: 'wait', ms: 500 }, 'Attendere 500 ms'],
    [
      { action: 'scroll', direction: 'down', screens: 2 },
      'Scorrere la pagina di 2 schermate verso il basso',
    ],
    [
      { action: 'scroll', direction: 'up', screens: 1 },
      'Scorrere la pagina di 1 schermata verso l’alto',
    ],
    [
      { action: 'waitFor', target: buy, state: 'visible', seconds: 30 },
      'Attendere che il pulsante «Acquista» compaia (al massimo 30 s)',
    ],
    [
      { action: 'waitFor', target: buy, state: 'hidden', seconds: 5 },
      'Attendere che il pulsante «Acquista» scompaia (al massimo 5 s)',
    ],
    [{ action: 'hover', target: buy }, 'Passare il mouse sul pulsante «Acquista»'],
    [{ action: 'scrollTo', target: buy }, 'Scorrere fino al pulsante «Acquista»'],
    [{ action: 'scrollTo', target: { by: 'role', role: 'region' } }, 'Scorrere fino all’area'],
    [
      { action: 'upload', target: q, files: ['cv.pdf', 'foto.png'] },
      'Caricare «cv.pdf», «foto.png» in «Q»',
    ],
    [
      { action: 'drag', target: buy, to: { by: 'role', role: 'list', name: 'Fatto' } },
      'Trascinare il pulsante «Acquista» sull’elenco «Fatto»',
    ],
    [{ action: 'focus', target: buy }, 'Mettere il cursore sul pulsante «Acquista»'],
    [{ action: 'tap', target: buy }, 'Toccare il pulsante «Acquista»'],
    [{ action: 'goBack' }, 'Tornare indietro'],
    [{ action: 'goForward' }, 'Andare avanti'],
    [{ action: 'reload' }, 'Ricaricare la pagina'],
    [{ action: 'firstTab' }, 'Tornare alla prima scheda'],
    [
      { action: 'dialog', accept: true, answer: 'Bob' },
      'Alla prossima finestra di dialogo, accettare rispondendo «Bob»',
    ],
    [{ action: 'dialog', accept: false }, 'Alla prossima finestra di dialogo, rifiutare'],
    [
      { action: 'expectDialog', text: 'Sicuro?' },
      'Verificare che il messaggio dell’ultima finestra di dialogo contenga «Sicuro?»',
    ],
    [
      { action: 'expectVisible', target: { by: 'text', text: '1 articolo' } },
      'Verificare che «1 articolo» sia visibile',
    ],
    [
      { action: 'expectHidden', target: buy },
      'Verificare che il pulsante «Acquista» non sia visibile',
    ],
    [
      { action: 'expectUrl', path: '/a', exact: true },
      'Verificare che l’indirizzo sia esattamente /a',
    ],
    [{ action: 'expectUrl', path: '/a' }, 'Verificare che l’indirizzo contenga /a'],
    [{ action: 'expectTitle', text: 'Negozio' }, 'Verificare che il titolo contenga «Negozio»'],
    [
      { action: 'expectValue', target: q, values: ['a', '{{S}}'] },
      'Verificare che «Q» abbia i valori «a», ••••',
    ],
    [
      { action: 'expectText', target: buy, text: 'Ciao', exact: true },
      'Verificare che il pulsante «Acquista» abbia esattamente il testo «Ciao»',
    ],
    [
      { action: 'expectText', target: buy, text: 'Ciao', not: true },
      'Verificare che il pulsante «Acquista» non contenga il testo «Ciao»',
    ],
    [
      { action: 'expectCount', target: buy, count: 1 },
      'Verificare che 1 elemento corrisponda al pulsante «Acquista»',
    ],
    [
      { action: 'expectCount', target: box, count: 3 },
      'Verificare che 3 elementi corrispondano alla casella di spunta «Condizioni»',
    ],
    [
      { action: 'expectCount', target: buy, count: 1, not: true },
      'Verificare che il numero di elementi corrispondenti al pulsante «Acquista» non sia 1',
    ],
    [
      { action: 'expectAttribute', target: buy, name: 'href', value: '/a' },
      'Verificare che il pulsante «Acquista» abbia l’attributo «href» con il valore «/a»',
    ],
    [{ action: 'screenshot', name: 'Carrello' }, 'Fare uno screenshot «Carrello»'],
    [
      { action: 'screenshot', name: 'Tutto', full: true },
      'Fare uno screenshot di tutta la pagina «Tutto»',
    ],
    [
      {
        action: 'screenshot',
        name: 'Uno',
        target: { by: 'role', role: 'region', name: 'Carrello' },
      },
      'Fare uno screenshot dell’area «Carrello» «Uno»',
    ],
    [
      { action: 'expectPageLook', name: 'Home' },
      'Verificare che la pagina abbia lo stesso aspetto di «Home»',
    ],
    [
      { action: 'expectPageLook', name: 'Home', full: true, mask: [buy, buy] },
      'Verificare che tutta la pagina abbia lo stesso aspetto di «Home» (ignorando 2 zone)',
    ],
    [
      { action: 'expectLook', target: box, name: 'Box', mask: [buy] },
      'Verificare che la casella di spunta «Condizioni» abbia lo stesso aspetto di «Box» (ignorando 1 zona)',
    ],
  ] as [Step, string][])('%o', (step, phrase) => {
    expect(say(step)).toBe(phrase)
  })
})

describe('Italian state checks agree with the gender', () => {
  it.each([
    ['expectEnabled', 'sia attivo', 'non sia attiva'],
    ['expectDisabled', 'sia disattivato', 'non sia disattivata'],
    ['expectChecked', 'sia spuntato', 'non sia spuntata'],
    ['expectEditable', 'sia modificabile', 'non sia modificabile'],
    ['expectEmpty', 'sia vuoto', 'non sia vuota'],
    ['expectFocused', 'abbia il focus', 'non abbia il focus'],
    [
      'expectInViewport',
      'sia sullo schermo senza scorrere',
      'non sia sullo schermo senza scorrere',
    ],
    ['expectAttached', 'sia nella pagina, anche se nascosto', 'non sia nella pagina'],
  ])('%s', (action, yes, no) => {
    expect(say({ action, target: buy } as Step)).toBe(
      `Verificare che il pulsante «Acquista» ${yes}`,
    )
    expect(say({ action, target: box, not: true } as Step)).toBe(
      `Verificare che la casella di spunta «Condizioni» ${no}`,
    )
  })
  it('a hidden feminine element', () => {
    expect(say({ action: 'expectAttached', target: box })).toBe(
      'Verificare che la casella di spunta «Condizioni» sia nella pagina, anche se nascosta',
    )
  })
})
