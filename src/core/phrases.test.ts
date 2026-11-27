import { describe, expect, it } from 'vitest'
import { stepPhrase, targetPhrase } from './phrases.js'
import type { AriaRole, Step, Target } from './schema.js'

const shop: Target = { by: 'role', role: 'button', name: 'Shop' }
const NB = ' '

describe('phrases', () => {
  it('click in en and fr', () => {
    expect(stepPhrase({ action: 'click', target: shop }, 'en')).toBe('Click the "Shop" button')
    expect(stepPhrase({ action: 'click', target: shop }, 'fr')).toBe(
      `Cliquer sur le bouton «${NB}Shop${NB}»`,
    )
  })
  it('expectVisible text in fr', () => {
    expect(
      stepPhrase({ action: 'expectVisible', target: { by: 'text', text: '1 item' } }, 'fr'),
    ).toBe(`Vérifier que «${NB}1 item${NB}» est visible`)
  })
  it('nth and within', () => {
    const t: Target = {
      by: 'role',
      role: 'button',
      name: 'Add to cart',
      nth: 2,
      within: { by: 'role', role: 'region', name: 'Product B' },
    }
    expect(targetPhrase(t, 'en')).toBe('the 2nd "Add to cart" button in the "Product B" region')
    expect(targetPhrase(t, 'fr')).toBe(
      `le 2e bouton «${NB}Add to cart${NB}» dans la région «${NB}Product B${NB}»`,
    )
  })
  it('French articles and ordinals agree with the role noun', () => {
    const fr = (role: AriaRole, nth?: number) => targetPhrase({ by: 'role', role, nth }, 'fr')
    expect(fr('region', 2)).toBe('la 2e région')
    expect(fr('checkbox', 2)).toBe('la 2e case à cocher')
    expect(fr('img', 1)).toBe('la 1re image')
    expect(fr('img')).toBe("l'image")
    expect(fr('tab')).toBe("l'onglet")
    expect(fr('tab', 3)).toBe('le 3e onglet')
    expect(fr('button', 1)).toBe('le 1er bouton')
    expect(fr('button')).toBe('le bouton')
    expect(fr('region')).toBe('la région')
    expect(fr('alert', 2)).toBe('le 2e élément alert')
  })
  it('English ordinals', () => {
    const en = (nth: number) => targetPhrase({ by: 'role', role: 'button', nth }, 'en')
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 111].map(en)).toEqual(
      ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd', '111th'].map(
        (o) => `the ${o} button`,
      ),
    )
  })
  it('masks secrets and never shows the name', () => {
    const target: Target = { by: 'label', text: 'Password' }
    for (const locale of ['en', 'fr'] as const) {
      for (const step of [
        { action: 'fill', target, value: '{{PASSWORD}}' },
        { action: 'select', target, option: '{{PASSWORD}}' },
        { action: 'expectValue', target, value: '{{PASSWORD}}' },
      ] as Step[]) {
        const p = stepPhrase(step, locale)
        expect(p).toContain('••••')
        expect(p).not.toContain('PASSWORD')
      }
    }
    expect(stepPhrase({ action: 'fill', target, value: '{{PASSWORD}}' }, 'en')).toBe(
      'Fill "Password" with ••••',
    )
  })
  it('covers all 13 actions in both locales', () => {
    const steps: Step[] = [
      { action: 'goto', path: '/a' },
      { action: 'click', target: shop },
      { action: 'fill', target: shop, value: 'v' },
      { action: 'select', target: shop, option: 'o' },
      { action: 'check', target: shop, checked: true },
      { action: 'check', target: shop, checked: false },
      { action: 'press', key: 'Enter' },
      { action: 'press', key: 'Enter', target: shop },
      { action: 'wait', ms: 500 },
      { action: 'expectVisible', target: shop },
      { action: 'expectHidden', target: shop },
      { action: 'expectUrl', path: '/a' },
      { action: 'expectTitle', text: 'T' },
      { action: 'expectValue', target: shop, value: 'v' },
      { action: 'screenshot', name: 'Cart' },
    ]
    for (const s of steps) {
      expect(stepPhrase(s, 'en')).toMatch(/\S/)
      expect(stepPhrase(s, 'fr')).toMatch(/\S/)
    }
    expect(stepPhrase({ action: 'wait', ms: 500 }, 'fr')).toBe('Attendre 500 ms')
    expect(stepPhrase({ action: 'screenshot', name: 'Cart' }, 'en')).toBe(
      'Take a screenshot "Cart"',
    )
    expect(stepPhrase({ action: 'screenshot', name: 'Cart' }, 'fr')).toBe(
      `Prendre une capture «${NB}Cart${NB}»`,
    )
    expect(stepPhrase({ action: 'check', target: shop, checked: false }, 'en')).toBe(
      'Uncheck the "Shop" button',
    )
  })
})
