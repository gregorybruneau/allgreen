// Packs the project, inspects the tarball, installs it in an empty folder and
// smoke-tests the installed CLI. Exit 0 = the package is good, 1 = reason on stderr.
import { spawn, spawnSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(import.meta.url), '../..')
const win = process.platform === 'win32'
const tmp = mkdtempSync(join(tmpdir(), 'allgreen-pkg-'))
const problems = []

/** Runs a command to completion; `shell` on Windows so npm/npx .cmd shims resolve. */
function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', shell: win, ...opts })
  if (r.status !== 0) {
    throw new Error(`${cmd} ${args.join(' ')} failed (${r.status})\n${r.stdout}\n${r.stderr}`)
  }
  return r.stdout
}

/** Runs pnpm the way the invoking pnpm did (works without pnpm on PATH). */
function pnpm(args) {
  const exec = process.env.npm_execpath
  return exec && /\.[cm]?js$/.test(exec)
    ? run(process.execPath, [exec, ...args], { shell: false, cwd: root })
    : run('pnpm', args, { cwd: root })
}

/** Every .js / .d.ts under dist (except the UI bundle) needs a src/*.ts twin. */
function distFilesWithoutSource(files) {
  return files
    .filter((f) => /^package\/dist\/.+\.(js|d\.ts)$/.test(f) && !f.startsWith('package/dist/ui/'))
    .filter(
      (f) =>
        !existsSync(
          join(root, 'src', f.slice('package/dist/'.length).replace(/(\.d)?\.ts$|\.js$/, '.ts')),
        ),
    )
}

const forbidden = [
  [/^package\/(src|test|e2e|docs|\.superpowers|test-results)\//, 'development folder'],
  [/(^|\/)secrets\.local\.json$/, 'secrets file'],
  [/\.test\.[^/]*$/, 'test file'],
]
const required = [
  'package/dist/cli/main.js',
  'package/dist/ui/index.html',
  'package/demo/site/index.html',
  'package/demo/allgreen/project.json',
  'package/LICENSE',
  'package/README.md',
]

/**
 * The release workflow may only trigger on `push: tags: ['v*']`. Text check, no YAML parser:
 * assumes a top-level `on:` line followed by an `on:` block that is 2-space indented, in the form
 * `on:\n  push:\n    tags: ['v*']`; any other shape fails and must be adapted here.
 */
function releaseTriggerProblem() {
  const lines = readFileSync(join(root, '.github/workflows/release.yml'), 'utf8').split(/\r?\n/)
  const start = lines.findIndex((l) => /^on:\s*$/.test(l))
  if (start < 0) return 'release.yml has no `on:` block'
  const block = []
  for (const l of lines.slice(start + 1)) {
    if (l.trim() === '' || l.trim().startsWith('#') || /^\s/.test(l)) block.push(l)
    else break
  }
  const body = block.filter((l) => l.trim() !== '' && !l.trim().startsWith('#'))
  const expected = ['  push:', "    tags: ['v*']"]
  return body.length === 2 && body.every((l, i) => l.trimEnd() === expected[i])
    ? undefined
    : `release.yml \`on:\` must be exactly push with tags ['v*'], found:\n${body.join('\n')}`
}

try {
  const releaseProblem = releaseTriggerProblem()
  if (releaseProblem) problems.push(releaseProblem)
  const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version
  const packDir = join(tmp, 'pack')
  mkdirSync(packDir)
  pnpm(['pack', '--pack-destination', packDir])
  const tgz = join(
    packDir,
    readdirSync(packDir).find((f) => f.endsWith('.tgz')),
  )
  // cwd + bare name: a `C:\\` path makes GNU tar read "C" as a remote host.
  const files = run('tar', ['-tzf', basename(tgz)], { cwd: packDir })
    .split(/\r?\n/)
    .filter((f) => f && !f.endsWith('/'))

  for (const f of files)
    for (const [re, why] of forbidden) if (re.test(f)) problems.push(`forbidden ${why}: ${f}`)
  for (const f of distFilesWithoutSource(files))
    problems.push(`dist file without a source in src/: ${f}`)
  for (const f of required) if (!files.includes(f)) problems.push(`missing from package: ${f}`)

  if (problems.length === 0) {
    // Install the tarball in an empty folder, as a user would.
    const app = join(tmp, 'app')
    mkdirSync(app)
    const env = { ...process.env, PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: '1' }
    run('npm', ['init', '-y'], { cwd: app, env })
    run('npm', ['install', tgz], { cwd: app, env })

    const out = run('npx', ['--no-install', 'allgreen', '--version'], { cwd: app, env }).trim()
    if (out !== version) problems.push(`allgreen --version printed "${out}", expected "${version}"`)
    run('npx', ['--no-install', 'allgreen', '--help'], { cwd: app, env })

    const project = join(tmp, 'project')
    cpSync(join(app, 'node_modules/allgreen/demo/allgreen'), join(project, 'allgreen'), {
      recursive: true,
    })
    const reply = await mcpInitialize(app, env, project)
    if (reply?.result?.serverInfo?.name !== 'allgreen') {
      problems.push(
        `MCP initialize reply has no serverInfo.name "allgreen": ${JSON.stringify(reply)}`,
      )
    }
  }

  if (problems.length === 0) {
    console.log(
      `package ok: ${files.length} files, ${(statSync(tgz).size / 1024).toFixed(1)} kB (${tgz.split(/[\\/]/).pop()})`,
    )
  }
} catch (e) {
  problems.push(e instanceof Error ? e.message : String(e))
} finally {
  rmSync(tmp, { recursive: true, force: true })
}

if (problems.length > 0) {
  console.error(problems.map((p) => `check-package: ${p}`).join('\n'))
  process.exit(1)
}

/** Sends one JSON-RPC initialize line, reads the reply, closes stdin and expects a clean exit. */
function mcpInitialize(cwd, env, project) {
  return new Promise((resolveReply, reject) => {
    const child = spawn('npx', ['--no-install', 'allgreen', 'mcp', '--project', project], {
      cwd,
      env,
      shell: win,
    })
    let buf = ''
    let reply
    const timer = setTimeout(() => {
      child.kill()
      reject(new Error('MCP server did not answer initialize and exit within 30 s'))
    }, 30_000)
    child.stdout.on('data', (d) => {
      buf += d
      if (reply) return
      // Only complete lines: a chunk may end mid-JSON.
      const line = buf
        .slice(0, buf.lastIndexOf('\n') + 1)
        .split('\n')
        .find((l) => l.trim().startsWith('{'))
      if (!line) return
      try {
        reply = JSON.parse(line)
        child.stdin.end()
      } catch (e) {
        clearTimeout(timer)
        child.kill()
        reject(
          new Error(`MCP server sent an unparsable line: ${line.slice(0, 200)} (${e.message})`),
        )
      }
    })
    child.on('close', (code) => {
      clearTimeout(timer)
      if (!reply) reject(new Error(`MCP server exited (${code}) without replying to initialize`))
      else if (code !== 0) reject(new Error(`MCP server exited with ${code} after stdin closed`))
      else resolveReply(reply)
    })
    child.stdin.write(
      JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-03-26',
          capabilities: {},
          clientInfo: { name: 'check-package', version: '0' },
        },
      }) + '\n',
    )
  })
}
