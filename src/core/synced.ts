import { homedir } from 'node:os'

export type SyncedProvider = 'iCloud' | 'OneDrive' | 'Dropbox' | 'Google Drive' | 'maybe iCloud'

/** What `syncedFolder` reads from the machine; a parameter so every platform is testable anywhere. */
export type SyncEnv = {
  home: string
  platform: NodeJS.Platform
  vars: Record<string, string | undefined>
}

const CLOUD_STORAGE: [prefix: string, provider: SyncedProvider][] = [
  ['icloud', 'iCloud'],
  ['onedrive', 'OneDrive'],
  ['dropbox', 'Dropbox'],
  ['googledrive', 'Google Drive'],
]

/**
 * The sync service that keeps `path` in step with a cloud, if any. Compares whole path segments (`~/Documents-old` is
 * not under `~/Documents`), ignoring case on Windows. `maybe iCloud`: macOS "Desktop & Documents" sync leaves no
 * trace in the path.
 */
export function syncedFolder(
  path: string,
  env: SyncEnv = { home: homedir(), platform: process.platform, vars: process.env },
): SyncedProvider | undefined {
  const win = env.platform === 'win32'
  const segments = (p: string) =>
    p
      .split(/[\\/]+/)
      .filter(Boolean)
      .map((s) => (win ? s.toLowerCase() : s))
  const target = segments(path)
  /** The segments after `base`, when `path` is `base` or below it. */
  const below = (base: string | undefined) => {
    if (!base) return undefined
    const b = segments(base)
    return b.length && b.every((s, i) => s === target[i]) ? target.slice(b.length) : undefined
  }
  const home = env.home
  if (env.platform === 'darwin') {
    if (below(`${home}/Library/Mobile Documents`)) return 'iCloud'
    const cloud = below(`${home}/Library/CloudStorage`)
    if (cloud)
      return CLOUD_STORAGE.find(([prefix]) => cloud[0]?.toLowerCase().startsWith(prefix))?.[1]
    if (below(`${home}/Dropbox`)) return 'Dropbox'
    if (below(`${home}/Documents`) || below(`${home}/Desktop`)) return 'maybe iCloud'
  }
  if (win) {
    const { OneDrive, OneDriveConsumer, OneDriveCommercial } = env.vars
    if ([OneDrive, OneDriveConsumer, OneDriveCommercial].some(below)) return 'OneDrive'
    if (below(`${home}\\Dropbox`)) return 'Dropbox'
    if (target.some((s) => s === 'my drive' || s === 'mon drive')) return 'Google Drive'
  }
  return undefined
}
