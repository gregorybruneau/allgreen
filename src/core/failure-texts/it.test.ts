import { describe, expect, test } from 'vitest'
import { failureText, type Failure } from '../failures.js'

const say = (code: Failure['code'], params: Failure['params'] = {}) =>
  failureText({ stepIndex: 1, code, params, raw: '' }, 'it')

describe('Italian failure texts', () => {
  test('notFound', () => {
    expect(say('notFound')).toBe(
      'Nessun elemento corrisponde: controlla il suo testo o il suo tipo di elemento nella pagina.',
    )
  })
  test('a state check and its opposite', () => {
    const p = { check: 'expectEnabled', what: 'Acquista' }
    expect(say('expectationFailed', p)).toBe('«Acquista» non è attivo.')
    expect(say('expectationFailed', { ...p, not: 1 })).toBe('«Acquista» è ancora attivo.')
    expect(say('expectationFailed', { check: 'expectFocused', what: 'Q', not: 1 })).toBe(
      '«Q» ha ancora il focus.',
    )
  })
  test('expectText with what was received', () => {
    expect(
      say('expectationFailed', {
        check: 'expectText',
        what: 'Totale',
        expected: '10 €',
        received: '12 €',
      }),
    ).toBe('«Totale» mostra «12 €»: non contiene «10 €».')
  })
  test('an unknown check keeps the general sentence', () => {
    expect(say('expectationFailed')).toBe(
      'La verifica non è riuscita: la pagina non è nello stato atteso.',
    )
  })
  test('lookChanged with a percentage, and its article', () => {
    expect(say('lookChanged', { changed: 0.025 })).toBe(
      'L’aspetto è cambiato: il 2,5% della zona è diverso.',
    )
    expect(say('lookChanged', { changed: 0.015 })).toBe(
      'L’aspetto è cambiato: l’1,5% della zona è diverso.',
    )
    expect(say('lookChanged', { changed: 0.08 })).toBe(
      'L’aspetto è cambiato: l’8% della zona è diverso.',
    )
    expect(say('lookChanged', { changed: 0.18 })).toBe(
      'L’aspetto è cambiato: il 18% della zona è diverso.',
    )
    expect(say('lookChanged')).toBe('L’aspetto è cambiato.')
  })
  test('pageError', () => {
    expect(say('pageError', { message: 'x is undefined' })).toBe(
      'La pagina ha avuto un errore: «x is undefined».',
    )
  })
  test('downloadName', () => {
    expect(say('downloadName', { expected: 'fattura', received: 'report.pdf' })).toBe(
      'Il file scaricato si chiama «report.pdf», senza «fattura» nel nome.',
    )
  })
})
