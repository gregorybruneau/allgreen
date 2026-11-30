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

const refusal = (error: string, message: string, hint?: string) =>
  jsonResult({ error, message, ...(hint && { hint }) }, true)

/** The longest a call may take: show_in_app waits up to 10 s for the window; the other tools answer at once. */
const TIMEOUT_MS = 60_000

/** Sends one tool call to the open app (found anew each time: it may have restarted with another token). */
async function forward(
  dataDir: string,
  name: string,
  args: unknown,
  timeoutMs: number,
): Promise<ToolResult> {
  const c = await readConnection(dataDir)
  if (!c) return NOT_OPEN
  let res: Response
  try {
    // no Origin header: the app refuses one that is not its own
    res = await fetch(`${c.url}/api/app/mcp`, {
      method: 'POST',
      headers: { 'x-allgreen-token': c.token, 'content-type': 'application/json' },
      body: JSON.stringify({ name, arguments: args }),
      signal: AbortSignal.timeout(timeoutMs),
    })
  } catch (e) {
    return (e as Error).name === 'TimeoutError'
      ? refusal(
          'appNotResponding',
          'The Allgreen app did not answer',
          'Ask the user whether the Allgreen app is still working, then try again.',
        )
      : NOT_OPEN
  }
  if (res.ok) return (await res.json()) as ToolResult
  // refused (403): a stale token, another instance on that port
  if (res.status === 403) return NOT_OPEN
  // an app older than this relay
  if (res.status === 404)
    return refusal(
      'appOutdated',
      'The Allgreen app does not know this tool',
      'Ask the user to update the Allgreen app.',
    )
  const body = (await res.json().catch(() => ({}))) as { error?: unknown; message?: unknown }
  return refusal(
    typeof body.error === 'string' ? body.error : 'appError',
    typeof body.message === 'string' ? body.message : `The Allgreen app answered ${res.status}`,
  )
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
  timeoutMs?: number
}): Promise<void> {
  const tools = appMcpTools({
    list: never,
    resolve: never,
    add: never,
    show: never,
    changed: never,
    locale: never,
  }).map((t) => ({
    ...t,
    run: (args: unknown) => forward(opts.dataDir, t.name, args, opts.timeoutMs ?? TIMEOUT_MS),
  }))
  const { version } = JSON.parse(
    await readFile(new URL('../../package.json', import.meta.url), 'utf8'),
  ) as { version: string }
  serveStdio({
    input: opts.input ?? process.stdin,
    output: opts.output ?? process.stdout,
    tools,
    name: 'allgreen',
    version,
    // the client went away (its calls answered): nothing of ours is left running, the app keeps its runs. Exit once
    // stdout is flushed: on Windows a pipe is written asynchronously, so the last answer could be lost
    onClose: () => {
      if (!opts.input) process.stdout.write('', () => process.exit(0))
    },
  })
}
