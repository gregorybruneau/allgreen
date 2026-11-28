import { realpath } from 'node:fs/promises'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import type { Page } from '@playwright/test'
import { createRecorder } from '../core/recorder.js'
import { runRegistry } from '../core/run-registry.js'
import { fileStore, type ProjectStore } from '../core/store.js'
import { describeHttp, handleApi, type Recording } from './routes.js'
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
 * any free port if taken. Runs and secrets go through `store` (default: the CLI's files in `dir`). `url` carries the session token the UI needs. `recorder.headless` hides the recording
 * browser; `recordingPage()` is its page (tests drive it). `close()` also closes that browser and stops a run in progress.
 */
export async function startServer(opts: {
  dir: string
  port?: number
  uiDir: string
  recorder?: { headless: boolean }
  store?: ProjectStore
}): Promise<{
  url: string
  token: string
  recordingPage(): Page | undefined
  close(): Promise<void>
}> {
  // Real path once: Playwright reports real paths, so a symlinked dir (macOS /var) would leave them unstripped in errors
  const store = opts.store ?? fileStore(await realpath(opts.dir))
  const dir = store.dir
  const token = newToken()
  const recorder = createRecorder(opts.recorder)
  const recording: Recording = { recorder }
  const runs = runRegistry(store, async (e) => (await describeHttp(store, e)).body)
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
        ? handleApi({ dir, store, runs, recording }, req, res, pathname)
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
    recordingPage: () => recorder.page(),
    close: async () => {
      runs.abort() // its Playwright runs in its own process group: Ctrl-C would not reach it
      await recorder.close()
      await new Promise<void>((resolve, reject) => {
        server.close((e) => (e ? reject(e) : resolve()))
        server.closeAllConnections()
      })
    },
  }
}
