import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { killTree, playwrightPaths } from './run.js'

/**
 * One browser package Playwright needs (a browser, FFmpeg for videos…) and whether it is in the browsers folder;
 * `browser` marks the three the plans run in, not the tools installed with them.
 */
export type BrowserPackage = { name: string; dir: string; installed: boolean; browser?: boolean }

/** Why an install failed, as far as its output tells. */
export type BrowserInstallCause = 'network' | 'disk' | 'permission' | 'lock' | 'unknown'

/** A failed browsers install: the cause, and the last lines of its output (home folder masked as `~`). */
export class BrowserInstallError extends Error {
  constructor(
    readonly cause: BrowserInstallCause,
    readonly tail: string[],
  ) {
    super(`Browser install failed (${cause})`)
    this.name = 'BrowserInstallError'
  }
}

type Opts = { env?: NodeJS.ProcessEnv; cli?: string; signal?: AbortSignal }
const PACKAGES = ['chromium', 'firefox', 'webkit']
const HEADER = /^(?:Downloading )?(.+?) \(playwright (\S+)[^)]*\)/

/**
 * Runs the Playwright CLI and gives its output lines; `onLine` sees each as it comes. Aborting `signal` kills it
 * with the processes it started (its download workers).
 */
function runCli(
  args: string[],
  { env = process.env, cli, signal }: Opts,
  onLine?: (l: string) => void,
) {
  return new Promise<{ code: number | null; lines: string[] }>((resolve, reject) => {
    const child = spawn(process.execPath, [cli ?? playwrightPaths().cli, ...args], {
      env,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: signal !== undefined && process.platform !== 'win32', // its own group, for killTree
    })
    const kill = () => killTree(child)
    if (signal?.aborted) kill()
    signal?.addEventListener('abort', kill, { once: true })
    const lines: string[] = []
    let rest = ''
    const feed = (chunk: string) => {
      const parts = (rest + chunk).split(/\r\n|\r|\n/)
      rest = parts.pop() ?? ''
      for (const l of parts) {
        lines.push(l)
        onLine?.(l)
      }
    }
    for (const s of [child.stdout, child.stderr]) s.setEncoding('utf8').on('data', feed)
    child.on('error', reject)
    child.on('close', (code) => {
      signal?.removeEventListener('abort', kill)
      if (rest) feed('\n')
      resolve({ code, lines })
    })
  })
}

/** The browser packages Playwright needs, with whether each is installed (`<dir>/INSTALLATION_COMPLETE` exists). */
export async function browserStatus(opts: Opts = {}): Promise<BrowserPackage[]> {
  const { code, lines } = await runCli(['install', '--dry-run', ...PACKAGES], opts)
  const packages: BrowserPackage[] = []
  let name: string | undefined
  let id: string | undefined
  for (const line of lines) {
    const header = HEADER.exec(line)
    if (header) [, name, id] = header
    const dir = /^\s*Install location:\s*(.+?)\s*$/.exec(line)?.[1]
    if (dir && name) {
      const installed = existsSync(join(dir, 'INSTALLATION_COMPLETE'))
      packages.push({ name, dir, installed, ...(PACKAGES.includes(id ?? '') && { browser: true }) })
      name = undefined
    }
  }
  if (code !== 0 || !packages.length) throw new Error('Could not list the browsers to install')
  return packages
}

const mask = (line: string) => {
  const home = homedir()
  return home.length > 1 ? line.split(home).join('~') : line
}

function causeOf(text: string): BrowserInstallCause {
  if (/ENOTFOUND|ECONNRESET|ETIMEDOUT|EAI_AGAIN|getaddrinfo/.test(text)) return 'network'
  if (/ENOSPC/.test(text)) return 'disk'
  if (/EACCES|EPERM/.test(text)) return 'permission'
  if (/Unable to update lock|__dirlock/.test(text)) return 'lock'
  return 'unknown'
}

/**
 * Installs the browsers into `PLAYWRIGHT_BROWSERS_PATH` (from `env`; the desktop shell sets it). The app is that folder's
 * only user, so a lock left there is orphaned and removed first. Aborting `signal` stops it. Throws
 * {@link BrowserInstallError} on failure.
 */
export async function installBrowsers(
  opts: Opts & { onProgress(p: { name: string; percent: number }): void },
): Promise<void> {
  const { env = process.env, onProgress } = opts
  const root = env.PLAYWRIGHT_BROWSERS_PATH
  if (root) await rm(join(root, '__dirlock'), { recursive: true, force: true })
  let name = ''
  const { code, lines } = await runCli(['install', ...PACKAGES], opts, (l) => {
    const header = HEADER.exec(l)
    if (header) name = header[1]!
    const percent = /(\d{1,3})%/.exec(l)?.[1]
    if (percent && name) onProgress({ name, percent: Number(percent) })
  })
  if (code === 0) return
  const tail = lines.slice(-40).map(mask)
  throw new BrowserInstallError(causeOf(lines.join('\n')), tail)
}

/** What the server needs of the browsers: tests stand in a fake. */
export type BrowserTools = { status: typeof browserStatus; install: typeof installBrowsers }
