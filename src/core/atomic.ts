import { randomBytes } from 'node:crypto'
import { rename, rm, writeFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'

const RETRY_CODES = new Set(['EPERM', 'EACCES', 'EBUSY'])
const RENAME_TRIES = 10

/** Windows refuses to replace a file another handle (antivirus, indexer, a concurrent read) briefly holds open, so retry with a growing backoff (~0.9 s total). Not gated on win32: elsewhere these codes are rare and the cost is under a second before the same error. */
async function renameWithRetry(from: string, to: string, renameFn: typeof rename): Promise<void> {
  for (let i = 1; ; i++) {
    try {
      return await renameFn(from, to)
    } catch (e) {
      const code = (e as NodeJS.ErrnoException).code
      if (i >= RENAME_TRIES || !code || !RETRY_CODES.has(code)) throw e
      await new Promise((r) => setTimeout(r, 20 * i))
    }
  }
}

/** Writes `data` (text or bytes, with file `mode` if given) to a temp file next to `path`, then renames it over `path`; the temp file is removed on failure. `renameFn` is a test seam. */
export async function writeFileAtomic(
  path: string,
  data: string | Uint8Array,
  mode?: number,
  renameFn: typeof rename = rename,
): Promise<void> {
  const tmp = join(dirname(path), `${basename(path)}.${randomBytes(6).toString('hex')}.tmp`)
  try {
    await writeFile(tmp, data, { mode })
    await renameWithRetry(tmp, path, renameFn)
  } catch (e) {
    await rm(tmp, { force: true })
    throw e
  }
}
