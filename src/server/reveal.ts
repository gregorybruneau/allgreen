import { spawn } from 'node:child_process'
import { dirname } from 'node:path'

/** Opens the system's file manager on `file`'s folder, the file selected where the system can (Windows, macOS). */
export function revealInFolder(file: string): void {
  const [command, args]: [string, string[]] =
    process.platform === 'win32'
      ? ['explorer.exe', [`/select,"${file}"`]] // passed as is (below): Explorer reads its own quoting
      : process.platform === 'darwin'
        ? ['open', ['-R', file]]
        : ['xdg-open', [dirname(file)]]
  // Explorer exits 1 even when it opened: its outcome is not ours to judge
  const child = spawn(command, args, {
    stdio: 'ignore',
    detached: true,
    windowsVerbatimArguments: process.platform === 'win32',
  })
  child.on('error', () => {}) // no file manager is no reason to fail the server
  child.unref()
}
