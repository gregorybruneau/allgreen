import { EventEmitter } from 'node:events'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, it, vi } from 'vitest'

const calls = vi.hoisted(() => [] as { cmd: string; options: Record<string, unknown> }[])
const children = vi.hoisted(() => [] as { emit(e: string, ...a: unknown[]): void }[])
vi.mock('node:child_process', async (orig) => ({
  ...(await orig<typeof import('node:child_process')>()),
  spawn: (cmd: string, _args: string[], options: Record<string, unknown>) => {
    calls.push({ cmd, options })
    const child = Object.assign(new EventEmitter(), {
      pid: 4242,
      stdout: new EventEmitter(),
      stderr: new EventEmitter(),
    })
    children.push(child)
    // the fake Playwright exits once taskkill is spawned
    if (cmd === 'taskkill') setImmediate(() => children[0]?.emit('close', 1, null))
    return child
  },
}))
const { initProject } = await import('./project-files.js')
const { runProject } = await import('./run.js')
const { fileStore } = await import('./store.js')

const platform = process.platform
afterEach(() => Object.defineProperty(process, 'platform', { value: platform }))

it('every child process is spawned hidden', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-hidden-'))
  await initProject(dir, { name: 'p', baseUrl: 'http://localhost:1' })
  Object.defineProperty(process, 'platform', { value: 'win32' }) // the taskkill branch
  const abort = new AbortController()
  const run = runProject(fileStore(dir), { signal: abort.signal })
  while (!calls.length) await new Promise((r) => setTimeout(r, 10))
  abort.abort()
  await expect(run).rejects.toThrow('The run was stopped')
  expect(calls.map((c) => c.cmd)).toEqual([process.execPath, 'taskkill'])
  for (const c of calls) expect(c.options.windowsHide, c.cmd).toBe(true)
})
