import { describe, expect, it } from 'vitest'
import type { AriaRole, Step, Target } from '../schema.js'
import { stepPhrase, targetPhrase } from './es.js'

const buy: Target = { by: 'role', role: 'button', name: 'Buy' }
const box: Target = { by: 'role', role: 'checkbox', name: 'Terms' }
const cart: Target = { by: 'role', role: 'region', name: 'Cart' }
const q: Target = { by: 'label', text: 'Q' }

describe('Spanish targets', () => {
  it('agree article, ordinal and last with the role noun', () => {
    const es = (role: AriaRole, nth?: number, last?: true) =>
      targetPhrase({ by: 'role', role, nth, last })
    expect(es('button')).toBe('el botón')
    expect(es('region')).toBe('la región')
    expect(es('button', 2)).toBe('el 2.º botón')
    expect(es('checkbox', 2)).toBe('la 2.ª casilla')
    expect(es('button', undefined, true)).toBe('el último botón')
    expect(es('checkbox', undefined, true)).toBe('la última casilla')
    expect(es('alert', 3)).toBe('el 3.º elemento alert')
    expect(targetPhrase(buy)).toBe('el botón «Buy»')
  })
  it('reads hasText, a nested area and frames', () => {
    expect(targetPhrase({ by: 'role', role: 'listitem', hasText: 'Order 42' })).toBe(
      'el elemento de lista que contiene «Order 42»',
    )
    expect(
      targetPhrase({
        ...buy,
        nth: 2,
        within: { ...cart, within: { by: 'role', role: 'main' } },
      }),
    ).toBe('el 2.º botón «Buy» en la región «Cart» en el contenido principal')
    expect(targetPhrase({ ...buy, frame: { title: 'Pay' } })).toBe(
      'el botón «Buy» en el marco integrado «Pay»',
    )
    expect(targetPhrase({ ...buy, frame: { nth: 2 } })).toBe(
      'el botón «Buy» en el 2.º marco integrado',
    )
  })
  it.each([
    [{ by: 'placeholder', text: 'Search' }, 'el campo con el texto indicativo «Search»'],
    [{ by: 'label', text: 'Email' }, '«Email»'],
    [{ by: 'text', text: 'Hello' }, '«Hello»'],
    [{ by: 'alt', text: 'Logo' }, 'la imagen «Logo»'],
    [{ by: 'alt', text: 'Logo', nth: 1 }, 'la 1.ª imagen «Logo»'],
    [{ by: 'title', text: 'Help' }, 'el elemento con el texto de ayuda «Help»'],
    [{ by: 'testId', text: 'cart' }, 'el elemento con el identificador de prueba «cart»'],
    [{ by: 'css', text: 'div.card' }, 'el elemento que coincide con «div.card»'],
  ] as [Target, string][])('names %o', (target, es) => {
    expect(targetPhrase(target)).toBe(es)
  })
})

