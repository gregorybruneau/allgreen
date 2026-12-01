import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { compileTarget } from './compile.js'
import { convertAction, type RecordedAction } from './recorded.js'

const lines = readFileSync(new URL('../../test/fixtures/recorded.jsonl', import.meta.url), 'utf8')
  .trim()
  .split('\n')
  .map((l) => JSON.parse(l) as RecordedAction)
const ctx = { baseUrl: 'http://127.0.0.1:4000', mainPage: 'p1' }
const at = (i: number) => convertAction(lines[i]!, ctx)

describe('convertAction', () => {
  it('ignores openPage and turns navigate into goto', () => {
    expect(at(0)).toBeNull()
    expect(at(1)).toEqual({ step: { action: 'goto', path: '/login.html' } })
    const nav = (url: string) => convertAction({ ...lines[1]!, url }, ctx)
    expect(nav('http://127.0.0.1:4000/a?q=1#x')).toEqual({
      step: { action: 'goto', path: '/a?q=1#x' },
    })
    expect(nav('https://other.example/')).toMatchObject({ skip: 'otherSite' })
    expect(nav('about:blank')).toBeNull()
    expect(nav('about:srcdoc')).toMatchObject({ skip: 'otherSite' })
  })

  it('converts a nested click', () => {
    expect(at(4)).toEqual({
      step: {
        action: 'click',
        target: {
          by: 'role',
          role: 'button',
          name: 'Add to cart',
          within: { by: 'role', role: 'region', name: 'Product B' },
        },
      },
    })
  })

  it('converts fill, select, check, uncheck and press', () => {
    expect(at(2)).toEqual({
      step: {
        action: 'fill',
        value: 'allgreen-demo',
        target: { by: 'role', role: 'textbox', name: 'Password' },
      },
    })
    expect(at(5)).toMatchObject({ step: { action: 'press', key: 'Enter' } })
    expect(at(7)).toMatchObject({ step: { action: 'select', option: 'M' } })
    expect(at(7)).toMatchObject({ step: { target: { by: 'label', text: 'Size SM' } } })
    expect(at(8)).toMatchObject({ step: { action: 'check', checked: true } })
    expect(at(9)).toMatchObject({ step: { action: 'check', checked: false } })
    expect(at(10)).toMatchObject({ step: { action: 'press', key: 'Control+a' } })
  })

  it('prefixes every modifier in order', () => {
    expect(convertAction({ ...lines[10]!, modifiers: 15 }, ctx)).toMatchObject({
      step: { key: 'Control+Alt+Shift+Meta+a' },
    })
  })

  it('ignores the duplicate click of an Enter submit', () => {
    expect(at(6)).toBeNull()
    // also on a button with no visible name: nothing to skip, it was never a click
    expect(convertAction({ ...lines[6]!, locator: lines[11]!.locator }, ctx)).toBeNull()
  })

  it('follows a tab a click opened, and keeps what a click downloads', () => {
    // in the tab a click opened: a step; in any other tab, skipped
    expect(convertAction({ ...lines[3]!, pageGuid: 'p2' }, { ...ctx, tab: 'p2' })).toMatchObject({
      step: { action: 'click' },
    })
    expect(convertAction({ ...lines[3]!, pageGuid: 'p3' }, { ...ctx, tab: 'p2' })).toMatchObject({
      skip: 'otherTab',
    })
    const signal = (name: string) =>
      convertAction({ ...lines[3]!, signals: [{ name }] } as never, ctx) as { step: object }
    expect(signal('popup').step).toMatchObject({ action: 'click', opensTab: true })
    expect(signal('download').step).toMatchObject({ action: 'click', download: {} })
    expect(signal('dialog').step).not.toHaveProperty('opensTab')
    // a link that opens a tab only to download: the file is what counts
    const both = convertAction(
      { ...lines[3]!, signals: [{ name: 'popup' }, { name: 'download' }] } as never,
      ctx,
    ) as { step: object }
    expect(both.step).toMatchObject({ download: {} })
    expect(both.step).not.toHaveProperty('opensTab')
  })

  it('skips with a reason', () => {
    expect(at(11)).toMatchObject({ skip: 'unnamedElement', action: 'click' })
    expect(convertAction({ ...lines[3]!, button: 'middle' }, ctx)).toMatchObject({
      skip: 'otherButton',
    })
    expect(convertAction({ ...lines[3]!, name: 'drag' }, ctx)).toMatchObject({
      skip: 'unsupported',
    })
  })

  it('handles nth, first, exact and unsupported chains', () => {
    const loc = (l: object) => convertAction({ ...lines[3]!, locator: l as never }, ctx)
    const btn = { kind: 'role', body: 'button', options: { attrs: [], exact: true, name: 'Go' } }
    expect(loc({ ...btn, next: { kind: 'nth', body: 2 } })).toMatchObject({
      step: { target: { by: 'role', role: 'button', name: 'Go', exact: true, nth: 3 } },
    })
    expect(loc({ ...btn, next: { kind: 'first', body: '' } })).toMatchObject({
      step: { target: { nth: 1 } },
    })
    expect(loc({ ...btn, next: { kind: 'last', body: '' } })).toMatchObject({
      step: { target: { last: true } },
    })
    expect(loc({ kind: 'text', body: 'Hi', options: { exact: false } })).toEqual({
      step: { action: 'click', target: { by: 'text', text: 'Hi' } },
    })
    const target = (l: object) => (loc(l) as { step: { target: unknown } }).step.target
    expect(target({ kind: 'test-id', body: 'x' })).toEqual({ by: 'testId', text: 'x' })
    expect(target({ kind: 'alt', body: 'Logo', options: { exact: true } })).toEqual({
      by: 'alt',
      text: 'Logo',
      exact: true,
    })
    expect(target({ kind: 'title', body: 'Help', options: { exact: false } })).toEqual({
      by: 'title',
      text: 'Help',
    })
    expect(loc({ kind: 'default', body: '#x' })).toMatchObject({ skip: 'unnamedElement' })
    expect(loc({ ...btn, options: { attrs: [['pressed', true]], name: 'Go' } })).toMatchObject({
      skip: 'unnamedElement',
    })
    expect(loc({ kind: 'nth', body: 0 })).toMatchObject({ skip: 'unnamedElement' })
    const deep = [1, 2, 3, 4, 5].reduceRight<object | undefined>(
      (next, i) => ({ kind: 'text', body: `t${i}`, next }),
      undefined,
    )
    expect(loc(deep as object)).toMatchObject({ skip: 'unnamedElement' })
  })

  it('round-trips targets to Playwright expressions', () => {
    const step = (at(4) as { step: { target: Parameters<typeof compileTarget>[0] } }).step
    expect(compileTarget(step.target)).toBe(
      'page.getByRole("region", { name: "Product B" }).getByRole("button", { name: "Add to cart" })',
    )
  })
})

describe('phase 1 in the recorder', () => {
  it('keeps double and right clicks, and several options', () => {
    expect(at(12)).toMatchObject({ step: { action: 'click', double: true } })
    expect(convertAction({ ...lines[3]!, button: 'right' }, ctx)).toMatchObject({
      step: { action: 'click', button: 'right' },
    })
    expect(convertAction({ ...lines[7]!, options: ['M', 'L'] }, ctx)).toMatchObject({
      step: { action: 'select', options: ['M', 'L'] },
    })
  })
  it('keeps an upload of files the project has, and says how to add the others', () => {
    const upload = { ...lines[3]!, name: 'setInputFiles', files: ['cv.pdf'] }
    expect(convertAction(upload, { ...ctx, files: ['cv.pdf'] })).toMatchObject({
      step: { action: 'upload', files: ['cv.pdf'] },
    })
    expect(convertAction(upload, { ...ctx, files: [] })).toMatchObject({ skip: 'uploadFile' })
  })
})
