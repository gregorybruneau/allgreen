import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, expect, test } from 'vitest'
import { describeWithSecrets } from './routes.js'

const dirs: string[] = []
afterAll(() => Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true }))))

test('an internal error message is one line with secret values redacted', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-routes-'))
  dirs.push(dir)
  await mkdir(join(dir, 'allgreen'))
  await writeFile(join(dir, 'allgreen', 'secrets.local.json'), '{"PASSWORD":"hunter2-secret"}')
  const r = await describeWithSecrets(dir, new Error('failed with hunter2-secret\n    at stack'))
  expect(r.status).toBe(500)
  expect(r.body.error).toBe('internal')
  expect(r.body.message).not.toContain('hunter2-secret')
  expect(r.body.message).not.toContain('\n')
})

test('an internal error gets a generic message when secrets cannot be read', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-routes-'))
  dirs.push(dir)
  await mkdir(join(dir, 'allgreen'))
  await writeFile(join(dir, 'allgreen', 'secrets.local.json'), 'not json')
  const r = await describeWithSecrets(dir, new Error('boom with maybe-a-secret'))
  expect(r.body).toEqual({ error: 'internal', message: 'Internal error' })
})

test('EEXIST is answered as exists, not conflict', async () => {
  const e = Object.assign(new Error('mkdir'), { code: 'EEXIST' })
  expect(await describeWithSecrets('/nonexistent', e)).toMatchObject({
    status: 409,
    body: { error: 'exists' },
  })
})