describe('Spanish steps', () => {
  it('masks secrets and never shows the name', () => {
    const p = stepPhrase({ action: 'fill', target: q, value: '{{PASSWORD}}' })
    expect(p).toBe('Rellenar «Q» con ••••')
    expect(p).not.toContain('PASSWORD')
  })
  it.each([
    [{ action: 'goto', path: '/a' }, 'Ir a /a'],
    [{ action: 'click', target: buy }, 'Hacer clic en el botón «Buy»'],
    [{ action: 'click', target: buy, double: true }, 'Hacer doble clic en el botón «Buy»'],
    [{ action: 'click', target: buy, button: 'right' }, 'Hacer clic derecho en el botón «Buy»'],
    [
      { action: 'click', target: buy, opensTab: true },
      'Hacer clic en el botón «Buy», que abre una pestaña nueva',
    ],
    [
      { action: 'click', target: buy, download: { name: 'pdf' } },
      'Hacer clic en el botón «Buy» y descargar un archivo cuyo nombre contiene «pdf»',
    ],
    [{ action: 'fill', target: q, value: '' }, 'Vaciar «Q»'],
    [
      { action: 'fill', target: q, value: 'ab', sequentially: true },
      'Escribir «ab» en «Q» tecla por tecla',
    ],
    [{ action: 'select', target: q, options: ['S', '{{M}}'] }, 'Seleccionar «S», •••• en «Q»'],
    [{ action: 'check', target: box, checked: true }, 'Marcar la casilla «Terms»'],
    [{ action: 'check', target: box, checked: false }, 'Desmarcar la casilla «Terms»'],
    [{ action: 'press', key: 'Enter', target: q }, 'Pulsar «Enter» en «Q»'],
    [{ action: 'press', key: 'Enter' }, 'Pulsar «Enter»'],
    [{ action: 'wait', ms: 500 }, 'Esperar 500 ms'],
    [
      { action: 'scroll', direction: 'down', screens: 2 },
      'Desplazar la página 2 pantallas hacia abajo',
    ],
    [
      { action: 'scroll', direction: 'up', screens: 1 },
      'Desplazar la página 1 pantalla hacia arriba',
    ],
    [
      { action: 'waitFor', target: buy, state: 'visible', seconds: 30 },
      'Esperar a que el botón «Buy» aparezca (30 s como máximo)',
    ],
    [
      { action: 'waitFor', target: buy, state: 'hidden', seconds: 5 },
      'Esperar a que el botón «Buy» desaparezca (5 s como máximo)',
    ],
    [{ action: 'hover', target: buy }, 'Pasar el ratón sobre el botón «Buy»'],
    [{ action: 'scrollTo', target: buy }, 'Desplazarse hasta el botón «Buy»'],
    [{ action: 'focus', target: q }, 'Poner el foco en «Q»'],
    [{ action: 'tap', target: buy }, 'Tocar el botón «Buy»'],
    [
      { action: 'drag', target: buy, to: { by: 'text', text: 'Bin' } },
      'Arrastrar el botón «Buy» sobre «Bin»',
    ],
    [{ action: 'upload', target: q, files: ['cv.pdf', 'a.png'] }, 'Subir «cv.pdf», «a.png» en «Q»'],
    [{ action: 'goBack' }, 'Volver atrás'],
    [{ action: 'goForward' }, 'Avanzar'],
    [{ action: 'reload' }, 'Recargar la página'],
    [{ action: 'firstTab' }, 'Volver a la primera pestaña'],
    [
      { action: 'dialog', accept: true, answer: 'Bob' },
      'En el próximo cuadro de diálogo, aceptar respondiendo «Bob»',
    ],
    [{ action: 'dialog', accept: false }, 'En el próximo cuadro de diálogo, rechazar'],
    [
      { action: 'expectDialog', text: '¿Seguro?' },
      'Comprobar que el mensaje del último cuadro de diálogo contiene «¿Seguro?»',
    ],
  ] as [Step, string][])('%o', (step, es) => {
    expect(stepPhrase(step)).toBe(es)
  })
})

