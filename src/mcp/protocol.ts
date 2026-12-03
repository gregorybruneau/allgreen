import { createInterface } from 'node:readline'
import type { Readable, Writable } from 'node:stream'
import { z, type ZodType } from 'zod'
import { zodIssues } from '../core/schema.js'

/** What a tool call returns: text (JSON for Allgreen's tools) or an image (PNG or WebP), `isError` for a refusal. */
export type ToolResult = {
  content: (
    | { type: 'text'; text: string }
    | { type: 'image'; data: string; mimeType: 'image/png' | 'image/webp' }
  )[]
  isError?: boolean
}

/** An MCP tool: its arguments are checked against `input` (whose JSON schema the client sees) before `run`. */
export type Tool = {
  name: string
  description: string
  input: ZodType
  annotations?: { readOnlyHint?: boolean; destructiveHint?: boolean; idempotentHint?: boolean }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- each tool declares its own parsed arguments
  run(args: any): Promise<ToolResult>
}

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']

class RpcError extends Error {
  constructor(
    readonly code: number,
    message: string,
  ) {
    super(message)
  }
}

/** A tool result holding `body` as indented JSON. */
export const jsonResult = (body: unknown, isError?: boolean): ToolResult => ({
  content: [{ type: 'text', text: JSON.stringify(body, null, 2) }],
  ...(isError && { isError }),
})

/**
 * Checks `args` against the named tool's input, then runs it; invalid arguments are a tool error with the fields, an
 * unknown tool a JSON-RPC error (-32602).
 */
export async function callTool(tools: Tool[], name: string, args: unknown): Promise<ToolResult> {
  const tool = tools.find((t) => t.name === name)
  if (!tool) throw new RpcError(-32602, `Unknown tool: ${name}`)
  const parsed = tool.input.safeParse(args ?? {})
  if (!parsed.success)
    return jsonResult(
      {
        error: 'invalid',
        message: 'Invalid arguments: fix the fields listed in issues',
        issues: zodIssues(parsed.error),
      },
      true,
    )
  try {
    return await tool.run(parsed.data)
  } catch {
    // tools describe their own errors; anything left is a bug whose message could name a path
    return jsonResult({ error: 'internal', message: 'Internal error' }, true)
  }
}

/**
 * Serves MCP (tools only) over JSON-RPC 2.0, one message per line: `initialize`, `ping`, `tools/list`, `tools/call`;
 * notifications are ignored. Requests are answered as they finish, so a long call never blocks a ping. The end of
 * `input` calls `onClose` once the calls already received are answered.
 */
export function serveStdio(opts: {
  input: Readable
  output: Writable
  tools: Tool[]
  name: string
  version: string
  onClose(): void
}): void {
  const { output, tools } = opts
  output.on('error', () => {}) // the client went away: the end of the input follows
  const send = (message: object) =>
    output.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`)
  const list = tools.map((t) => ({
    name: t.name,
    description: t.description,
    inputSchema: z.toJSONSchema(t.input),
    ...(t.annotations && { annotations: t.annotations }),
  }))
  const methods: Record<string, (params: Record<string, unknown>) => Promise<unknown>> = {
    initialize: async (p) => ({
      protocolVersion: VERSIONS.includes(p.protocolVersion as string)
        ? p.protocolVersion
        : VERSIONS[0],
      capabilities: { tools: {} },
      serverInfo: { name: opts.name, version: opts.version },
    }),
    ping: async () => ({}),
    'tools/list': async () => ({ tools: list }),
    'tools/call': async (p) => {
      if (typeof p.name !== 'string') throw new RpcError(-32602, 'Missing tool name')
      return callTool(tools, p.name, p.arguments)
    },
  }
  const handle = async (line: string) => {
    let m: Record<string, unknown>
    try {
      m = JSON.parse(line) as Record<string, unknown>
    } catch {
      return send({ id: null, error: { code: -32700, message: 'Parse error' } })
    }
    const isObject = typeof m === 'object' && m !== null && !Array.isArray(m)
    if (isObject && !('id' in m)) return // a notification: never answered
    const id = isObject ? (m.id as unknown) : null
    if (!isObject || m.jsonrpc !== '2.0' || typeof m.method !== 'string')
      return send({ id, error: { code: -32600, message: 'Invalid request' } })
    const method = Object.hasOwn(methods, m.method) ? methods[m.method] : undefined
    if (!method)
      return send({ id, error: { code: -32601, message: `Method not found: ${m.method}` } })
    try {
      const params = typeof m.params === 'object' && m.params !== null ? m.params : {}
      send({ id, result: await method(params as Record<string, unknown>) })
    } catch (e) {
      send(
        e instanceof RpcError
          ? { id, error: { code: e.code, message: e.message } }
          : { id, error: { code: -32603, message: 'Internal error' } },
      )
    }
  }
  const inFlight = new Set<Promise<void>>()
  const lines = createInterface({ input: opts.input, crlfDelay: Infinity })
  lines.on('line', (line) => {
    if (!line.trim()) return
    const done = handle(line).then(() => void inFlight.delete(done))
    inFlight.add(done)
  })
  // the calls sent before the end are answered first
  lines.on('close', () => void Promise.allSettled(inFlight).then(() => opts.onClose()))
}
