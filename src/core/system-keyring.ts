import { UnreadableEntryError, type Keyring } from './store.js'

/** The part of a keychain entry that {@link systemKeyring} uses (`Entry` of `@napi-rs/keyring`). */
export type KeyringEntry = {
  getPassword(): string | null
  setPassword(v: string): void
  deletePassword(): boolean
}

const PART = 1000 // UTF-16 units; a Windows credential holds about 1280 characters

const split = (value: string): string[] => {
  const parts: string[] = []
  for (let i = 0; i < value.length || parts.length === 0;) {
    let end = Math.min(i + PART, value.length)
    const last = value.charCodeAt(end - 1)
    if (end < value.length && last >= 0xd800 && last <= 0xdbff) end-- // never cut a surrogate pair
    parts.push(value.slice(i, end))
    i = end
  }
  return parts
}

/**
 * The system keychain (Windows Credential Manager, macOS Keychain, Secret Service), one service for all accounts.
 * A value is stored in parts of at most 1000 UTF-16 units: account `<account>` holds `<n>:<part 0>`, accounts
 * `<account>.1` to `<account>.<n-1>` hold the rest. Reading a malformed head or a missing part throws an
 * {@link UnreadableEntryError}, never with the value; `set` and `delete` replace or remove such an entry.
 * shortcut: a crash between part writes can leave a mixed value, read as unreadable; the user re-enters the secrets
 */
export async function systemKeyring(
  opts: { service?: string; entry?: (service: string, account: string) => KeyringEntry } = {},
): Promise<Keyring> {
  const service = opts.service ?? 'Allgreen'
  const make: (service: string, account: string) => KeyringEntry =
    opts.entry ??
    (await import('@napi-rs/keyring').then(
      ({ Entry }) =>
        (s: string, a: string): KeyringEntry =>
          new Entry(s, a),
    ))
  const at = (account: string, i: number) => make(service, i === 0 ? account : `${account}.${i}`)
  const count = (head: string | null): number => {
    if (head === null) return 0
    const m = /^(\d{1,6}):/.exec(head)
    if (!m || Number(m[1]) < 1) throw new UnreadableEntryError('is malformed')
    return Number(m[1])
  }
  /** How many accounts the entry spans; for a malformed head, the parts found one after the other. */
  const span = (account: string): number => {
    try {
      return count(at(account, 0).getPassword())
    } catch (e) {
      if (!(e instanceof UnreadableEntryError)) throw e
      let n = 1
      while (at(account, n).getPassword() !== null) n++
      return n
    }
  }
  const dropFrom = (account: string, from: number, to: number) => {
    for (let i = from; i < to; i++) at(account, i).deletePassword()
  }
  return {
    get: async (account) => {
      const head = at(account, 0).getPassword()
      const n = count(head)
      if (head === null) return undefined
      let value = head.slice(head.indexOf(':') + 1)
      for (let i = 1; i < n; i++) {
        const part = at(account, i).getPassword()
        if (part === null) throw new UnreadableEntryError('is missing a part')
        value += part
      }
      return value
    },
    set: async (account, value) => {
      const parts = split(value)
      const old = span(account)
      parts.forEach((p, i) => i > 0 && at(account, i).setPassword(p))
      at(account, 0).setPassword(`${parts.length}:${parts[0] ?? ''}`)
      dropFrom(account, parts.length, old)
    },
    delete: async (account) => {
      const n = span(account)
      if (n === 0) return
      dropFrom(account, 1, n)
      at(account, 0).deletePassword()
    },
  }
}
