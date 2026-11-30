import { expect, test } from 'vitest'
import { appServer, demo } from '../../test/helpers/app-server.js'
import { appEvents } from './app-events.js'

const never = new AbortController().signal

test('an event emitted before is returned at once', async () => {
  const bus = appEvents()
  bus.emit({ type: 'projects' })
  expect(await bus.after(0, never)).toEqual({ seq: 1, events: [{ type: 'projects' }] })
})

test('a wait ends with the next event', async () => {
  const bus = appEvents()
  const next = bus.after(0, never)
  bus.emit({ type: 'changed', dir: '/a' })
  expect(await next).toEqual({ seq: 1, events: [{ type: 'changed', dir: '/a' }] })
})

test('a wait with nothing new ends empty after waitMs', async () => {
  const bus = appEvents()
  bus.emit({ type: 'projects' })
  expect(await bus.after(1, never, 20)).toEqual({ seq: 1, events: [] })
})

test('an aborted wait ends empty', async () => {
  const bus = appEvents()
  const stop = new AbortController()
  const next = bus.after(0, stop.signal)
  stop.abort()
  expect(await next).toEqual({ seq: 0, events: [] })
})

test('only the last 100 events are kept', async () => {
  const bus = appEvents()
  for (let i = 0; i < 150; i++) bus.emit({ type: 'projects' })
  expect((await bus.after(0, never)).events).toHaveLength(100)
})

test('the route remembers the window language and gives no history on its first call', async () => {
  const { api, server } = await appServer()
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  server.emit({ type: 'projects' })
  const first = await api('GET', '/api/app/events?locale=fr')
  expect(first.body).toEqual({ seq: 1, events: [] })
  expect(server.locale()).toBe('fr')
  server.emit({ type: 'show', id: 9, dir, path: '/' })
  const next = await api('GET', `/api/app/events?since=${first.body.seq}&locale=xx`)
  expect(next.body).toEqual({ seq: 2, events: [{ type: 'show', id: 9, dir, path: '/' }] })
  expect(server.locale()).toBe('fr')
})
