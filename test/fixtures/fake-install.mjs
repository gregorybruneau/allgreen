// Stands in for the Playwright CLI in install tests. FAKE_INSTALL_FAIL: an error word to print, then exit 1.
// FAKE_INSTALL_HANG: a file to write its pid and its worker's in, then never end (a download in progress).
import { spawn } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const lock = join(process.env.PLAYWRIGHT_BROWSERS_PATH ?? '', '__dirlock')
console.log('Downloading Chromium 1.0 (playwright chromium v1) from https://example.test/')
console.log('|■■■■    | 40% of 100 MiB')
console.log('|■■■■■■■■| 100% of 100 MiB')
console.log('Downloading Firefox 1.0 (playwright firefox v2) from https://example.test/')
console.log('|■■      | 20% of 80 MiB')
if (existsSync(lock)) {
  console.error('Unable to update lock')
  process.exit(1)
}
const fail = process.env.FAKE_INSTALL_FAIL
if (fail) {
  console.error(`Error: ${fail} at ${process.env.HOME}/x`)
  process.exit(1)
}
const hang = process.env.FAKE_INSTALL_HANG
if (hang) {
  const worker = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], {
    stdio: 'ignore',
    windowsHide: true,
  })
  writeFileSync(hang, `${process.pid} ${worker.pid}`)
  setInterval(() => {}, 1000)
}
