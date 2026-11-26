import { serveDemoSite } from '../../src/server/demo-site.js'

/**
 * Test-only page whose "Continue" button appears from the 2nd visit on (makes a plan flaky). Visits are counted
 * per `?key=` value, so each test uses its own key. Not part of the demo site.
 */
export const FLAKY_PATH = '/__test/flaky.html'

/** Serves `demo/site/` (plus {@link FLAKY_PATH}) on `port` of 127.0.0.1 (default: a free one). */
export function serveDemo(port = 0): Promise<{ url: string; close: () => Promise<void> }> {
  const flakyVisits = new Map<string, number>()
  return serveDemoSite({
    port,
    extra: (req, res) => {
      const url = new URL(req.url ?? '/', 'http://x')
      if (url.pathname !== FLAKY_PATH) return false
      const key = url.searchParams.get('key') ?? ''
      const visits = (flakyVisits.get(key) ?? 0) + 1
      flakyVisits.set(key, visits)
      res.writeHead(200, { 'content-type': 'text/html' })
      res.end(`<!doctype html><title>Flaky</title>${visits > 1 ? '<button>Continue</button>' : ''}`)
      return true
    },
  })
}
