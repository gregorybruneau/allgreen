import { PassThrough } from 'node:stream'
import { expect, test } from 'vitest'
import { serveStdio } from '../protocol.js'
import { appMcpTools } from './app-tools.js'
import { mcpProject, mcpTools } from './index.js'
import type { Tool } from '../protocol.js'

type Listed = {
  name: string
  description: string
  inputSchema: { type?: string }
  annotations?: { readOnlyHint?: boolean; destructiveHint?: boolean }
}

/** What a client receives for `tools/list`, through the real stdio server. */
async function listedTools(tools: Tool[] = mcpTools([mcpProject('/unused')])): Promise<Listed[]> {
  const input = new PassThrough()
  const output = new PassThrough()
  // the project is never touched by listing: its path does not appear in the output
  serveStdio({
    input,
    output,
    tools,
    name: 'allgreen',
    version: '0.0.0',
    onClose() {},
  })
  const line = new Promise<string>((resolve) =>
    output.once('data', (d: Buffer) => resolve(d.toString())),
  )
  input.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' })}\n`)
  const reply = JSON.parse(await line) as { result: { tools: Listed[] } }
  input.end()
  return reply.result.tools
}

// Any diff here changes what the AI sees: review it as a product change, then update with `vitest -u`.
test('tools/list is what the assistant is meant to see', async () => {
  await expect(`${JSON.stringify(await listedTools(), null, 2)}\n`).toMatchFileSnapshot(
    './__snapshots__/tools-list.json',
  )
})

/** The app's tools as the relay lists them: built with deps that are never called. */
const unused = () => {
  throw new Error('not called by listing')
}
const appTools = () =>
  listedTools(
    appMcpTools({
      list: unused,
      resolve: unused,
      add: unused,
      show: unused,
      changed: unused,
      locale: unused,
    }),
  )

test("the app's tools/list is what the assistant is meant to see", async () => {
  await expect(`${JSON.stringify(await appTools(), null, 2)}\n`).toMatchFileSnapshot(
    './__snapshots__/app-tools-list.json',
  )
})

test.each([
  ['folder', () => listedTools()],
  ['app', appTools],
])('every %s tool follows the conventions', async (_, list) => {
  const tools = await list()
  expect(new Set(tools.map((t) => t.name)).size).toBe(tools.length)
  for (const t of tools) {
    expect(t.name, t.name).toMatch(/^[a-z]+(_[a-z]+)*$/)
    expect(t.description.trim(), t.name).not.toBe('')
    expect(typeof t.annotations?.readOnlyHint, `${t.name} readOnlyHint`).toBe('boolean')
    if (t.annotations?.readOnlyHint === false)
      expect(typeof t.annotations.destructiveHint, `${t.name} destructiveHint`).toBe('boolean')
    expect(t.inputSchema.type, t.name).toBe('object')
  }
})
