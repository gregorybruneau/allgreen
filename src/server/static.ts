import { readFile, realpath } from 'node:fs/promises'
import type { ServerResponse } from 'node:http'
import { extname, resolve, sep } from 'node:path'

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.zip': 'application/zip',
  '.webm': 'video/webm',
}

/** The CSP of the UI page. */
const CSP =
  "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'"

/** `decodeURIComponent`, but a bad encoding or a NUL byte gives `undefined` (answered as not found). */
export function decodePath(p: string): string | undefined {
  try {
    const decoded = decodeURIComponent(p)
    return decoded.includes('\0') ? undefined : decoded
  } catch {
    return undefined
  }
}

/**
 * The one byte range a `Range` header asks of `size` bytes (inclusive), `unsatisfiable`, or `undefined` for the whole
 * file (no header, several ranges or an invalid one: ignored as RFC 9110 allows).
 */
function byteRange(
  header: string | undefined,
  size: number,
): [number, number] | 'unsatisfiable' | undefined {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header ?? '')
  if (!m || (!m[1] && !m[2])) return undefined
  if (!m[1]) {
    const suffix = Number(m[2])
    return suffix > 0 && size > 0 ? [Math.max(0, size - suffix), size - 1] : 'unsatisfiable'
  }
  const start = Number(m[1])
  if (m[2] && Number(m[2]) < start) return undefined
  return start < size ? [start, Math.min(m[2] ? Number(m[2]) : size, size - 1)] : 'unsatisfiable'
}

/**
 * Sends `root/<rel>` (decoded, `/`-separated) if it resolves, symlinks included, to a file inside `root`; else false.
 * A single byte range of the request gets 206 (video players seek with them).
 */
export async function sendFile(
  res: ServerResponse,
  root: string,
  rel: string | undefined,
  headers: Record<string, string> = {},
): Promise<boolean> {
  if (rel === undefined) return false
  let file: string
  try {
    const base = await realpath(root)
    file = await realpath(resolve(base, `.${sep}${rel}`))
    if (!file.startsWith(base + sep)) return false
  } catch {
    return false // missing
  }
  const body = await readFile(file).catch(() => undefined) // a directory or an unreadable file
  if (!body) return false
  const type = TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream'
  const common = {
    'content-type': type,
    'accept-ranges': 'bytes',
    ...(type.startsWith('text/html') ? { 'content-security-policy': CSP } : {}),
    ...headers,
  }
  const range = byteRange(res.req.headers.range, body.length)
  if (range === 'unsatisfiable')
    res.writeHead(416, { ...common, 'content-range': `bytes */${body.length}` }).end()
  else if (range)
    res
      .writeHead(206, {
        ...common,
        'content-range': `bytes ${range[0]}-${range[1]}/${body.length}`,
        'content-length': range[1] - range[0] + 1,
      })
      .end(body.subarray(range[0], range[1] + 1))
  else res.writeHead(200, { ...common, 'content-length': body.length }).end(body)
  return true
}

/** Serves the built UI from `uiDir`; other extensionless paths get `index.html` (UI routes), or a note if not built. */
export async function serveUi(res: ServerResponse, uiDir: string, pathname: string): Promise<void> {
  if (await sendFile(res, uiDir, decodePath(pathname.slice(1)))) return
  if (extname(pathname))
    return void res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found\n')
  if (await sendFile(res, uiDir, 'index.html', { 'cache-control': 'no-store' })) return
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' })
  res.end('The Allgreen interface is not built. Run `pnpm build` in the Allgreen repository.\n')
}
