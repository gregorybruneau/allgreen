import { stepValue } from '../refs.js'
import type { ELEMENT_STATES, Step, Target } from '../schema.js'
import { shown } from './common.js'

const q = (s: string) => `«${s}»`

type Gender = 'm' | 'f'
const ROLES: Record<string, [Gender, string]> = {
  button: ['m', 'botón'],
  link: ['m', 'enlace'],
  textbox: ['m', 'campo de texto'],
  checkbox: ['f', 'casilla'],
  heading: ['m', 'encabezado'],
  region: ['f', 'región'],
  dialog: ['m', 'cuadro de diálogo'],
  navigation: ['f', 'navegación'],
  list: ['f', 'lista'],
  listitem: ['m', 'elemento de lista'],
  img: ['f', 'imagen'],
  combobox: ['f', 'lista desplegable'],
  radio: ['m', 'botón de opción'],
  tab: ['f', 'pestaña'],
  main: ['m', 'contenido principal'],
  form: ['m', 'formulario'],
}

const article = (g: Gender): string => (g === 'f' ? 'la ' : 'el ')

const ordinal = (n: number, g: Gender = 'm'): string => `${n}.${g === 'f' ? 'ª' : 'º'}`

/** The grammatical gender of a target's phrase (the role's noun; a quoted text reads as masculine). */
const genderOf = (target: Target): Gender =>
  target.by === 'role' ? (ROLES[target.role]?.[0] ?? 'm') : target.by === 'alt' ? 'f' : 'm'

/** Readable noun phrase for a target, e.g. `el 2.º botón «Añadir» en la región «Producto B»`. */
export function targetPhrase(target: Target): string {
  let art = ''
  const gender = genderOf(target)
  let body: string
  if (target.by === 'role') {
    const name = target.name === undefined ? '' : q(target.name)
    const noun = ROLES[target.role]?.[1] ?? `elemento ${target.role}`
    art = article(gender)
    body = [noun, name].filter(Boolean).join(' ')
  } else if (
    target.by === 'alt' ||
    target.by === 'title' ||
    target.by === 'testId' ||
    target.by === 'css'
  ) {
    const noun = {
      alt: 'imagen',
      title: 'elemento con el texto de ayuda',
      testId: 'elemento con el identificador de prueba',
      css: 'elemento que coincide con',
    }[target.by]
    art = article(gender)
    body = `${noun} ${q(target.text)}`
  } else if (target.by === 'placeholder') {
    art = 'el '
    body = `campo con el texto indicativo ${q(target.text)}`
  } else {
    body = q(target.text)
  }
  if (target.nth !== undefined) art = `${article(gender)}${ordinal(target.nth, gender)} `
  if (target.last) art = gender === 'f' ? 'la última ' : 'el último '
  const contains = target.hasText === undefined ? '' : ` que contiene ${q(target.hasText)}`
  const base = art + body + contains
  const inArea = target.within ? `${base} en ${targetPhrase(target.within)}` : base
  const f = target.frame
  if (!f) return inArea
  return `${inArea} en ${'title' in f ? `el marco integrado ${q(f.title)}` : `el ${ordinal(f.nth)} marco integrado`}`
}

/** A state check's phrase, agreed with the element's gender, its opposite in plain negation. */
function statePhrase(
  action: (typeof ELEMENT_STATES)[number],
  t: string,
  g: Gender,
  not: boolean,
): string {
  const o = g === 'f' ? 'a' : 'o'
  const [yes, no] = {
    expectAttached: [`está en la página, aunque esté ocult${o}`, 'no está en la página'],
    expectEnabled: [`está activad${o}`, `no está activad${o}`],
    expectDisabled: [`está desactivad${o}`, `no está desactivad${o}`],
    expectChecked: [`está marcad${o}`, `no está marcad${o}`],
    expectEditable: ['se puede editar', 'no se puede editar'],
    expectEmpty: [`está vací${o}`, `no está vací${o}`],
    expectFocused: ['tiene el foco', 'no tiene el foco'],
    expectInViewport: ['está en pantalla sin desplazarse', 'no está en pantalla sin desplazarse'],
  }[action]
  return `Comprobar que ${t} ${not ? no : yes}`
}

/** «a» + a noun phrase: a + el → al. */
const to = (t: string): string => (t.startsWith('el ') ? `al ${t.slice(3)}` : `a ${t}`)
/** «de» + a noun phrase: de + el → del. */
const of = (t: string): string => (t.startsWith('el ') ? `del ${t.slice(3)}` : `de ${t}`)

