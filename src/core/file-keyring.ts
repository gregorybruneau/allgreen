import { mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { writeFileAtomic } from './atomic.js'
import type { Keyring } from './store.js'

/**
 * A keyring in `<dataDir>/dev-keyring.json` (accounts as keys, written private and atomically). For tests and
 * development only: the values sit in a plain file, where the system keychain would encrypt them.
 */
export function fileKeyring(dataDir: string): Keyring {
  const file = join(dataDir, 'dev-keyring.json')
  const load = async (): Promise<Record<string, string>> => {
    let text: string
    try {
      text = await readFile(file, 'utf8')
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return {}
      throw e
    }
    try {
      return JSON.parse(text) as Record<string, string>
    } catch {
      throw new Error(`${file} is not valid JSON`) // never the parser's message: it would quote a value
    }
  }
  let queue: Promise<unknown> = Promise.resolve() // read then rewrite the one file: one change at a time
  const change = (edit: (values: Record<string, string>) => void) => {
    const run = queue.then(async () => {
      const values = await load()
      edit(values)
      await mkdir(dataDir, { recursive: true })
      await writeFileAtomic(file, `${JSON.stringify(values, null, 2)}\n`, 0o600)
    })
    queue = run.catch(() => {})
    return run
  }
  return {
    get: async (account) => {
      const values = await load()
      return Object.hasOwn(values, account) ? values[account] : undefined
    },
    set: (account, value) => change((v) => void (v[account] = value)),
    delete: (account) => change((v) => void delete v[account]),
  }
}
