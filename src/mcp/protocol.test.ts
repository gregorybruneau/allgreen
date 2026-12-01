import { PassThrough } from 'node:stream'
import { expect, test, vi } from 'vitest'
import { z } from 'zod'
import { serveStdio, type Tool } from './protocol.js'

const echo: Tool = {
  name: 'echo',
  description: 'Echoes a word',
  input: z.object({ word: z.string() }),
  annotations: { readOnlyHint: true },
  run: async (args: { word: string }) => ({ content: [{ type: 'text', text: args.word }] }),
}

/** A server on in-memory streams: `send` writes one line, `next` reads the next answer. */
function connect() {
  const input = new PassThrough()
  const output = new PassThrough()
  const onClose = vi.fn()
  serveStdio({ input, output, tools: [echo], name: 'test', version: '1.0.0', onClose })
  const lines: string[] = []
  let buffer = ''
  output.on('data', (d: Buffer) => {
    buffer += d.toString()
    const parts = buffer.split('\n')
    buffer = parts.pop() ?? ''
    lines.push(...parts)
  })
  const next = async () => {
    while (!lines.length) await new Promise((r) => setTimeout(r, 5))
    return JSON.parse(lines.shift() ?? '') as Record<string, unknown>
  }
  const send = (line: string) => input.write(`${line}\n`)
  const request = (id: number, method: string, params?: unknown) =>
    send(JSON.stringify({ jsonrpc: '2.0', id, method, params }))
  return { input, onClose, next, send, request, lines }
}

test('initialize answers the client version when supported, the latest otherwise', async () => {
  const s = connect()
  s.request(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {} })
  expect(await s.next()).toEqual({
    jsonrpc: '2.0',
    id: 1,
    result: {
      protocolVersion: '2025-06-18',
      capabilities: { tools: {} },
      serverInfo: { name: 'test', version: '1.0.0' },
    },
  })
  s.request(2, 'initialize', { protocolVersion: '1999-01-01', capabilities: {} })
  expect(await s.next()).toMatchObject({ id: 2, result: { protocolVersion: '2025-11-25' } })
})

test('notifications get no answer; ping does', async () => {
  const s = connect()
  s.send(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }))
  s.request(0, 'ping')
  expect(await s.next()).toEqual({ jsonrpc: '2.0', id: 0, result: {} })
  expect(s.lines).toEqual([])
})

test('tools/list gives names and input schemas', async () => {
  const s = connect()
  s.request(1, 'tools/list')
  expect(await s.next()).toMatchObject({
    result: {
      tools: [
        {
          name: 'echo',
          description: 'Echoes a word',
          annotations: { readOnlyHint: true },
          inputSchema: { type: 'object', properties: { word: { type: 'string' } } },
        },
      ],
    },
  })
})

test('tools/call runs the tool', async () => {
  const s = connect()
  s.request(1, 'tools/call', { name: 'echo', arguments: { word: 'hi' } })
  expect(await s.next()).toEqual({
    jsonrpc: '2.0',
    id: 1,
    result: { content: [{ type: 'text', text: 'hi' }] },
  })
})

test('an unknown method is -32601', async () => {
  const s = connect()
  s.request(1, 'resources/list')
  expect(await s.next()).toMatchObject({ id: 1, error: { code: -32601 } })
})

test('a line that is not JSON is -32700', async () => {
  const s = connect()
  s.send('{nope')
  expect(await s.next()).toMatchObject({ jsonrpc: '2.0', id: null, error: { code: -32700 } })
})

test('invalid arguments are a tool error naming the field', async () => {
  const s = connect()
  s.request(1, 'tools/call', { name: 'echo', arguments: { word: 3 } })
  const { result } = (await s.next()) as {
    result: { isError: boolean; content: { text: string }[] }
  }
  expect(result.isError).toBe(true)
  expect(JSON.parse(result.content[0]?.text ?? '')).toMatchObject({
    error: 'invalid',
    issues: [{ path: 'word', message: expect.any(String) }],
  })
})

test('the end of the input calls onClose', async () => {
  const s = connect()
  s.input.end()
  await vi.waitFor(() => expect(s.onClose).toHaveBeenCalledOnce())
})

test('a call sent just before the input ends is answered before onClose', async () => {
  const input = new PassThrough()
  const output = new PassThrough()
  const written: string[] = []
  output.on('data', (d: Buffer) => written.push(d.toString()))
  const slow: Tool = {
    ...echo,
    run: async (args: { word: string }) => {
      await new Promise((r) => setTimeout(r, 50))
      return { content: [{ type: 'text', text: args.word }] }
    },
  }
  const closed = new Promise<string>((resolve) =>
    serveStdio({
      input,
      output,
      tools: [slow],
      name: 'test',
      version: '1.0.0',
      onClose: () => resolve(written.join('')),
    }),
  )
  input.end(
    `${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'echo', arguments: { word: 'hi' } } })}\n`,
  )
  expect(await closed).toContain('"text":"hi"')
})
