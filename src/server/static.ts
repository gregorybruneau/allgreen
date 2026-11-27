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

/** Sends `root/<rel>` (decoded, `/`-separated) if it resolves, symlinks included, to a file inside `root`; else false. */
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
  res.writeHead(200, {
    'content-type': type,
    ...(type.startsWith('text/html') ? { 'content-security-policy': CSP } : {}),
    ...headers,
  })
  res.end(body)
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
