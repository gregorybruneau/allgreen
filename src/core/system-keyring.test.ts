import { randomUUID } from 'node:crypto'
import { describe, expect, test } from 'vitest'
import { UnreadableEntryError } from './store.js'
import { systemKeyring, type KeyringEntry } from './system-keyring.js'

function fake() {
  const map = new Map<string, string>()
  const entry = (service: string, account: string): KeyringEntry => {
    const key = `${service}\0${account}`
    return {
      getPassword: () => map.get(key) ?? null,
      setPassword: (v) => {
        if (v.length > 1280) throw new Error('too long')
        map.set(key, v)
      },
      deletePassword: () => map.delete(key),
    }
  }
  return { map, entry }
}

describe('systemKeyring', () => {
  test('a short value is one entry', async () => {
    const { map, entry } = fake()
    const k = await systemKeyring({ entry })
    await k.set('a', 'hello')
    expect(map.size).toBe(1)
    expect(await k.get('a')).toBe('hello')
    expect(await k.get('b')).toBeUndefined()
  })

  test('a value of 10 000 characters round-trips', async () => {
    const { map, entry } = fake()
    const k = await systemKeyring({ entry })
    const value = Array.from({ length: 10_000 }, (_, i) => String.fromCharCode(97 + (i % 26))).join(
      '',
    )
    await k.set('a', value)
    expect(map.size).toBe(10)
    expect(await k.get('a')).toBe(value)
    await k.delete('a')
    expect(map.size).toBe(0)
  })

  test('an emoji at a cut is not split', async () => {
    const { map, entry } = fake()
    const k = await systemKeyring({ entry })
    const value = `${'x'.repeat(999)}😀${'y'.repeat(50)}`
    await k.set('a', value)
    expect(map.size).toBe(2)
    expect(await k.get('a')).toBe(value)
  })

  test('a shorter value removes the old extra parts', async () => {
    const { map, entry } = fake()
    const k = await systemKeyring({ entry })
    await k.set('a', 'z'.repeat(3500))
    expect(map.size).toBe(4)
    await k.set('a', 'short')
    expect(map.size).toBe(1)
    expect(await k.get('a')).toBe('short')
  })

  test('deleting an absent entry does nothing', async () => {
    const { entry } = fake()
    const k = await systemKeyring({ entry })
    await expect(k.delete('nope')).resolves.toBeUndefined()
  })

  test('a missing part is an error without the value', async () => {
    const { map, entry } = fake()
    const k = await systemKeyring({ entry })
    await k.set('a', 'SECRET'.repeat(500))
    map.delete('Allgreen\0a.1')
    const error = await k.get('a').catch((e: Error) => e)
    expect(error).toBeInstanceOf(Error)
    expect((error as Error).message).not.toContain('SECRET')
  })

  test('a malformed head is unreadable, yet deleted with its parts and overwritten', async () => {
    const { map, entry } = fake()
    const k = await systemKeyring({ entry })
    for (const a of ['a', 'a.1', 'a.2']) map.set(`Allgreen\0${a}`, 'SECRET')
    const error = await k.get('a').catch((e: Error) => e)
    expect(error).toBeInstanceOf(UnreadableEntryError)
    expect((error as Error).message).not.toContain('SECRET')
    await k.delete('a')
    expect(map.size).toBe(0)
    for (const a of ['a', 'a.1']) map.set(`Allgreen\0${a}`, 'SECRET')
    await k.set('a', 'new')
    expect([...map.keys()]).toEqual(['Allgreen\0a'])
    expect(await k.get('a')).toBe('new')
  })

  test('an entry missing a part is deleted whole', async () => {
    const { map, entry } = fake()
    const k = await systemKeyring({ entry })
    await k.set('a', 'SECRET'.repeat(500))
    map.delete('Allgreen\0a.1')
    await k.delete('a')
    expect(map.size).toBe(0)
  })

  test('an unreachable keychain is not an unreadable entry', async () => {
    const entry = (): KeyringEntry => {
      const locked = () => {
        throw new Error('locked')
      }
      return { getPassword: locked, setPassword: locked, deletePassword: locked }
    }
    const k = await systemKeyring({ entry })
    for (const call of [k.get('a'), k.set('a', 'x'), k.delete('a')]) {
      const e = await call.catch((x: unknown) => x)
      expect(e).toBeInstanceOf(Error)
      expect(e).not.toBeInstanceOf(UnreadableEntryError)
    }
  })
})

describe.skipIf(process.platform === 'linux')('real keychain', () => {
  test('real keychain round-trips 10 000 characters and deletes', async () => {
    const k = await systemKeyring({ service: `Allgreen-test-${randomUUID()}` })
    const value = 'é😀k'.repeat(2500)
    try {
      await k.set('acct', value)
      expect(await k.get('acct')).toBe(value)
    } finally {
      await k.delete('acct')
    }
    expect(await k.get('acct')).toBeUndefined()
  })
})