describe('Spanish checks', () => {
  it.each([
    [{ action: 'expectVisible', target: buy }, 'Comprobar que el botón «Buy» está visible'],
    [{ action: 'expectHidden', target: buy }, 'Comprobar que el botón «Buy» no está visible'],
    [
      { action: 'expectAttached', target: buy },
      'Comprobar que el botón «Buy» está en la página, aunque esté oculto',
    ],
    [
      { action: 'expectAttached', target: box, not: true },
      'Comprobar que la casilla «Terms» no está en la página',
    ],
    [{ action: 'expectEnabled', target: buy }, 'Comprobar que el botón «Buy» está activado'],
    [
      { action: 'expectEnabled', target: box, not: true },
      'Comprobar que la casilla «Terms» no está activada',
    ],
    [
      { action: 'expectDisabled', target: box },
      'Comprobar que la casilla «Terms» está desactivada',
    ],
    [
      { action: 'expectDisabled', target: buy, not: true },
      'Comprobar que el botón «Buy» no está desactivado',
    ],
    [{ action: 'expectChecked', target: box }, 'Comprobar que la casilla «Terms» está marcada'],
    [
      { action: 'expectChecked', target: box, not: true },
      'Comprobar que la casilla «Terms» no está marcada',
    ],
    [{ action: 'expectEditable', target: q }, 'Comprobar que «Q» se puede editar'],
    [{ action: 'expectEditable', target: q, not: true }, 'Comprobar que «Q» no se puede editar'],
    [{ action: 'expectEmpty', target: cart }, 'Comprobar que la región «Cart» está vacía'],
    [{ action: 'expectEmpty', target: q, not: true }, 'Comprobar que «Q» no está vacío'],
    [{ action: 'expectFocused', target: q }, 'Comprobar que «Q» tiene el foco'],
    [{ action: 'expectFocused', target: q, not: true }, 'Comprobar que «Q» no tiene el foco'],
    [
      { action: 'expectInViewport', target: buy },
      'Comprobar que el botón «Buy» está en pantalla sin desplazarse',
    ],
    [
      { action: 'expectInViewport', target: buy, not: true },
      'Comprobar que el botón «Buy» no está en pantalla sin desplazarse',
    ],
    [
      { action: 'expectText', target: buy, text: 'Hi', exact: true },
      'Comprobar que el botón «Buy» tiene exactamente el texto «Hi»',
    ],
    [
      { action: 'expectText', target: buy, text: 'Hi', not: true },
      'Comprobar que el botón «Buy» no contiene el texto «Hi»',
    ],
    [
      { action: 'expectCount', target: buy, count: 1 },
      'Comprobar que 1 elemento corresponde al botón «Buy»',
    ],
    [
      { action: 'expectCount', target: box, count: 3 },
      'Comprobar que 3 elementos corresponden a la casilla «Terms»',
    ],
    [
      { action: 'expectCount', target: buy, count: 2, not: true },
      'Comprobar que el número de elementos que corresponden al botón «Buy» no es 2',
    ],
    [
      { action: 'expectAttribute', target: buy, name: 'href', value: '/a' },
      'Comprobar que el botón «Buy» tiene el atributo «href» con el valor «/a»',
    ],
    [
      { action: 'expectUrl', path: '/a', exact: true },
      'Comprobar que la dirección es exactamente /a',
    ],
    [{ action: 'expectTitle', text: 'Shop' }, 'Comprobar que el título contiene «Shop»'],
    [
      { action: 'expectValue', target: q, values: ['a', '{{S}}'] },
      'Comprobar que «Q» tiene los valores «a», ••••',
    ],
    [{ action: 'screenshot', name: 'Cart' }, 'Hacer una captura «Cart»'],
    [
      { action: 'screenshot', name: 'All', full: true },
      'Hacer una captura de toda la página «All»',
    ],
    [{ action: 'screenshot', name: 'One', target: buy }, 'Hacer una captura del botón «Buy» «One»'],
    [
      { action: 'screenshot', name: 'One', target: cart },
      'Hacer una captura de la región «Cart» «One»',
    ],
    [
      { action: 'expectPageLook', name: 'Home' },
      'Comprobar que la página tiene la misma apariencia que «Home»',
    ],
    [
      { action: 'expectPageLook', name: 'Home', full: true, mask: [cart, cart] },
      'Comprobar que toda la página tiene la misma apariencia que «Home» (ignorando 2 zonas)',
    ],
    [
      { action: 'expectLook', target: cart, name: 'Cart', mask: [buy] },
      'Comprobar que la región «Cart» tiene la misma apariencia que «Cart» (ignorando 1 zona)',
    ],
  ] as [Step, string][])('%o', (step, es) => {
    expect(stepPhrase(step)).toBe(es)
  })
})
