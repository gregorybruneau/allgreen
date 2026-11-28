import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, sep } from 'node:path'
import { afterAll, expect, test, vi } from 'vitest'
import { describeError, describeFileError, describeWithSecrets } from './describe.js'
import { ProjectFileError, ProjectLoadError } from './project-files.js'
import { VersionConflictError } from './project-write.js'
import { SecretsFileError } from './secrets.js'
import { fileStore, SecretsUnavailableError } from './store.js'

const dirs: string[] = []
afterAll(() => Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true }))))

test('file paths are relative to the project, in the details and the message', () => {
  const dir = join(tmpdir(), 'allgreen-project')
  const file = join(dir, 'allgreen', 'plans', 'x.json')
  const invalid = new ProjectFileError(file, [{ path: 'steps', message: 'Too small' }])
  expect(describeError(invalid, dir)).toEqual({
    status: 422,
    code: 'invalid',
    message: 'allgreen/plans/x.json: steps: Too small',
    details: { file: 'allgreen/plans/x.json', issues: [{ path: 'steps', message: 'Too small' }] },
  })
  const all = [
    describeError(invalid, dir),
    describeError(new ProjectLoadError([invalid]), dir),
    describeError(new VersionConflictError(file), dir),
  ]
  expect(all[1]?.details).toEqual({ errors: [all[0]?.details] })
  expect(all[2]).toMatchObject({
    status: 409,
    code: 'conflict',
    details: { file: 'allgreen/plans/x.json' },
  })
  expect(JSON.stringify(all)).not.toContain(dir)
})

test('a system error names its path relative to the project, never absolute', () => {
  const dir = join(tmpdir(), 'allgreen-project')
  const file = join(dir, '.allgreen', 'runs', 'x', 'result.json')
  const enoent = Object.assign(new Error(`ENOENT: no such file or directory, open '${file}'`), {
    code: 'ENOENT',
  })
  expect(describeError(enoent, dir)).toMatchObject({
    status: 404,
    code: 'notFound',
    message: `ENOENT: no such file or directory, open '${join('.allgreen', 'runs', 'x', 'result.json')}'`,
  })
  const slashed = dir.split(sep).join('/')
  const internal = describeError(new Error(`EACCES on ${slashed}/a and on ${dir}`), dir)
  expect(internal.message).toBe('EACCES on a and on .')
})

test('a project file error is described relative to the project', () => {
  const dir = join(tmpdir(), 'allgreen-project')
  const e = new ProjectFileError(join(dir, 'allgreen', 'project.json'), [
    { path: 'x', message: 'Bad' },
  ])
  expect(describeFileError(e, dir)).toEqual({
    file: 'allgreen/project.json',
    issues: [{ path: 'x', message: 'Bad' }],
  })
})

test('an internal error message is one line with secret values redacted', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-describe-'))
  dirs.push(dir)
  await mkdir(join(dir, 'allgreen'))
  await writeFile(join(dir, 'allgreen', 'secrets.local.json'), '{"PASSWORD":"hunter2-secret"}')
  const r = await describeWithSecrets(
    fileStore(dir),
    new Error('failed with hunter2-secret\n    at stack'),
  )
  expect(r.status).toBe(500)
  expect(r.code).toBe('internal')
  expect(r.message).not.toContain('hunter2-secret')
  expect(r.message).not.toContain('\n')
})

test('an internal error gets a generic message when secrets cannot be read', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-describe-'))
  dirs.push(dir)
  await mkdir(join(dir, 'allgreen'))
  await writeFile(join(dir, 'allgreen', 'secrets.local.json'), 'not json')
  const r = await describeWithSecrets(fileStore(dir), new Error('boom with maybe-a-secret'))
  expect(r).toEqual({ status: 500, code: 'internal', message: 'Internal error', details: {} })
})

test('EEXIST is answered as exists, not conflict', async () => {
  const e = Object.assign(new Error('mkdir'), { code: 'EEXIST' })
  expect(await describeWithSecrets(fileStore('/nonexistent'), e)).toMatchObject({
    status: 409,
    code: 'exists',
  })
})

test('the log of an internal error carries only the redacted line, never the raw error or its stack', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-describe-'))
  dirs.push(dir)
  await mkdir(join(dir, 'allgreen'))
  await writeFile(join(dir, 'allgreen', 'secrets.local.json'), '{"PASSWORD":"hunter2-secret"}')
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
  try {
    await describeWithSecrets(fileStore(dir), new Error('first line\nsecond hunter2-secret'))
    await describeWithSecrets(fileStore(dir), new Error('typed hunter2-secret'))
    const logged = spy.mock.calls.map((c) => c.map(String).join(' ')).join('\n')
    expect(logged).toContain('typed')
    expect(logged).not.toContain('hunter2-secret')
    expect(logged).not.toContain('    at ')
  } finally {
    spy.mockRestore()
  }
})

test('a missing secrets file does not degrade the message', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-describe-'))
  dirs.push(dir)
  const r = await describeWithSecrets(fileStore(dir), new Error('plain failure'))
  expect(r.message).toBe('plain failure')
})

test('no fragment of a multi-line secret reaches the message or the log', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-describe-'))
  dirs.push(dir)
  await mkdir(join(dir, 'allgreen'))
  await writeFile(join(dir, 'allgreen', 'secrets.local.json'), '{"PASSWORD":"hunter2\\nsecret"}')
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
  try {
    const r = await describeWithSecrets(fileStore(dir), new Error('failed with hunter2\nsecret'))
    const logged = spy.mock.calls.map((c) => c.map(String).join(' ')).join('\n')
    expect(r.message).not.toContain('hunter2')
    expect(logged).not.toContain('hunter2')
  } finally {
    spy.mockRestore()
  }
})

test('an unreadable secrets file is typed and names no path', async () => {
  const r = await describeWithSecrets(
    fileStore('/x'),
    new SecretsFileError('/x/allgreen/secrets.local.json', 'is not valid JSON'),
  )
  expect(r).toEqual({
    status: 422,
    code: 'secretsUnreadable',
    message: 'The secrets file cannot be read',
    details: {},
  })
})

test('an unreachable keychain is its own code, not an unreadable file', () => {
  expect(describeError(new SecretsUnavailableError('cannot be read')).code).toBe(
    'keychainUnavailable',
  )
})

test('an unreadable keychain entry is its own code', () => {
  expect(describeError(new SecretsUnavailableError('unreadable', true)).code).toBe(
    'keychainEntryUnreadable',
  )
})

test('recorder errors are mapped', async () => {
  const {
    RecordingInProgressError,
    NoRecordingError,
    BrowsersMissingError,
    RecorderLaunchError,
    OffSitePathError,
  } = await import('./recorder.js')
  expect(describeError(new OffSitePathError())).toEqual({
    status: 422,
    code: 'offSitePath',
    message: "The page must be on the project's site",
    details: {},
  })
  expect(describeError(new RecordingInProgressError())).toMatchObject({
    status: 409,
    code: 'recordingInProgress',
  })
  expect(describeError(new NoRecordingError())).toMatchObject({ status: 404, code: 'noRecording' })
  expect(describeError(new BrowsersMissingError(['chromium']))).toMatchObject({
    status: 422,
    code: 'browsersMissing',
    details: { browsers: ['chromium'] },
  })
  const launch = new RecorderLaunchError()
  launch.message = 'Executable failed, typed hunter2' // whatever it carries is not relayed
  expect(describeError(launch)).toEqual({
    status: 500,
    code: 'recorderFailedToStart',
    message: 'Could not open a browser window',
    details: {},
  })
})
