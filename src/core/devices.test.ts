import { describe, expect, it } from 'vitest'
import { resolveDevice, supportsBrowser } from './devices.js'

describe('devices', () => {
  it('resolves Desktop to 1440x900, non-mobile', () => {
    const d = resolveDevice('Desktop')
    expect(d.viewport).toEqual({ width: 1440, height: 900 })
    expect(d.isMobile).toBe(false)
  })
  it('resolves a Playwright device', () => {
    expect(resolveDevice('iPhone 15').isMobile).toBe(true)
  })
  it('throws on unknown names, including prototype keys', () => {
    expect(() => resolveDevice('Nope' as never)).toThrow(/Unknown device/)
    expect(() => resolveDevice('constructor' as never)).toThrow(/Unknown device/)
  })
  it('refuses mobile devices on firefox only', () => {
    expect(supportsBrowser('iPhone 15', 'firefox')).toBe(false)
    expect(supportsBrowser('iPhone 15', 'webkit')).toBe(true)
    expect(supportsBrowser('Desktop', 'firefox')).toBe(true)
  })
})
