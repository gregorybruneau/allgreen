import { readFileSync } from 'node:fs'

/** This Allgreen's version. */
export const VERSION = (
  JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as {
    version: string
  }
).version

/** A published version and the page to download it from. */
export type Release = { version: string; url: string }

const LATEST = 'https://api.github.com/repos/gregorybruneau/allgreen/releases/latest'
const PAGES = 'https://github.com/gregorybruneau/allgreen/releases/'

/** The latest published release, from GitHub; nothing when it cannot tell (offline, refused, an odd answer). */
export async function latestRelease(get: typeof fetch = fetch): Promise<Release | undefined> {
  try {
    const res = await get(LATEST, {
      headers: { accept: 'application/vnd.github+json', 'user-agent': 'allgreen' },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return undefined
    const r = (await res.json()) as { tag_name?: unknown; html_url?: unknown }
    const version = typeof r.tag_name === 'string' ? r.tag_name.replace(/^v/, '') : ''
    // a link the window shows: only to this project's own release pages
    if (!/^\d+\.\d+\.\d+$/.test(version) || typeof r.html_url !== 'string') return undefined
    if (!r.html_url.startsWith(PAGES)) return undefined
    return { version, url: r.html_url }
  } catch {
    return undefined
  }
}

/** Whether version `a` comes after `than` (both `x.y.z`). */
export function isNewer(a: string, than: string): boolean {
  const [x, y] = [a, than].map((v) => v.split('.').map(Number))
  for (let i = 0; i < 3; i++)
    if ((x?.[i] ?? 0) !== (y?.[i] ?? 0)) return (x?.[i] ?? 0) > (y?.[i] ?? 0)
  return false
}
