import { expect, test } from 'vitest'
import { appServer, demo } from '../../test/helpers/app-server.js'

test('switching A, B, then A again shows A and its plans', async () => {
  const { api } = await appServer()
  const a = await demo()
  const b = await demo()
  for (const dir of [a, b, a]) {
    const r = await api('POST', '/api/app/open', { dir })
    expect(r.body).toMatchObject({ open: { dir } })
  }
  const p = await api('GET', '/api/project', undefined, {
    'x-allgreen-project': encodeURIComponent(a),
  })
  expect(p.status).toBe(200)
  expect(p.body.plans.length).toBeGreaterThan(0)
  // the window still refuses to act on a project it no longer shows
  const stale = await api('GET', '/api/project', undefined, {
    'x-allgreen-project': encodeURIComponent(b),
  })
  expect(stale.body.error).toBe('projectChanged')
})
