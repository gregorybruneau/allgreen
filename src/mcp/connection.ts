import { readFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { writeFileAtomic } from '../core/atomic.js'

/** Where the desktop app says how to reach it: `{ url, token, pid }`, readable by its user only. */
const file = (dataDir: string) => join(dataDir, 'mcp.json')

type Connection = { url: string; token: string }

const alive = (pid: number) => {
  try {
    process.kill(pid, 0)
    return true
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === 'EPERM' // there, but not ours to signal
  }
}

/** Says how to reach this app's server (`url` without the token), for `allgreen mcp --app`. */
export async function writeConnection(dataDir: string, c: Connection): Promise<void> {
  await writeFileAtomic(file(dataDir), JSON.stringify({ ...c, pid: process.pid }), 0o600)
}

/** Removes the connection file if this process wrote it (another app may have taken over since). */
export async function removeConnection(dataDir: string): Promise<void> {
  const raw = await readFile(file(dataDir), 'utf8').catch(() => '')
  const pid = (() => {
    try {
      return (JSON.parse(raw) as { pid?: unknown }).pid
    } catch {
      return undefined
    }
  })()
  if (pid === process.pid) await rm(file(dataDir), { force: true })
}

/** How to reach the app, or undefined when it has not said or its process is gone. */
export async function readConnection(dataDir: string): Promise<Connection | undefined> {
  try {
    const c = JSON.parse(await readFile(file(dataDir), 'utf8')) as Record<string, unknown>
    if (typeof c.url !== 'string' || typeof c.token !== 'string' || typeof c.pid !== 'number')
      return undefined
    return alive(c.pid) ? { url: c.url, token: c.token } : undefined
  } catch {
    return undefined
  }
}
