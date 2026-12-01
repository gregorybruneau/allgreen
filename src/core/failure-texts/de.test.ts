import { describe, expect, it } from 'vitest'
import { failureText, type Failure } from '../failures.js'

const say = (code: Failure['code'], params: Failure['params'] = {}) =>
  failureText({ stepIndex: 0, code, params, raw: '' }, 'de')

describe('German failure texts', () => {
  it('no element found', () => {
    expect(say('notFound')).toBe(
      'Kein Element passt: Prüfen Sie seinen Text oder seine Elementart auf der Seite.',
    )
  })
  it('a state check and its opposite', () => {
    expect(say('expectationFailed', { check: 'expectEnabled', what: 'Kaufen' })).toBe(
      '„Kaufen“ ist nicht aktiviert.',
    )
    expect(say('expectationFailed', { check: 'expectEnabled', what: 'Kaufen', not: 1 })).toBe(
      '„Kaufen“ ist noch aktiviert.',
    )
  })
  it('a text with what the page showed', () => {
    expect(
      say('expectationFailed', {
        check: 'expectText',
        what: 'Summe',
        expected: '10',
        received: '12',
      }),
    ).toBe('„Summe“ zeigt „12“: Das enthält „10“ nicht.')
  })
  it('a changed look, with a German percentage', () => {
    expect(say('lookChanged', { changed: 0.015 })).toBe(
      'Das Aussehen hat sich geändert: 1,5\u00a0% des Bereichs sind anders.',
    )
  })
  it('an error in the page', () => {
    expect(say('pageError', { message: 'x is not defined' })).toBe(
      'Die Seite hatte einen Fehler: „x is not defined“.',
    )
  })
  it('a downloaded file with the wrong name', () => {
    expect(say('downloadName', { expected: 'pdf', received: 'a.txt' })).toBe(
      'Die heruntergeladene Datei heißt „a.txt“, ohne „pdf“ im Namen.',
    )
  })
})
