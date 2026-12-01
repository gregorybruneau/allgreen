import { describe, expect, it } from 'vitest'
import en from './en.js'
import fr from './fr.js'
import de from './de.js'
import es from './es.js'
import itMessages from './it.js'

type Tree = { [key: string]: string | Tree }

/** `[dotted key, text]` for every message. */
const entries = (tree: Tree, prefix = ''): [string, string][] =>
  Object.entries(tree).flatMap(([k, v]) =>
    typeof v === 'string' ? [[prefix + k, v] as [string, string]] : entries(v, `${prefix}${k}.`),
  )

describe('interface messages', () => {
  const ALL = [
    ['en', en],
    ['fr', fr],
    ['de', de],
    ['es', es],
    ['it', itMessages],
  ] as const

  it.each(ALL)('%s has the same keys as English', (_, messages) => {
    expect(entries(messages).map(([k]) => k)).toEqual(entries(en).map(([k]) => k))
  })

  it.each(ALL)('%s never says selector, locator, CSS or JSON', (_, messages) => {
    for (const [key, text] of entries(messages))
      expect(text, key).not.toMatch(
        /s[ée]lec?t(?:eur|or|ore)|selektor|selettor|locator|lokator|\bCSS\b|\bJSON\b/i,
      )
  })

  it.each(ALL)(
    '%s has no long dashes (— or –): a colon or a new sentence reads better',
    (_, messages) => {
      for (const [key, text] of entries(messages)) expect(text, key).not.toMatch(/[—–]/)
    },
  )

  it('French guillemets hug their text with non-breaking spaces', () => {
    for (const [key, text] of entries(fr)) {
      expect(text, key).not.toMatch(/«(?! )|(?<! )»/)
      expect(text, key).not.toMatch(/"/)
    }
  })
})
