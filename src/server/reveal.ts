import { spawn } from 'node:child_process'
import { posix, win32 } from 'node:path'

/** Explorer cannot select a file whose path reaches this length: it opens the Desktop instead. */
const WINDOWS_MAX_PATH = 260

/** The file manager command that shows `file`, selected where the system can; a `folder` is opened itself. */
export function revealCommand(
  file: string,
  platform: NodeJS.Platform,
  folder = false,
): [string, string[]] {
  if (folder)
    return platform === 'win32'
      ? ['explorer.exe', [`"${file}"`]]
      : [platform === 'darwin' ? 'open' : 'xdg-open', [file]]
  if (platform === 'win32')
    // passed as is (below): Explorer reads its own quoting; too long to select, its folder is opened instead
    return [
      'explorer.exe',
      [file.length < WINDOWS_MAX_PATH ? `/select,"${file}"` : `"${win32.dirname(file)}"`],
    ]
  return platform === 'darwin' ? ['open', ['-R', file]] : ['xdg-open', [posix.dirname(file)]]
}

/**
 * Opens the system's file manager on `file`'s folder, the file selected where the system can (Windows, macOS); on a
 * `folder`, inside it.
 */
export function revealInFolder(file: string, folder = false): void {
  const [command, args] = revealCommand(file, process.platform, folder)
  // Explorer exits 1 even when it opened: its outcome is not ours to judge
  const child = spawn(command, args, {
    stdio: 'ignore',
    detached: true,
    windowsVerbatimArguments: process.platform === 'win32',
  })
  child.on('error', () => {}) // no file manager is no reason to fail the server
  child.unref()
}
