import { describe, expect, it } from 'vitest'
import { pickedTarget } from './picked.js'

describe('an element picked in the page', () => {
  it.each([
    ['internal:role=button[name="Twice"i]', { by: 'role', role: 'button', name: 'Twice' }],
    [
      'internal:role=button[name="Twice"s]',
      { by: 'role', role: 'button', name: 'Twice', exact: true },
    ],
    ['internal:role=heading', { by: 'role', role: 'heading' }],
    ['internal:label="Email"i', { by: 'label', text: 'Email' }],
    ['internal:text="Say \\"hi\\""i', { by: 'text', text: 'Say "hi"' }],
    ['internal:attr=[placeholder="Search"i]', { by: 'placeholder', text: 'Search' }],
    ['internal:attr=[alt="Logo"s]', { by: 'alt', text: 'Logo', exact: true }],
    ['internal:attr=[title="Help"i]', { by: 'title', text: 'Help' }],
    ['internal:testid=[data-testid="cart"s]', { by: 'testId', text: 'cart' }],
    [
      'internal:role=button[name="Open"i] >> nth=1',
      { by: 'role', role: 'button', name: 'Open', nth: 2 },
    ],
    [
      'internal:role=button[name="Open"i] >> nth=-1',
      { by: 'role', role: 'button', name: 'Open', last: true },
    ],
    [
      'internal:role=listitem >> internal:has-text="Order 42"i >> internal:role=button',
      { by: 'role', role: 'button', within: { by: 'role', role: 'listitem', hasText: 'Order 42' } },
    ],
  ])('%s', (selector, target) => {
    expect(pickedTarget(selector)).toEqual(target)
  })

  it.each([
    'css=div.card',
    '#main',
    'internal:role=button[checked=true]',
    'internal:role=nope',
    'a >> b >> c >> d >> e >> f',
    // chains Playwright's picker never makes, whose meaning a plan would change
    'internal:role=button >> nth=0 >> internal:has-text="x"i',
    'internal:role=row >> internal:has-text="a"i >> internal:has-text="b"i',
    'internal:role=button >> nth=0 >> nth=1',
    // a raw line break in a quoted value
    'internal:attr=[placeholder="two\nlines"i]'.replace('\\n', '\n'),
  ])('cannot name %s', (selector) => {
    expect(pickedTarget(selector)).toBeUndefined()
  })
})
