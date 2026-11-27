import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { describeWithSecrets, handleApi } from './routes.js'
import { runRegistry } from './runs.js'
import { isAllowed, newToken } from './security.js'
import { serveUi } from './static.js'

const listen = (server: Server, port: number) =>
  new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () => {
      server.off('error', reject)
      resolve()
    })
  })

/**
 * Serves the JSON API over the project in `dir` and the built UI in `uiDir`, on 127.0.0.1 only. Port 4747 by default,
 * any free port if taken. `url` carries the session token the UI needs.
 */
export async function startServer(opts: {
  dir: string
  port?: number
  uiDir: string
}): Promise<{ url: string; token: string; close(): Promise<void> }> {
  const token = newToken()
  const runs = runRegistry(opts.dir, async (e) => (await describeWithSecrets(opts.dir, e)).body)
  let port = 0
  const server = createServer((req, res) => {
    res.setHeader('x-content-type-options', 'nosniff')
    const done = (e?: unknown) => {
      if (e === undefined) return
      console.error(`Allgreen server error (${e instanceof Error ? e.name : typeof e})`) // no message: could hold a secret
      if (!res.headersSent) res.writeHead(500)
      res.end()
    }
    try {
      const { pathname } = new URL(req.url ?? '/', 'http://x')
      if (pathname.startsWith('/api/')) res.setHeader('cache-control', 'no-store') // refusals included
      if (!isAllowed(req, port, token)) {
        res.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ error: 'forbidden', message: 'Forbidden' }))
        return
      }
      const handled = pathname.startsWith('/api/')
        ? handleApi({ dir: opts.dir, runs }, req, res, pathname)
        : serveUi(res, opts.uiDir, pathname)
      handled.then(() => done(), done)
    } catch (e) {
      done(e) // a malformed request URL
    }
  })
  try {
    await listen(server, opts.port ?? 4747)
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'EADDRINUSE') throw e
    await listen(server, 0)
  }
  port = (server.address() as AddressInfo).port
  return {
    url: `http://127.0.0.1:${port}/?token=${token}`,
    token,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((e) => (e ? reject(e) : resolve()))
        server.closeAllConnections()
      }),
  }
}
