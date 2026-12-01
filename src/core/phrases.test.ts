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

describe('phase 1 gestures', () => {
  const x: Target = { by: 'role', role: 'button', name: 'Buy' }
  const bin: Target = { by: 'text', text: 'Bin' }
  const both = (step: Step) => [stepPhrase(step, 'en'), stepPhrase(step, 'fr')]
  it('reads each gesture in en and fr', () => {
    expect(both({ action: 'click', target: x, double: true })).toEqual([
      'Double-click the "Buy" button',
      `Double-cliquer sur le bouton «${NB}Buy${NB}»`,
    ])
    expect(both({ action: 'click', target: x, button: 'right' })).toEqual([
      'Right-click the "Buy" button',
      `Faire un clic droit sur le bouton «${NB}Buy${NB}»`,
    ])
    expect(both({ action: 'hover', target: x })).toEqual([
      'Hover over the "Buy" button',
      `Survoler le bouton «${NB}Buy${NB}»`,
    ])
    expect(both({ action: 'scrollTo', target: x })).toEqual([
      'Scroll to the "Buy" button',
      `Faire défiler jusqu’au bouton «${NB}Buy${NB}»`,
    ])
    expect(both({ action: 'drag', target: x, to: bin })).toEqual([
      'Drag the "Buy" button onto "Bin"',
      `Glisser le bouton «${NB}Buy${NB}» sur «${NB}Bin${NB}»`,
    ])
    expect(
      both({ action: 'fill', target: { by: 'label', text: 'Q' }, value: 'ab', sequentially: true }),
    ).toEqual([
      `Type "ab" into "Q" key by key`,
      `Taper «${NB}ab${NB}» dans «${NB}Q${NB}» touche par touche`,
    ])
    expect(both({ action: 'fill', target: { by: 'label', text: 'Q' }, value: '' })).toEqual([
      'Clear "Q"',
      `Vider «${NB}Q${NB}»`,
    ])
    expect(
      both({ action: 'select', target: { by: 'label', text: 'Sizes' }, options: ['S', '{{M}}'] }),
    ).toEqual([
      'Select "S", •••• in "Sizes"',
      `Sélectionner «${NB}S${NB}», •••• dans «${NB}Sizes${NB}»`,
    ])
  })
})

describe('the last one, the one that contains', () => {
  it('reads in en and fr, with the French gender', () => {
    const buy: Target = { by: 'role', role: 'button', name: 'Buy', last: true }
    expect(targetPhrase(buy, 'en')).toBe('the last "Buy" button')
    expect(targetPhrase(buy, 'fr')).toBe(`le dernier bouton «${NB}Buy${NB}»`)
    expect(targetPhrase({ by: 'role', role: 'checkbox', last: true }, 'fr')).toBe(
      'la dernière case à cocher',
    )
    const row: Target = { by: 'role', role: 'listitem', hasText: 'Order 42' }
    expect(targetPhrase(row, 'en')).toBe('the listitem that contains "Order 42"')
    expect(targetPhrase(row, 'fr')).toBe(`l'élément de liste qui contient «${NB}Order 42${NB}»`)
  })
})