/** Readable phrase for a step; secret values show as `••••` (neither value nor name). */
export function stepPhrase(step: Step): string {
  const t = 'target' in step && step.target ? targetPhrase(step.target) : ''
  const raw = stepValue(step)
  const v = raw === undefined ? '' : shown(raw, q)
  switch (step.action) {
    case 'goto':
      return `Ir a ${step.path}`
    case 'click': {
      const how = step.opensTab
        ? ', que abre una pestaña nueva'
        : step.download
          ? ' y descargar un archivo' +
            (step.download.name === undefined
              ? ''
              : ` cuyo nombre contiene ${q(step.download.name)}`)
          : ''
      const base = step.double
        ? `Hacer doble clic en ${t}`
        : step.button === 'right'
          ? `Hacer clic derecho en ${t}`
          : `Hacer clic en ${t}`
      return base + how
    }
    case 'firstTab':
      return 'Volver a la primera pestaña'
    case 'dialog':
      return `En el próximo cuadro de diálogo, ${step.accept ? 'aceptar' : 'rechazar'}${step.answer === undefined ? '' : ` respondiendo ${q(step.answer)}`}`
    case 'expectDialog':
      return `Comprobar que el mensaje del último cuadro de diálogo contiene ${q(step.text)}`
    case 'hover':
      return `Pasar el ratón sobre ${t}`
    case 'scrollTo':
      return `Desplazarse hasta ${t}`
    case 'upload':
      return `Subir ${step.files.map(q).join(', ')} en ${t}`
    case 'drag':
      return `Arrastrar ${t} sobre ${targetPhrase(step.to)}`
    case 'fill':
      if (step.value === '') return `Vaciar ${t}`
      return step.sequentially ? `Escribir ${v} en ${t} tecla por tecla` : `Rellenar ${t} con ${v}`
    case 'select': {
      const vs = step.options ? step.options.map((o) => shown(o, q)).join(', ') : v
      return `Seleccionar ${vs} en ${t}`
    }
    case 'check':
      return `${step.checked ? 'Marcar' : 'Desmarcar'} ${t}`
    case 'press':
      return `Pulsar ${q(step.key)}${t ? ` en ${t}` : ''}`
    case 'wait':
      return `Esperar ${step.ms} ms`
    case 'goBack':
      return 'Volver atrás'
    case 'goForward':
      return 'Avanzar'
    case 'reload':
      return 'Recargar la página'
    case 'focus':
      return `Poner el foco en ${t}`
    case 'tap':
      return `Tocar ${t}`
    case 'scroll': {
      const n = step.screens
      return `Desplazar la página ${n} ${n > 1 ? 'pantallas' : 'pantalla'} hacia ${step.direction === 'up' ? 'arriba' : 'abajo'}`
    }
    case 'waitFor':
      return `Esperar a que ${t} ${step.state === 'hidden' ? 'desaparezca' : 'aparezca'} (${step.seconds} s como máximo)`
    case 'expectVisible':
      return `Comprobar que ${t} está visible`
    case 'expectHidden':
      return `Comprobar que ${t} no está visible`
    case 'expectUrl':
      return step.exact
        ? `Comprobar que la dirección es exactamente ${step.path}`
        : `Comprobar que la dirección contiene ${step.path}`
    case 'expectTitle':
      return step.exact
        ? `Comprobar que el título es exactamente ${q(step.text)}`
        : `Comprobar que el título contiene ${q(step.text)}`
    case 'expectValue':
      return step.values
        ? `Comprobar que ${t} tiene los valores ${step.values.map((o) => shown(o, q)).join(', ')}`
        : `Comprobar que ${t} tiene el valor ${v}`
    case 'expectText': {
      const text = shown(step.text, q)
      const what = step.exact
        ? [`tiene exactamente el texto ${text}`, `no tiene exactamente el texto ${text}`]
        : [`contiene el texto ${text}`, `no contiene el texto ${text}`]
      return `Comprobar que ${t} ${what[step.not ? 1 : 0]}`
    }
    case 'expectCount': {
      const n = step.count
      return step.not
        ? `Comprobar que el número de elementos que corresponden ${to(t)} no es ${n}`
        : `Comprobar que ${n} ${n === 1 ? 'elemento corresponde' : 'elementos corresponden'} ${to(t)}`
    }
    case 'expectAttribute':
      return `Comprobar que ${t} ${step.not ? 'no tiene' : 'tiene'} el atributo ${q(step.name)} con el valor ${shown(step.value, q)}`
    case 'expectAttached':
    case 'expectEnabled':
    case 'expectDisabled':
    case 'expectChecked':
    case 'expectEditable':
    case 'expectEmpty':
    case 'expectFocused':
    case 'expectInViewport':
      return statePhrase(step.action, t, genderOf(step.target), !!step.not)
    case 'screenshot': {
      const at = step.target ? ` ${of(t)}` : step.full ? ' de toda la página' : ''
      return `Hacer una captura${at} ${q(step.name)}`
    }
    case 'expectPageLook':
    case 'expectLook': {
      const what = step.action === 'expectLook' ? t : step.full ? 'toda la página' : 'la página'
      const n = step.mask?.length ?? 0
      const ignoring = n ? ` (ignorando ${n} ${n > 1 ? 'zonas' : 'zona'})` : ''
      return `Comprobar que ${what} tiene la misma apariencia que ${q(step.name)}${ignoring}`
    }
  }
}
