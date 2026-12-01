/**
 * Fills desktop/src-tauri/resources/ for one target: the official Node binary in `node/`, and a flat npm install of
 * the packed Allgreen package (plus @napi-rs/keyring) in `app/`.
 *
 *   node desktop/scripts/prepare-sidecar.mjs --target <darwin-arm64|win-x64>
 */
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const NODE_VERSION = 'v24.22.2'
const KEYRING = '@napi-rs/keyring@2.1.2'

/** Archive, SHA-256 (from https://nodejs.org/dist/v24.22.2/SHASUMS256.txt), binary inside it, npm os/cpu, keyring addon. */
export const TARGETS = {
  'darwin-arm64': {
    archive: `node-${NODE_VERSION}-darwin-arm64.tar.gz`,
    sha256: 'aa9549349e47dffaa42dcf95d6e06ade8c4bdafc980979883b88767670df385a',
    binary: `node-${NODE_VERSION}-darwin-arm64/bin/node`,
    os: 'darwin',
    cpu: 'arm64',
    keyring: '@napi-rs/keyring-darwin-arm64/keyring.darwin-arm64.node',
  },
  'win-x64': {
    archive: `node-${NODE_VERSION}-win-x64.zip`,
    sha256: 'ca1bff5d8ead13c9f2ea404a176db46bd430704d5b5113734049fa365e7799e2',
    binary: `node-${NODE_VERSION}-win-x64/node.exe`,
    os: 'win32',
    cpu: 'x64',
    keyring: '@napi-rs/keyring-win32-x64-msvc/keyring.win32-x64-msvc.node',
  },
}

/** Throws unless the bytes of `file` hash to `expected`. */
export function verifySha256(file, expected) {
  const actual = createHash('sha256').update(readFileSync(file)).digest('hex')
  if (actual !== expected)
    throw new Error(`SHA-256 mismatch for ${file}: expected ${expected}, got ${actual}`)
}

const q = (s) => `"${s}"`
const run = (command, cwd) => execSync(command, { cwd, stdio: 'inherit' })

async function main() {
  const name = process.argv[process.argv.indexOf('--target') + 1]
  const target = TARGETS[name]
  if (!process.argv.includes('--target') || !target) {
    throw new Error(`usage: prepare-sidecar.mjs --target <${Object.keys(TARGETS).join('|')}>`)
  }
  const root = join(dirname(fileURLToPath(import.meta.url)), '../..')
  const resources = join(root, 'desktop/src-tauri/resources')
  const nodeDir = join(resources, 'node')
  const appDir = join(resources, 'app')
  const work = mkdtempSync(join(tmpdir(), 'allgreen-sidecar-'))
  try {
    const archive = join(work, target.archive)
    const response = await fetch(`https://nodejs.org/dist/${NODE_VERSION}/${target.archive}`)
    if (!response.ok) throw new Error(`download failed: ${response.status} ${response.url}`)
    writeFileSync(archive, Buffer.from(await response.arrayBuffer()))
    verifySha256(archive, target.sha256)

    // bsdtar reads both .tar.gz and .zip; on Windows, Git's GNU tar may come first on PATH
    const tar =
      process.platform === 'win32' ? q(join(process.env.SystemRoot, 'System32/tar.exe')) : 'tar'
    run(`${tar} -xf ${q(archive)} -C ${q(work)} ${q(target.binary)}`)
    for (const dir of [nodeDir, appDir]) {
      rmSync(dir, { recursive: true, force: true })
      mkdirSync(dir, { recursive: true })
    }
    const node = join(nodeDir, target.binary.split('/').pop())
    copyFileSync(join(work, target.binary), node)
    chmodSync(node, 0o755)

    run(`corepack pnpm pack --pack-destination ${q(work)}`, root)
    const tarball = readdirSync(work).find((f) => f.startsWith('allgreen-') && f.endsWith('.tgz'))
    if (!tarball) throw new Error(`pnpm pack left no allgreen-*.tgz in ${work}`)
    copyFileSync(join(root, 'desktop/payload/package.json'), join(appDir, 'package.json'))
    // the tarball, not the folder: npm links folders. No .bin symlinks in the bundle. --os/--cpu pick the keyring addon.
    run(
      `npm install --omit=dev --no-audit --no-fund --no-bin-links --os=${target.os} --cpu=${target.cpu} ${q(join(work, tarball))} ${KEYRING}`,
      appDir,
    )

    for (const file of [
      'node_modules/allgreen/dist/cli/main.js',
      `node_modules/${target.keyring}`,
    ]) {
      if (!existsSync(join(appDir, file))) throw new Error(`missing after install: ${file}`)
    }
    console.log(`prepare-sidecar: ${name} ready in ${resources}`)
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`prepare-sidecar: ${error.message}`)
    process.exit(1)
  })
}
