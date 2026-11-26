import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE = fileURLToPath(new URL('../../demo/site/', import.meta.url))

/**
 * Test-only page whose "Continue" button appears from the 2nd visit on (makes a plan flaky). Visits are counted
 * per `?key=` value, so each test uses its own key. Not part of the demo site.
 */
export const FLAKY_PATH = '/__test/flaky.html'

/** Serves `demo/site/` (plus {@link FLAKY_PATH}) on `port` of 127.0.0.1 (default: a free one). */
export async function serveDemo(port = 0): Promise<{ url: string; close: () => Promise<void> }> {
  const flakyVisits = new Map<string, number>()
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://x')
    const path = url.pathname
    if (path === FLAKY_PATH) {
      const key = url.searchParams.get('key') ?? ''
      const visits = (flakyVisits.get(key) ?? 0) + 1
      flakyVisits.set(key, visits)
      res.writeHead(200, { 'content-type': 'text/html' })
      res.end(`<!doctype html><title>Flaky</title>${visits > 1 ? '<button>Continue</button>' : ''}`)
      return
    }
    const file = normalize(join(SITE, path === '/' ? 'index.html' : path))
    if (!file.startsWith(SITE)) return void res.writeHead(403).end()
    readFile(file).then(
      (body) =>
        res
          .writeHead(200, {
            'content-type': extname(file) === '.html' ? 'text/html' : 'application/octet-stream',
          })
          .end(body),
      () => res.writeHead(404).end(),
    )
  })
  await new Promise<void>((resolve) => server.listen(port, '127.0.0.1', resolve))
  const { port: bound } = server.address() as AddressInfo
  return {
    url: `http://127.0.0.1:${bound}`,
    close: () => new Promise((resolve) => server.close(() => resolve())),
  }
}

// `pnpm demo:site`: serve the demo for manual runs.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await serveDemo(Number(process.argv[2]) || 0)
  console.log(`Demo site on ${url}`)
}
