import { readFile } from 'node:fs/promises'
import type { Readable, Writable } from 'node:stream'
import { readConnection } from './connection.js'
import { jsonResult, serveStdio, type ToolResult } from './protocol.js'
import { appMcpTools } from './tools/app-tools.js'

const NOT_OPEN = jsonResult(
  {
    error: 'appNotRunning',
    message: 'The Allgreen app is not open',
    hint: 'Ask the user to open the Allgreen app, then try again.',
  },
  true,
)

/** Sends one tool call to the open app (found anew each time: it may have restarted with another token). */
async function forward(dataDir: string, name: string, args: unknown): Promise<ToolResult> {
  const c = await readConnection(dataDir)
  if (!c) return NOT_OPEN
  // no Origin header: the app refuses one that is not its own
  const res = await fetch(`${c.url}/api/app/mcp`, {
    method: 'POST',
    headers: { 'x-allgreen-token': c.token, 'content-type': 'application/json' },
    body: JSON.stringify({ name, arguments: args }),
  }).catch(() => undefined)
  // refused (403): a stale token, another instance on that port
  if (!res?.ok) return NOT_OPEN
  return (await res.json()) as ToolResult
}

const never = () => {
  throw new Error('the app runs the tools')
}

/**
 * Serves the desktop app's tools on stdio (`allgreen mcp --app`): it lists them itself, so the assistant sees them
 * even before the app opens, and passes each call to the app whose data folder is `dataDir`.
 */
export async function startAppMcp(opts: {
  dataDir: string
  input?: Readable
  output?: Writable
}): Promise<void> {
  const tools = appMcpTools({
    list: never,
    resolve: never,
    add: never,
    show: never,
    changed: never,
    locale: never,
  }).map((t) => ({ ...t, run: (args: unknown) => forward(opts.dataDir, t.name, args) }))
  const { version } = JSON.parse(
    await readFile(new URL('../../package.json', import.meta.url), 'utf8'),
  ) as { version: string }
  serveStdio({
    input: opts.input ?? process.stdin,
    output: opts.output ?? process.stdout,
    tools,
    name: 'allgreen',
    version,
    // the client went away: nothing of ours is left running (the app keeps its runs)
    // the client went away (its calls answered): nothing of ours is left running, the app keeps its runs
    onClose: () => {
      if (!opts.input) process.exit(0)
    },
  })
}
