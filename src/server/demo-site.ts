import { createServer, type RequestListener } from 'node:http'
import type { AddressInfo } from 'node:net'
import { fileURLToPath } from 'node:url'
import { decodePath, sendFile } from './static.js'

/** The demo site folder, found relative to this module (works from `src/` and from `dist/`). */
const SITE = fileURLToPath(new URL('../../demo/site/', import.meta.url))

/** The demo pages use inline scripts, which the stricter UI policy of `sendFile` would block. */
const DEMO_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'"

/**
 * Serves the bundled demo site on 127.0.0.1 only (a free port by default). `extra` may answer a request first and
 * returns true when it did (test-only routes).
 */
export async function serveDemoSite(
  opts: {
    port?: number
    extra?: (req: Parameters<RequestListener>[0], res: Parameters<RequestListener>[1]) => boolean
  } = {},
): Promise<{ url: string; close(): Promise<void> }> {
  const server = createServer((req, res) => {
    if (opts.extra?.(req, res)) return
    const { pathname } = new URL(req.url ?? '/', 'http://x')
    const rel = decodePath(pathname === '/' ? 'index.html' : pathname.slice(1))
    sendFile(res, SITE, rel, { 'content-security-policy': DEMO_CSP }).then(
      (sent) => {
        if (!sent) res.writeHead(404).end()
      },
      () => res.writeHead(500).end(),
    )
  })
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(opts.port ?? 0, '127.0.0.1', resolve)
  })
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () =>
      new Promise((resolve) => {
        server.close(() => resolve())
        server.closeAllConnections()
      }),
  }
}
