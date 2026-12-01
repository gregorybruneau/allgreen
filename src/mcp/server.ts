import { existsSync } from 'node:fs'
import { readFile, realpath } from 'node:fs/promises'
import { join } from 'node:path'
import type { Readable, Writable } from 'node:stream'
import { serveStdio } from './protocol.js'
import { mcpProject, mcpTools } from './tools/index.js'

/**
 * Serves Allgreen's MCP tools on stdio over `projects` (default: the current folder), each of which must hold
 * `allgreen/project.json`, or a message goes to stderr and the exit code is 1. When the input ends (or on SIGINT /
 * SIGTERM / SIGHUP), the current runs are stopped, then the process exits.
 */
export async function startMcp(opts: {
  projects: string[]
  input?: Readable
  output?: Writable
}): Promise<void> {
  const wanted = opts.projects.length ? opts.projects : [process.cwd()]
  const dirs: string[] = []
  for (const dir of wanted) {
    const real = await realpath(dir).catch(() => undefined)
    if (!real || !existsSync(join(real, 'allgreen', 'project.json'))) {
      process.stderr.write(
        `Allgreen: ${dir} has no allgreen/project.json. Run \`allgreen init\` there, or pass --project <dir>.\n`,
      )
      process.exitCode = 1
      return
    }
    if (!dirs.includes(real)) dirs.push(real)
  }
  const projects = dirs.map(mcpProject)
  const { version } = JSON.parse(
    await readFile(new URL('../../package.json', import.meta.url), 'utf8'),
  ) as { version: string }
  let closing = false
  const close = async () => {
    if (closing) return
    closing = true
    for (const p of projects) void p.runs.abort()
    // the run ends once Playwright's tree is killed: exiting before would leave the browsers behind
    while (
      (await Promise.all(projects.map((p) => p.runs.list())))
        .flat()
        .some((r) => r.status === 'running')
    )
      await new Promise((r) => setTimeout(r, 50))
    process.exit(0)
  }
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const)
    process.once(signal, () => void close())
  serveStdio({
    input: opts.input ?? process.stdin,
    output: opts.output ?? process.stdout,
    tools: mcpTools(projects),
    name: 'allgreen',
    version,
    onClose: () => void close(),
  })
}
