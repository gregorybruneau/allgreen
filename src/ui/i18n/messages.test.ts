import { describe, expect, it } from 'vitest'
import en from './en.js'
import fr from './fr.js'

type Tree = { [key: string]: string | Tree }

/** `[dotted key, text]` for every message. */
const entries = (tree: Tree, prefix = ''): [string, string][] =>
  Object.entries(tree).flatMap(([k, v]) =>
    typeof v === 'string' ? [[prefix + k, v] as [string, string]] : entries(v, `${prefix}${k}.`),
  )

describe('interface messages', () => {
  it('have the same keys in English and French', () => {
    expect(entries(fr).map(([k]) => k)).toEqual(entries(en).map(([k]) => k))
  })

  it.each([
    ['en', en],
    ['fr', fr],
  ])('%s never says selector, locator, CSS or JSON', (_, messages) => {
    for (const [key, text] of entries(messages))
      expect(text, key).not.toMatch(/s[ée]lecteur|selector|locator|\bCSS\b|\bJSON\b/i)
  })

  it('French guillemets hug their text with non-breaking spaces', () => {
    for (const [key, text] of entries(fr)) {
      expect(text, key).not.toMatch(/«(?! )|(?<! )»/)
      expect(text, key).not.toMatch(/"/)
    }
  })
})
