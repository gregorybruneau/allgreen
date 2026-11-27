import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, expect, test, vi } from 'vitest'
import { SecretsFileError } from '../core/secrets.js'
import { describeError, describeWithSecrets } from './routes.js'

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

test('the server log of a 500 carries only the redacted line, never the raw error or its stack', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-routes-'))
  dirs.push(dir)
  await mkdir(join(dir, 'allgreen'))
  await writeFile(join(dir, 'allgreen', 'secrets.local.json'), '{"PASSWORD":"hunter2-secret"}')
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
  try {
    await describeWithSecrets(dir, new Error('first line\nsecond hunter2-secret'))
    await describeWithSecrets(dir, new Error('typed hunter2-secret'))
    const logged = spy.mock.calls.map((c) => c.map(String).join(' ')).join('\n')
    expect(logged).toContain('typed')
    expect(logged).not.toContain('hunter2-secret')
    expect(logged).not.toContain('    at ')
  } finally {
    spy.mockRestore()
  }
})

test('a missing secrets file does not degrade the message', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-routes-'))
  dirs.push(dir)
  const r = await describeWithSecrets(dir, new Error('plain failure'))
  expect(r.body.message).toBe('plain failure')
})

test('no fragment of a multi-line secret reaches the message or the log', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-routes-'))
  dirs.push(dir)
  await mkdir(join(dir, 'allgreen'))
  await writeFile(join(dir, 'allgreen', 'secrets.local.json'), '{"PASSWORD":"hunter2\\nsecret"}')
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
  try {
    const r = await describeWithSecrets(dir, new Error('failed with hunter2\nsecret'))
    const logged = spy.mock.calls.map((c) => c.map(String).join(' ')).join('\n')
    expect(r.body.message).not.toContain('hunter2')
    expect(logged).not.toContain('hunter2')
  } finally {
    spy.mockRestore()
  }
})

test('an unreadable secrets file is typed and names no path', async () => {
  const r = await describeWithSecrets(
    '/x',
    new SecretsFileError('/x/allgreen/secrets.local.json', 'is not valid JSON'),
  )
  expect(r).toEqual({
    status: 422,
    body: { error: 'secretsUnreadable', message: 'The secrets file cannot be read' },
  })
})

test('routes map recorder errors', async () => {
  const {
    RecordingInProgressError,
    NoRecordingError,
    BrowsersMissingError,
    RecorderLaunchError,
    OffSitePathError,
  } = await import('../core/recorder.js')
  expect(describeError(new OffSitePathError())).toEqual({
    status: 422,
    body: { error: 'offSitePath', message: "The page must be on the project's site" },
  })
  expect(describeError(new RecordingInProgressError())).toMatchObject({
    status: 409,
    body: { error: 'recordingInProgress' },
  })
  expect(describeError(new NoRecordingError())).toMatchObject({
    status: 404,
    body: { error: 'noRecording' },
  })
  expect(describeError(new BrowsersMissingError(['chromium']))).toMatchObject({
    status: 422,
    body: { error: 'browsersMissing', browsers: ['chromium'] },
  })
  const launch = new RecorderLaunchError()
  launch.message = 'Executable failed, typed hunter2' // whatever it carries is not relayed
  expect(describeError(launch)).toEqual({
    status: 500,
    body: { error: 'recorderFailedToStart', message: 'Could not open a browser window' },
  })
})
