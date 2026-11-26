import { describe, expect, it } from 'vitest'
import { stepPhrase, targetPhrase } from './phrases.js'
import type { Step, Target } from './schema.js'

const shop: Target = { by: 'role', role: 'button', name: 'Shop' }
const NB = ' '

describe('phrases', () => {
  it('click in en and fr', () => {
    expect(stepPhrase({ action: 'click', target: shop }, 'en')).toBe('Click the "Shop" button')
    expect(stepPhrase({ action: 'click', target: shop }, 'fr')).toBe(`Cliquer sur le bouton «${NB}Shop${NB}»`)
  })
  it('expectVisible text in fr', () => {
    expect(stepPhrase({ action: 'expectVisible', target: { by: 'text', text: '1 item' } }, 'fr')).toBe(`Vérifier que «${NB}1 item${NB}» est visible`)
  })
  it('nth and within', () => {
    const t: Target = { by: 'role', role: 'button', name: 'Add to cart', nth: 2, within: { by: 'role', role: 'region', name: 'Product B' } }
    expect(targetPhrase(t, 'en')).toBe('the 2nd "Add to cart" button in the "Product B" region')
    expect(targetPhrase(t, 'fr')).toBe(`le 2e bouton «${NB}Add to cart${NB}» dans la région «${NB}Product B${NB}»`)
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
    expect(stepPhrase({ action: 'fill', target, value: '{{PASSWORD}}' }, 'en')).toBe('Fill "Password" with ••••')
  })
  it('covers all 12 actions in both locales', () => {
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
    ]
    for (const s of steps) {
      expect(stepPhrase(s, 'en')).toMatch(/\S/)
      expect(stepPhrase(s, 'fr')).toMatch(/\S/)
    }
    expect(stepPhrase({ action: 'wait', ms: 500 }, 'fr')).toBe('Attendre 500 ms')
    expect(stepPhrase({ action: 'check', target: shop, checked: false }, 'en')).toBe('Uncheck the "Shop" button')
  })
})
