import { spawn } from 'node:child_process'

/** Opens `url` in the default browser; fails silently (the caller prints the address anyway). The URL is never parsed by a shell. */
export function openBrowser(url: string): void {
  const [cmd, args] =
    process.platform === 'darwin'
      ? ['open', [url]]
      : process.platform === 'win32'
        ? ['cmd', ['/c', 'start', '""', url]]
        : ['xdg-open', [url]]
  try {
    // Verbatim on Windows so `""` reaches `start` as its empty title; the URL (hex token, no `&`) needs no escaping.
    const child = spawn(cmd, args, {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
      windowsVerbatimArguments: true,
    })
    child.on('error', () => {})
    child.unref()
  } catch {
    // no opener on this system
  }
}
