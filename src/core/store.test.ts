import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { SecretsFileError } from './secrets.js'
import {
  appStore,
  fileStore,
  ignoreRuns,
  projectKey,
  SecretsUnavailableError,
  UnreadableEntryError,
  type Keyring,
} from './store.js'

const tmp = async (secrets?: string) => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
  if (secrets !== undefined) {
    await mkdir(join(dir, 'allgreen'))
    await writeFile(join(dir, 'allgreen/secrets.local.json'), secrets)
  }
  return dir
}
const load = async (secrets?: string) => fileStore(await tmp(secrets)).secrets.load()

/** A keyring in memory; `entries` is what it holds. */
const memoryKeyring = () => {
  const entries = new Map<string, string>()
  const keyring: Keyring = {
    get: async (account) => entries.get(account),
    set: async (account, value) => void entries.set(account, value),
    delete: async (account) => void entries.delete(account),
  }
  return { entries, keyring }
}

describe('fileStore', () => {
  it('keeps runs and secrets where the CLI always did', async () => {
    const store = fileStore('/p')
    expect(store.dir).toBe('/p')
    expect(store.runsDir).toBe(join('/p', '.allgreen', 'runs'))
    expect(store.secretsLabel).toBe('allgreen/secrets.local.json')
  })
  it('reads and writes secrets.local.json, leaving .gitignore intact', async () => {
    const dir = await tmp('{"A":"1"}')
    await writeFile(join(dir, 'allgreen/.gitignore'), 'secrets.local.json\n')
    const store = fileStore(dir)
    await store.secrets.set('B', '2')
    expect(await store.secrets.load()).toEqual({ A: '1', B: '2' })
    await store.secrets.set('A', '')
    expect(JSON.parse(await readFile(join(dir, 'allgreen/secrets.local.json'), 'utf8'))).toEqual({
      B: '2',
    })
    expect(await readFile(join(dir, 'allgreen/.gitignore'), 'utf8')).toBe('secrets.local.json\n')
  })
  it('returns {} when the file is missing', async () => {
    expect(await load()).toEqual({})
  })
  it('reads string values', async () => {
    expect(await load('{"A":"1"}')).toEqual({ A: '1' })
  })
  it('rejects invalid JSON and non-string values, naming the file', async () => {
    await expect(load('{nope')).rejects.toThrow(/secrets\.local\.json/)
    await expect(load('{"A":1}')).rejects.toThrow(/secrets\.local\.json/)
    await expect(load('[]')).rejects.toThrow(/secrets\.local\.json/)
  })
  it('rejects a hand-written value with a control character, as a typed error', async () => {
    for (const value of ['hun\u0000ter2', 'two\nlines', 'a\tb']) {
      const e = await load(JSON.stringify({ A: value })).catch((x: unknown) => x)
      expect(e).toBeInstanceOf(SecretsFileError)
      expect(String((e as Error).message)).not.toContain(value.slice(0, 3))
    }
    await expect(load('{nope')).rejects.toBeInstanceOf(SecretsFileError)
  })
})

describe('projectKey', () => {
  it('is stable and 16 hex characters', () => {
    expect(projectKey('/a/b')).toMatch(/^[0-9a-f]{16}$/)
    expect(projectKey('/a/b')).toBe(projectKey('/a/b'))
    expect(projectKey('/a/c')).not.toBe(projectKey('/a/b'))
  })
})

