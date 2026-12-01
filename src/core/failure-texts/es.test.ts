import { describe, expect, it } from 'vitest'
import { failureText, type Failure } from '../failures.js'

const es = (code: Failure['code'], params: Failure['params'] = {}) =>
  failureText({ stepIndex: 0, raw: '', code, params }, 'es')

describe('Spanish failure texts', () => {
  it('reads each kind of failure', () => {
    expect(es('notFound')).toBe(
      'Ningún elemento coincide: comprueba su texto o su tipo de elemento en la página.',
    )
    expect(es('expectationFailed', { check: 'expectEnabled', what: 'Buy' })).toBe(
      '«Buy» no está activado.',
    )
    expect(es('expectationFailed', { check: 'expectEnabled', what: 'Buy', not: 1 })).toBe(
      '«Buy» sigue activado.',
    )
    expect(
      es('expectationFailed', {
        check: 'expectText',
        what: 'Total',
        expected: '10',
        received: '9',
      }),
    ).toBe('«Total» muestra «9»: no contiene «10».')
    expect(es('expectationFailed', { check: 'nope' })).toBe(
      'La comprobación no pasó: la página no está en el estado esperado.',
    )
    expect(es('lookChanged', { changed: 0.015 })).toBe(
      'La apariencia cambió: el 1,5 % de la zona es diferente.',
    )
    expect(es('pageError', { message: 'x is undefined' })).toBe(
      'La página tuvo un error: «x is undefined».',
    )
    expect(es('downloadName', { received: 'a.txt', expected: 'pdf' })).toBe(
      'El archivo descargado se llama «a.txt», sin «pdf» en su nombre.',
    )
  })
})