describe('phase 1 checks', () => {
  const btn: Target = { by: 'role', role: 'button', name: 'Buy' }
  const box: Target = { by: 'role', role: 'checkbox', name: 'Terms' }
  const both = (step: Step) => [stepPhrase(step, 'en'), stepPhrase(step, 'fr')]
  it.each([
    [
      { action: 'expectEnabled', target: btn },
      'Verify that the "Buy" button is enabled',
      `Vérifier que le bouton «${NB}Buy${NB}» est activé`,
    ],
    [
      { action: 'expectEnabled', target: box, not: true },
      'Verify that the "Terms" checkbox is not enabled',
      `Vérifier que la case à cocher «${NB}Terms${NB}» n’est pas activée`,
    ],
    [
      { action: 'expectDisabled', target: btn },
      'Verify that the "Buy" button is disabled',
      `Vérifier que le bouton «${NB}Buy${NB}» est désactivé`,
    ],
    [
      { action: 'expectChecked', target: box },
      'Verify that the "Terms" checkbox is checked',
      `Vérifier que la case à cocher «${NB}Terms${NB}» est cochée`,
    ],
    [
      { action: 'expectEditable', target: btn },
      'Verify that the "Buy" button is editable',
      `Vérifier que le bouton «${NB}Buy${NB}» est modifiable`,
    ],
    [
      { action: 'expectEmpty', target: btn },
      'Verify that the "Buy" button is empty',
      `Vérifier que le bouton «${NB}Buy${NB}» est vide`,
    ],
    [
      { action: 'expectFocused', target: btn, not: true },
      'Verify that the "Buy" button does not have the focus',
      `Vérifier que le bouton «${NB}Buy${NB}» n’a pas le focus`,
    ],
    [
      { action: 'expectInViewport', target: btn },
      'Verify that the "Buy" button is on screen without scrolling',
      `Vérifier que le bouton «${NB}Buy${NB}» est à l’écran sans défiler`,
    ],
    [
      { action: 'expectAttached', target: btn },
      'Verify that the "Buy" button is in the page, even hidden',
      `Vérifier que le bouton «${NB}Buy${NB}» est dans la page, même caché`,
    ],
    [
      { action: 'expectText', target: btn, text: 'Hi' },
      'Verify that the "Buy" button contains the text "Hi"',
      `Vérifier que le bouton «${NB}Buy${NB}» contient le texte «${NB}Hi${NB}»`,
    ],
    [
      { action: 'expectText', target: btn, text: 'Hi', exact: true, not: true },
      'Verify that the "Buy" button does not have exactly the text "Hi"',
      `Vérifier que le bouton «${NB}Buy${NB}» n’a pas exactement le texte «${NB}Hi${NB}»`,
    ],
    [
      { action: 'expectText', target: btn, text: '{{CODE}}' },
      'Verify that the "Buy" button contains the text ••••',
      `Vérifier que le bouton «${NB}Buy${NB}» contient le texte ••••`,
    ],
    [
      { action: 'expectCount', target: btn, count: 3 },
      'Verify that 3 elements match the "Buy" button',
      `Vérifier que 3 éléments correspondent au bouton «${NB}Buy${NB}»`,
    ],
    [
      { action: 'expectCount', target: btn, count: 1, not: true },
      'Verify that the number of elements matching the "Buy" button is not 1',
      `Vérifier que le nombre d’éléments correspondant au bouton «${NB}Buy${NB}» n’est pas 1`,
    ],
    [
      { action: 'expectAttribute', target: btn, name: 'href', value: '/a' },
      'Verify that the "Buy" button has the attribute "href" set to "/a"',
      `Vérifier que le bouton «${NB}Buy${NB}» a l’attribut «${NB}href${NB}» à «${NB}/a${NB}»`,
    ],
    [
      { action: 'expectUrl', path: '/a', exact: true },
      'Verify that the address is exactly /a',
      'Vérifier que l’adresse est exactement /a',
    ],
    [
      { action: 'expectTitle', text: 'Shop', exact: true },
      'Verify that the title is exactly "Shop"',
      `Vérifier que le titre est exactement «${NB}Shop${NB}»`,
    ],
    [
      { action: 'expectValue', target: btn, values: ['a', '{{S}}'] },
      'Verify that the "Buy" button has the values "a", ••••',
      `Vérifier que le bouton «${NB}Buy${NB}» a les valeurs «${NB}a${NB}», ••••`,
    ],
  ] as [Step, string, string][])('%o', (step, en, fr) => {
    expect(both(step)).toEqual([en, fr])
  })
})

describe('looks', () => {
  const cart: Target = { by: 'role', role: 'region', name: 'Cart' }
  const both = (step: Step) => [stepPhrase(step, 'en'), stepPhrase(step, 'fr')]
  it('reads in en and fr', () => {
    expect(both({ action: 'expectPageLook', name: 'Home' })).toEqual([
      'Verify that the page looks the same as "Home"',
      `Vérifier que la page a la même apparence que «${NB}Home${NB}»`,
    ])
    expect(
      both({ action: 'expectPageLook', name: 'Home', full: true, mask: [cart, cart] }),
    ).toEqual([
      'Verify that the whole page looks the same as "Home" (ignoring 2 areas)',
      `Vérifier que toute la page a la même apparence que «${NB}Home${NB}» (en ignorant 2 zones)`,
    ])
    expect(both({ action: 'expectLook', target: cart, name: 'Cart', mask: [cart] })).toEqual([
      'Verify that the "Cart" region looks the same as "Cart" (ignoring 1 area)',
      `Vérifier que la région «${NB}Cart${NB}» a la même apparence que «${NB}Cart${NB}» (en ignorant 1 zone)`,
    ])
    expect(both({ action: 'screenshot', name: 'All', full: true })).toEqual([
      'Take a screenshot of the whole page "All"',
      `Prendre une capture de toute la page «${NB}All${NB}»`,
    ])
    expect(both({ action: 'screenshot', name: 'One', target: cart })).toEqual([
      'Take a screenshot of the "Cart" region "One"',
      `Prendre une capture de la région «${NB}Cart${NB}» «${NB}One${NB}»`,
    ])
  })
})

