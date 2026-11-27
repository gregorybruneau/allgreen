import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const TOKEN = 'a'.repeat(64)
const store = new Map<string, string>()

beforeEach(() => {
  vi.resetModules()
  store.clear()
  vi.stubGlobal('location', { href: `http://127.0.0.1:4747/project?token=${TOKEN}#top` })
  vi.stubGlobal('history', { state: { k: 1 }, replaceState: vi.fn() })
  vi.stubGlobal('sessionStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  })
})
afterEach(() => vi.unstubAllGlobals())

const reply = (status: number, body?: unknown) =>
  vi.fn(async () => new Response(body === undefined ? null : JSON.stringify(body), { status }))

describe('api', () => {
  it('takes the token from the address once, keeps it for the session and strips it', async () => {
    const { captureToken } = await import('./api.js')
    captureToken()
    expect(history.replaceState).toHaveBeenCalledWith(
      { k: 1 },
      '',
      'http://127.0.0.1:4747/project#top',
    )
    expect(store.get('allgreen.token')).toBe(TOKEN)
  })

  it('sends the token header and a JSON body, and returns the parsed answer', async () => {
    const fetch = reply(200, { version: 'v2' })
    vi.stubGlobal('fetch', fetch)
    const { api, captureToken } = await import('./api.js')
    captureToken()
    expect(await api('PUT', '/api/project', { version: 'v1' })).toEqual({ version: 'v2' })
    expect(fetch).toHaveBeenCalledWith('/api/project', {
      method: 'PUT',
      headers: { 'x-allgreen-token': TOKEN, 'content-type': 'application/json' },
      body: '{"version":"v1"}',
    })
  })

  it('returns undefined for an empty answer', async () => {
    vi.stubGlobal('fetch', reply(204))
    const { api } = await import('./api.js')
    expect(await api('PUT', '/api/secrets/A', { value: '' })).toBeUndefined()
  })

  it('throws an ApiError filled from { error, message, ...details }', async () => {
    const issues = [{ path: 'baseUrl', message: 'bad' }]
    vi.stubGlobal('fetch', reply(422, { error: 'invalid', message: 'Invalid', file: 'f', issues }))
    const { api, ApiError } = await import('./api.js')
    const e = await api('PUT', '/api/project', {}).catch((e: unknown) => e)
    expect(e).toBeInstanceOf(ApiError)
    expect(e).toMatchObject({
      status: 422,
      code: 'invalid',
      message: 'Invalid',
      details: { file: 'f', issues },
    })
  })

  it('gives an ApiError for an answer that is not from the API', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('<html>', { status: 502 })),
    )
    const { api } = await import('./api.js')
    await expect(api('GET', '/api/project')).rejects.toMatchObject({
      status: 502,
      code: 'internal',
    })
  })

  it('maps issue paths to form fields, several files included, and keeps the rest apart', async () => {
    const { ApiError, fieldErrors } = await import('./api.js')
    const e = new ApiError(422, 'invalid', 'Invalid', {
      errors: [
        {
          file: 'p',
          issues: [
            { path: 'devices.2', message: 'Unknown device name' },
            { path: 'basicAuth.username', message: 'Too short' },
          ],
        },
        { file: 'q', issues: [{ path: 'steps', message: 'Required' }] },
      ],
    })
    expect(fieldErrors(e, ['devices', 'basicAuth.username'])).toEqual({
      fields: { devices: 'Unknown device name', 'basicAuth.username': 'Too short' },
      other: [{ path: 'steps', message: 'Required' }],
    })
  })

  it('throws a NetworkError when the server never answers', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))),
    )
    const { api, NetworkError } = await import('./api.js')
    await expect(api('GET', '/api/project')).rejects.toBeInstanceOf(NetworkError)
  })

  it('builds run file addresses with the token', async () => {
    const { captureToken, fileUrl } = await import('./api.js')
    captureToken()
    expect(fileUrl('2026-11-26T10-00-00-000Z', 'a b/shot.png')).toBe(
      `/api/runs/2026-11-26T10-00-00-000Z/files/a%20b/shot.png?token=${TOKEN}`,
    )
  })
})
