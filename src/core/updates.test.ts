import { describe, expect, it } from 'vitest'
import { isNewer, latestRelease } from './updates.js'

const answer =
  (body: unknown, status = 200) =>
  async () =>
    new Response(JSON.stringify(body), { status })

describe('updates', () => {
  it('compares versions number by number', () => {
    expect(isNewer('0.2.2', '0.2.1')).toBe(true)
    expect(isNewer('0.10.0', '0.9.9')).toBe(true)
    expect(isNewer('1.0.0', '0.99.0')).toBe(true)
    expect(isNewer('0.2.1', '0.2.1')).toBe(false)
    expect(isNewer('0.2.0', '0.2.1')).toBe(false)
  })
  it('reads the latest release: its version and its page', async () => {
    const page = 'https://github.com/gregorybruneau/allgreen/releases/tag/v0.3.0'
    expect(await latestRelease(answer({ tag_name: 'v0.3.0', html_url: page }))).toEqual({
      version: '0.3.0',
      url: page,
    })
  })
  it('says nothing when it cannot tell: offline, refused, odd answer, a page elsewhere', async () => {
    const offline = async (): Promise<Response> => {
      throw new TypeError('fetch failed')
    }
    expect(await latestRelease(offline)).toBeUndefined()
    expect(await latestRelease(answer({ message: 'rate limited' }, 403))).toBeUndefined()
    expect(await latestRelease(answer({ tag_name: 'nightly', html_url: 'x' }))).toBeUndefined()
    expect(
      await latestRelease(answer({ tag_name: 'v9.0.0', html_url: 'https://example.com/get-it' })),
    ).toBeUndefined()
  })
})
