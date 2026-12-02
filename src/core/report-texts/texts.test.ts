import { describe, expect, it } from 'vitest'
import { LOCALES } from '../locales.js'
import { REPORT_TEXTS } from '../report-model.js'

describe.each(LOCALES)('report texts (%s)', (locale) => {
  const entries = Object.entries(REPORT_TEXTS[locale])
  it('has the same keys and marks as English', () => {
    expect(entries.map(([k]) => k)).toEqual(Object.keys(REPORT_TEXTS.en))
    for (const [k, v] of entries)
      expect(v.match(/\{\w+\}/g)?.sort(), k).toEqual(
        (REPORT_TEXTS.en as Record<string, string>)[k]!.match(/\{\w+\}/g)?.sort(),
      )
  })
  it('has no long dash and no jargon', () => {
    for (const [k, v] of entries) {
      expect(v, k).not.toMatch(/[—–]/)
      expect(v, k).not.toMatch(
        /s[ée]lec?t(?:eur|or|ore)|selektor|selettor|locator|lokator|\bCSS\b|\bJSON\b|\bHTML\b/i,
      )
    }
  })
})
