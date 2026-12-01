import { randomBytes, timingSafeEqual } from 'node:crypto'
import type { IncomingHttpHeaders } from 'node:http'

/** A fresh session token: 32 random bytes in hex. */
export function newToken(): string {
  return randomBytes(32).toString('hex')
}

const same = (a: string, b: string) => {
  const [x, y] = [Buffer.from(a), Buffer.from(b)]
  return x.length === y.length && timingSafeEqual(x, y) // byte lengths: a non-ASCII token must not throw
}

/** Run files are loaded by `<img>` and the trace viewer, which cannot send headers: they may carry `?token=`. */
export const FILES = /^\/api\/runs\/[^/]+\/files\//

/**
 * The trust boundary: `Host` must be `127.0.0.1:<port>` or `localhost:<port>` (DNS rebinding), a present `Origin`
 * must be that same host (other web pages), and `/api/*` needs the session token. `aiToken`, the one the AI relay
 * reads from a file, opens the AI's route only: if that file leaks, the rest of the app stays closed.
 */
export function isAllowed(
  req: { url?: string; method?: string; headers: IncomingHttpHeaders },
  port: number,
  token: string,
  aiToken?: string,
): boolean {
  const host = req.headers.host ?? ''
  if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) return false
  const origin = req.headers.origin
  if (origin !== undefined && origin !== `http://${host}`) return false
  const url = new URL(req.url ?? '/', 'http://x')
  if (!url.pathname.startsWith('/api/')) return true
  const header = req.headers['x-allgreen-token']
  const given =
    typeof header === 'string'
      ? header
      : FILES.test(url.pathname) && (req.method === 'GET' || req.method === 'HEAD')
        ? (url.searchParams.get('token') ?? '')
        : ''
  if (same(given, token)) return true
  return (
    aiToken !== undefined &&
    typeof header === 'string' &&
    url.pathname === '/api/app/mcp' &&
    same(header, aiToken)
  )
}