describe('phase 2a', () => {
  const btn: Target = { by: 'role', role: 'button', name: 'Buy' }
  const both = (step: Step) => [stepPhrase(step, 'en'), stepPhrase(step, 'fr')]
  it.each([
    [{ action: 'goBack' }, 'Go back', 'Revenir en arrière'],
    [{ action: 'goForward' }, 'Go forward', 'Avancer'],
    [{ action: 'reload' }, 'Reload the page', 'Recharger la page'],
    [
      { action: 'focus', target: btn },
      'Focus the "Buy" button',
      `Donner le focus au bouton «${NB}Buy${NB}»`,
    ],
    [{ action: 'tap', target: btn }, 'Tap the "Buy" button', `Toucher le bouton «${NB}Buy${NB}»`],
    [
      { action: 'scroll', direction: 'down', screens: 2 },
      'Scroll the page down 2 screens',
      'Faire défiler la page de 2 écrans vers le bas',
    ],
    [
      { action: 'scroll', direction: 'up', screens: 1 },
      'Scroll the page up 1 screen',
      'Faire défiler la page de 1 écran vers le haut',
    ],
    [
      { action: 'waitFor', target: btn, state: 'visible', seconds: 30 },
      'Wait until the "Buy" button appears (up to 30 s)',
      `Attendre que le bouton «${NB}Buy${NB}» apparaisse (30${NB}s au plus)`,
    ],
    [
      { action: 'waitFor', target: btn, state: 'hidden', seconds: 5 },
      'Wait until the "Buy" button disappears (up to 5 s)',
      `Attendre que le bouton «${NB}Buy${NB}» disparaisse (5${NB}s au plus)`,
    ],
  ] as [Step, string, string][])('%o', (step, en, fr) => {
    expect(both(step)).toEqual([en, fr])
  })
  it.each([
    [{ by: 'alt', text: 'Logo' }, 'the image "Logo"', `l'image «${NB}Logo${NB}»`],
    [
      { by: 'title', text: 'Help' },
      'the element with the tooltip "Help"',
      `l'élément avec l’infobulle «${NB}Help${NB}»`,
    ],
    [
      { by: 'testId', text: 'cart' },
      'the element with the test id "cart"',
      `l'élément d’identifiant de test «${NB}cart${NB}»`,
    ],
    [
      { by: 'css', text: 'div.card' },
      'the element matching "div.card"',
      `l'élément correspondant à «${NB}div.card${NB}»`,
    ],
  ] as [Target, string, string][])('names %o', (target, en, fr) => {
    expect([targetPhrase(target, 'en'), targetPhrase(target, 'fr')]).toEqual([en, fr])
  })
})

describe('phase 2b', () => {
  const btn: Target = { by: 'role', role: 'button', name: 'Buy' }
  it.each([
    [
      { action: 'click', target: btn, opensTab: true },
      'Click the "Buy" button, which opens a new tab',
      `Cliquer sur le bouton «${NB}Buy${NB}», qui ouvre un nouvel onglet`,
    ],
    [
      { action: 'click', target: btn, download: {} },
      'Click the "Buy" button and download a file',
      `Cliquer sur le bouton «${NB}Buy${NB}» et télécharger un fichier`,
    ],
    [
      { action: 'click', target: btn, download: { name: 'pdf' } },
      'Click the "Buy" button and download a file whose name contains "pdf"',
      `Cliquer sur le bouton «${NB}Buy${NB}» et télécharger un fichier dont le nom contient «${NB}pdf${NB}»`,
    ],
    [{ action: 'firstTab' }, 'Go back to the first tab', 'Revenir au premier onglet'],
    [
      { action: 'dialog', accept: true },
      'At the next dialog, accept',
      'À la prochaine boîte de dialogue, accepter',
    ],
    [
      { action: 'dialog', accept: true, answer: 'Bob' },
      'At the next dialog, accept, answering "Bob"',
      `À la prochaine boîte de dialogue, accepter en répondant «${NB}Bob${NB}»`,
    ],
    [
      { action: 'dialog', accept: false },
      'At the next dialog, dismiss',
      'À la prochaine boîte de dialogue, refuser',
    ],
    [
      { action: 'expectDialog', text: 'Sure?' },
      'Verify that the last dialog’s message contains "Sure?"',
      `Vérifier que le message de la dernière boîte de dialogue contient «${NB}Sure?${NB}»`,
    ],
    [
      { action: 'click', target: { ...btn, frame: { title: 'Pay' } } },
      'Click the "Buy" button in the embedded frame "Pay"',
      `Cliquer sur le bouton «${NB}Buy${NB}» dans le cadre intégré «${NB}Pay${NB}»`,
    ],
    [
      { action: 'click', target: { ...btn, frame: { nth: 2 } } },
      'Click the "Buy" button in the 2nd embedded frame',
      `Cliquer sur le bouton «${NB}Buy${NB}» dans le 2e cadre intégré`,
    ],
  ] as [Step, string, string][])('%o', (step, en, fr) => {
    expect([stepPhrase(step, 'en'), stepPhrase(step, 'fr')]).toEqual([en, fr])
  })
})