describe('appStore', () => {
  it('keeps runs under the data folder', () => {
    const { keyring } = memoryKeyring()
    const store = appStore('/p', '/data', keyring)
    expect(store.dir).toBe('/p')
    expect(store.runsDir).toBe(join('/data', 'projects', projectKey('/p'), 'runs'))
    expect(store.secretsLabel).toBe('the system keychain')
  })
  it('keychain store never touches secrets.local.json', async () => {
    const dir = await tmp()
    const { entries, keyring } = memoryKeyring()
    const store = appStore(dir, await tmp(), keyring)
    await store.secrets.set('PASSWORD', 'hunter2')
    await store.secrets.set('TOKEN', 'abc')
    expect(await store.secrets.load()).toEqual({ PASSWORD: 'hunter2', TOKEN: 'abc' })
    await store.secrets.set('TOKEN', '')
    expect(await store.secrets.load()).toEqual({ PASSWORD: 'hunter2' })
    expect(await readdir(dir)).toEqual([])
    expect([...entries.keys()]).toEqual([projectKey(dir)])
    expect(JSON.parse(entries.get(projectKey(dir))!)).toEqual({ PASSWORD: 'hunter2' })
    expect(existsSync(join(dir, 'allgreen', 'secrets.local.json'))).toBe(false)
  })
  it('keeps both of two concurrent sets', async () => {
    const { entries, keyring } = memoryKeyring()
    const slow: Keyring = {
      ...keyring,
      get: async (a) => {
        const v = entries.get(a)
        await new Promise((r) => setTimeout(r, 5))
        return v
      },
    }
    const store = appStore('/p', '/data', slow)
    await Promise.all([store.secrets.set('A', '1'), store.secrets.set('B', '2')])
    expect(await store.secrets.load()).toEqual({ A: '1', B: '2' })
  })
  it('refuses a relative folder', () => {
    expect(() => appStore('p', '/data', memoryKeyring().keyring)).toThrow(/absolute/)
  })
  it('deletes the entry when the last secret is removed', async () => {
    const { entries, keyring } = memoryKeyring()
    const store = appStore('/p', '/data', keyring)
    await store.secrets.set('A', '1')
    await store.secrets.set('A', '')
    expect(entries.size).toBe(0)
  })
  it('validates names and values like the file store', async () => {
    const { entries, keyring } = memoryKeyring()
    const store = appStore('/p', '/data', keyring)
    await expect(store.secrets.set('lower', 'x')).rejects.toThrow()
    await expect(store.secrets.set('A', 'two\nlines')).rejects.toThrow()
    expect(entries.size).toBe(0)
  })
  it('a failing keyring is a readable error', async () => {
    const value = 'hunter2-secret'
    const failing: Keyring = {
      get: () => Promise.reject(new Error(`locked, holds ${value}`)),
      set: () => Promise.reject(new Error(`refused ${value}`)),
      delete: () => Promise.reject(new Error(`refused ${value}`)),
    }
    for (const store of [
      appStore('/p', '/data', failing),
      appStore('/p', '/data', { ...memoryKeyring().keyring, get: async () => `{"A":"${value}"` }),
      appStore('/p', '/data', { ...memoryKeyring().keyring, get: async () => `{"A":1}` }),
    ]) {
      const e = await store.secrets.load().catch((x: unknown) => x)
      expect(e).toBeInstanceOf(SecretsUnavailableError)
      expect((e as Error).message).toMatch(/keychain/)
      expect((e as Error).message).not.toContain(value)
    }
    const { keyring } = memoryKeyring()
    const e = await appStore('/p', '/data', { ...keyring, set: failing.set })
      .secrets.set('A', value)
      .catch((x: unknown) => x)
    expect(e).toBeInstanceOf(SecretsUnavailableError)
    expect((e as Error).message).not.toContain(value)
  })
  it('saving over an unreadable entry starts over; a keychain that cannot be read still fails', async () => {
    for (const get of [
      () => Promise.reject(new UnreadableEntryError('is malformed')),
      async () => '{"A":',
    ]) {
      const { entries, keyring } = memoryKeyring()
      const store = appStore('/p', '/data', { ...keyring, get })
      await expect(store.secrets.load()).rejects.toBeInstanceOf(SecretsUnavailableError)
      await store.secrets.set('B', '2')
      expect([...entries.values()]).toEqual(['{"B":"2"}'])
    }
    const { entries, keyring } = memoryKeyring()
    const locked = appStore('/p', '/data', {
      ...keyring,
      get: () => Promise.reject(new Error('locked')),
    })
    await expect(locked.secrets.set('B', '2')).rejects.toBeInstanceOf(SecretsUnavailableError)
    expect(entries.size).toBe(0)
  })
})

describe('ignoreRuns', () => {
  it('keeps the runs folder out of git, without touching a .gitignore already there', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'allgreen-ignore-'))
    const runsDir = join(dir, '.allgreen', 'runs')
    await mkdir(runsDir, { recursive: true })
    await ignoreRuns(runsDir)
    expect(await readFile(join(dir, '.allgreen', '.gitignore'), 'utf8')).toContain('*')
    await writeFile(join(dir, '.allgreen', '.gitignore'), 'mine\n')
    await ignoreRuns(runsDir)
    expect(await readFile(join(dir, '.allgreen', '.gitignore'), 'utf8')).toBe('mine\n')
    await rm(dir, { recursive: true, force: true })
  })
})
