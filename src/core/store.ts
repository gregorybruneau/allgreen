import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, isAbsolute, join } from 'node:path'
import { writeFileAtomic } from './atomic.js'
import { ProjectFileError } from './project-files.js'
import { SecretNameSchema, type SecretName } from './schema.js'
import { CONTROL_CHAR, SecretsFileError } from './secrets.js'

/** A project's secret values. `set` with an empty value removes the name. */
export type SecretStore = {
  load(): Promise<Record<string, string>>
  set(name: SecretName, value: string): Promise<void>
}

/**
 * Where a project keeps its runs and secrets. `dir` holds the plan files; `secretsLabel` is what messages call the
 * secrets' home.
 */
export type ProjectStore = {
  dir: string
  runsDir: string
  secrets: SecretStore
  secretsLabel: string
}

/** The system keychain, under a service the caller fixes: one entry per account. */
export type Keyring = {
  get(account: string): Promise<string | undefined>
  set(account: string, value: string): Promise<void>
  delete(account: string): Promise<void>
}

/**
 * A {@link Keyring} reached the keychain, but the entry there cannot be read back (malformed, or missing a part).
 * Its message never holds a value.
 */
export class UnreadableEntryError extends Error {
  constructor(reason: string) {
    super(`The keychain entry ${reason}`)
    this.name = 'UnreadableEntryError'
  }
}

/**
 * The keychain cannot be used for this project's secrets; the message never holds a value. `unreadable`: the
 * keychain answered, but its entry for the project cannot be read (saving a secret then starts over).
 */
export class SecretsUnavailableError extends Error {
  constructor(
    reason: string,
    readonly unreadable = false,
  ) {
    super(`The system keychain ${reason}`)
    this.name = 'SecretsUnavailableError'
  }
}

/**
 * Checks `text` is a JSON object of one-line strings; else `fail(reason)` is thrown (the reason never quotes the
 * text: Node would echo a refused value).
 */
function parseSecrets(text: string, fail: (reason: string) => Error): Record<string, string> {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw fail('is not valid JSON')
  }
  if (
    typeof data !== 'object' ||
    data === null ||
    Array.isArray(data) ||
    !Object.values(data).every((v) => typeof v === 'string')
  )
    throw fail('must be a JSON object whose values are all strings')
  if (Object.values(data).some((v: string) => CONTROL_CHAR.test(v)))
    throw fail('has a value with a line break or another control character')
  return data as Record<string, string>
}

/** Refuses a bad name or a value that is not one line of text, before anything is read or written. */
function checkSecret(name: SecretName, value: string, file: string): void {
  SecretNameSchema.parse(name)
  if (typeof value !== 'string') throw new TypeError('A secret value must be a string')
  // Node echoes a refused env value (a NUL byte) in an escaped, truncated form no redaction can match
  if (CONTROL_CHAR.test(value))
    throw new ProjectFileError(file, [
      { path: 'value', message: 'A secret is one line, without control characters' },
    ])
}

/** `values` with `name` set to `value`, or removed when `value` is empty. */
function withSecret(values: Record<string, string>, name: SecretName, value: string) {
  if (value === '') delete values[name]
  else values[name] = value
  return values
}

const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`

/**
 * Keeps a runs folder out of git (its screenshots, videos and traces may show a secret): a `.gitignore` beside it that
 * ignores everything, unless one is already there.
 */
export async function ignoreRuns(runsDir: string): Promise<void> {
  await writeFile(
    join(dirname(runsDir), '.gitignore'),
    '# Allgreen runs: their screenshots, videos and traces may show secrets\n*\n',
    { flag: 'wx' },
  ).catch((e: NodeJS.ErrnoException) => {
    if (e.code !== 'EEXIST') throw e
  })
}

/**
 * The CLI's store: runs in `<dir>/.allgreen/runs`, secrets in `<dir>/allgreen/secrets.local.json` (a missing file
 * gives `{}`, a malformed one throws a {@link SecretsFileError}; written private).
 */
export function fileStore(dir: string): ProjectStore {
  const file = join(dir, 'allgreen', 'secrets.local.json')
  const load = async () => {
    let text: string
    try {
      text = await readFile(file, 'utf8')
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return {}
      throw e
    }
    return parseSecrets(text, (reason) => new SecretsFileError(file, reason))
  }
  return {
    dir,
    runsDir: join(dir, '.allgreen', 'runs'),
    secretsLabel: 'allgreen/secrets.local.json',
    secrets: {
      load,
      async set(name, value) {
        checkSecret(name, value, file)
        await writeFileAtomic(file, json(withSecret(await load(), name, value)), 0o600)
      },
    },
  }
}

/** A project's key in the app's data folder and keychain: the first 16 hex characters of its real path's SHA-256. */
export function projectKey(realDir: string): string {
  return createHash('sha256').update(realDir).digest('hex').slice(0, 16)
}

/**
 * The app's store for the project at `dir` (its real path): runs in `<dataDir>/projects/<key>/runs`, secrets in one
 * keychain entry (account `<key>`, a JSON object). Nothing is written in the project folder; a keychain that fails
 * or holds an unreadable entry throws a {@link SecretsUnavailableError}, except that `set` replaces an unreadable
 * entry.
 */
export function appStore(dir: string, dataDir: string, keyring: Keyring): ProjectStore {
  // a relative path would hash to a second key for the same project
  if (!isAbsolute(dir)) throw new Error(`The project folder must be an absolute path: ${dir}`)
  const key = projectKey(dir)
  const label = 'the system keychain'
  const unreadable = () =>
    new SecretsUnavailableError("holds an unreadable entry for this project's secrets", true)
  const load = async () => {
    const text = await keyring.get(key).catch((e: unknown) => {
      throw e instanceof UnreadableEntryError
        ? unreadable()
        : new SecretsUnavailableError('cannot be read')
    })
    if (text === undefined) return {}
    return parseSecrets(text, unreadable)
  }
  let queue: Promise<unknown> = Promise.resolve() // set() reads then rewrites the one entry: one at a time
  return {
    dir,
    runsDir: join(dataDir, 'projects', key, 'runs'),
    secretsLabel: label,
    secrets: {
      load,
      async set(name, value) {
        checkSecret(name, value, label)
        const run = queue.then(async () => {
          // an unreadable entry is lost anyway: overwriting it is the way out
          const current = await load().catch((e: unknown) => {
            if (e instanceof SecretsUnavailableError && e.unreadable) return {}
            throw e
          })
          const values = withSecret(current, name, value)
          const write =
            Object.keys(values).length === 0
              ? keyring.delete(key)
              : keyring.set(key, JSON.stringify(values))
          await write.catch(() => {
            throw new SecretsUnavailableError('refused to save the secret')
          })
        })
        queue = run.catch(() => {})
        return run
      },
    },
  }
}
