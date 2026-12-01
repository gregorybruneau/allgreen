import type { Failure, FailureCode } from '../failures.js'

type Texts = Record<FailureCode, (p: Failure['params']) => string>

/** The state checks' sentences: "no está activado", or with `not` "sigue activado". */
function states(p: Failure['params']): Record<string, string | false> {
  const w = p.what
  const out: Record<string, string | false> = {}
  for (const [check, [yes, no]] of Object.entries({
    expectAttached: ['sigue en la página', 'no está en la página'],
    expectEnabled: ['sigue activado', 'no está activado'],
    expectDisabled: ['sigue desactivado', 'no está desactivado'],
    expectChecked: ['sigue marcado', 'no está marcado'],
    expectEditable: ['todavía se puede editar', 'no se puede editar'],
    expectEmpty: ['sigue vacío', 'no está vacío'],
    expectInViewport: ['sigue en pantalla sin desplazarse', 'no está en pantalla sin desplazarse'],
    expectFocused: ['sigue teniendo el foco', 'no tiene el foco'],
  }))
    out[check] = !!w && `«${w}» ${p.not ? yes : no}.`
  return out
}

/** A share (0..1) as a percentage: one decimal at most, comma and space. */
const percent = (share: number): string =>
  `${String(Math.round(share * 1000) / 10).replace('.', ',')} %`

export const texts: Texts = {
  notFound: () =>
    'Ningún elemento coincide: comprueba su texto o su tipo de elemento en la página.',
  ambiguous: (p) =>
    `${p.count} elementos coinciden: indica cuál (su posición, o la zona en la que está).`,
  expectationFailed: (p) =>
    ({
      expectVisible: p.what && `«${p.what}» no se muestra en la página.`,
      expectHidden: p.what && `«${p.what}» sigue mostrándose en la página.`,
      expectUrl:
        p.expected &&
        (p.received
          ? `La dirección de la página era ${p.received}: no contiene ${p.expected}.`
          : `La dirección de la página no contiene ${p.expected}.`),
      expectDialog:
        p.expected &&
        (p.received
          ? `El último cuadro de diálogo decía «${p.received}»: eso no contiene «${p.expected}».`
          : `No apareció ningún cuadro de diálogo, así que ninguno decía «${p.expected}».`),
      expectTitle:
        p.expected &&
        (p.received !== undefined
          ? `El título de la página era «${p.received}»: no contiene «${p.expected}».`
          : `El título de la página no contiene «${p.expected}».`),
      expectValue:
        p.expected !== undefined &&
        p.received !== undefined &&
        `El campo contiene «${p.received}» en lugar de «${p.expected}».`,
      expectText:
        p.what &&
        p.expected !== undefined &&
        (p.not
          ? `«${p.what}» ${p.exact ? 'sigue teniendo exactamente' : 'sigue conteniendo'} «${p.expected}».`
          : p.received !== undefined
            ? p.exact
              ? `«${p.what}» muestra «${p.received}» en lugar de «${p.expected}».`
              : `«${p.what}» muestra «${p.received}»: no contiene «${p.expected}».`
            : `«${p.what}» ${p.exact ? 'no tiene exactamente' : 'no contiene'} «${p.expected}».`),
      expectCount:
        p.what &&
        (p.not
          ? `Exactamente ${p.expected} elementos corresponden a «${p.what}».`
          : p.received !== undefined
            ? `${p.received} elementos corresponden a «${p.what}» en lugar de ${p.expected}.`
            : `El número de elementos que corresponden a «${p.what}» no es ${p.expected}.`),
      expectAttribute:
        p.what &&
        p.name &&
        (p.not
          ? `«${p.what}» sigue teniendo el atributo «${p.name}» con el valor «${p.expected}».`
          : p.received !== undefined
            ? `«${p.what}» tiene el atributo «${p.name}» con el valor «${p.received}» en lugar de «${p.expected}».`
            : `«${p.what}» no tiene el atributo «${p.name}» con el valor «${p.expected}».`),
      ...states(p),
    })[String(p.check)] || 'La comprobación no pasó: la página no está en el estado esperado.',
  lookChanged: (p) =>
    p.changed === undefined
      ? 'La apariencia cambió.'
      : `La apariencia cambió: el ${percent(Number(p.changed))} de la zona es diferente.`,
  lookUnstable: () =>
    'La página no dejó de moverse: añade las zonas que cambian a las zonas que ignorar.',
  lookSize: (p) => `El tamaño ya no es el mismo: ${p.received} en lugar de ${p.expected}.`,
  siteUnreachable: (p) =>
    `No se puede acceder al sitio en ${p.url}: comprueba que está en marcha y que la dirección es correcta.`,
  timeout: () => 'El paso tardó demasiado y se detuvo.',
  stillShown: () => 'El elemento seguía mostrándose cuando se acabó el tiempo.',
  noDownload: () => 'El clic no descargó ningún archivo.',
  browserNotInstalled: (p) =>
    `${p.browser} no está instalado en este ordenador: instálalo, o elige Chromium en los ajustes del proyecto.`,
  pageError: (p) => `La página tuvo un error: «${p.message}».`,
  noTab: () => 'El clic no abrió ninguna pestaña nueva.',
  downloadName: (p) =>
    `El archivo descargado se llama «${p.received}», sin «${p.expected}» en su nombre.`,
  badCode: () =>
    'El código del elemento en la página no es válido: revísalo, o reconoce el elemento de otra forma.',
  unknown: () => 'El paso falló por un error inesperado (detalles más abajo).',
}
