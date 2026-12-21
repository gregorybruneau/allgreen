import { mkdtemp, mkdir, readdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { newRunId, RUN_ID } from './run.js'
import type { RunResult } from './results.js'
import { deleteRun, forgetOldSessions, listRuns, readRun, runFiles } from './runs-history.js'
import { fileStore } from './store.js'

describe('runs history', () => {
  it('lists runs most recent first, marking one without a result as interrupted', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
    const runs = join(dir, '.allgreen/runs')
    const done = '2026-01-01T10-00-00-000Z'
    const cut = '2026-01-02T10-00-00-000Z'
    await mkdir(join(runs, done), { recursive: true })
    await mkdir(join(runs, cut), { recursive: true })
    const summary = { passed: 1, failed: 0, flaky: 0, skipped: 0, notRun: 0, ok: true }
    await writeFile(
      join(runs, done, 'result.json'),
      JSON.stringify({
        version: 1,
        id: done,
        startedAt: '2026-01-01T10:00:00.000Z',
        finishedAt: '2026-01-01T10:01:00.000Z',
        projectName: 'S',
        cells: [],
        summary,
      }),
    )
    const list = await listRuns(fileStore(dir))
    expect(list.map((r) => [r.id, r.status])).toEqual([
      [cut, 'interrupted'],
      [done, 'done'],
    ])
    expect(list[1]).toMatchObject({ ok: true, summary })
    expect((await readRun(fileStore(dir), done)).projectName).toBe('S')
  })
  it('tells, per plan run, whether it passed everywhere', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
    const id = '2026-01-03T10-00-00-000Z'
    await mkdir(join(dir, '.allgreen/runs', id), { recursive: true })
    const cell = (plan: string, status: string) => ({
      plan,
      browser: 'chromium',
      device: 'Desktop',
      status,
      durationMs: 1,
    })
    await writeFile(
      join(dir, '.allgreen/runs', id, 'result.json'),
      JSON.stringify({
        version: 1,
        id,
        startedAt: '2026-01-03T10:00:00.000Z',
        finishedAt: '2026-01-03T10:01:00.000Z',
        projectName: 'S',
        // flaky passed in the end; notRun says nothing about the plan
        cells: [
          cell('a', 'passed'),
          cell('a', 'flaky'),
          cell('b', 'passed'),
          cell('b', 'failed'),
          cell('c', 'notRun'),
        ],
        summary: { passed: 2, failed: 1, flaky: 1, skipped: 0, notRun: 1, ok: false },
      }),
    )
    const [run] = await listRuns(fileStore(dir))
    expect(run?.plans).toEqual({ a: true, b: false })
  })

  it('gives each run its weight on disk, every file of its folder counted', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
    const id = '2026-01-04T10-00-00-000Z'
    await mkdir(join(dir, '.allgreen/runs', id, 'artifacts/a'), { recursive: true })
    await writeFile(join(dir, '.allgreen/runs', id, 'artifacts/a/video.webm'), Buffer.alloc(3000))
    await writeFile(join(dir, '.allgreen/runs', id, 'notes.txt'), Buffer.alloc(200))
    expect((await listRuns(fileStore(dir)))[0]?.bytes).toBe(3200)
  })
  it('deletes a run folder whole, and nothing else; refuses an id that is not a run', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
    const runs = join(dir, '.allgreen/runs')
    const [a, b] = ['2026-01-05T10-00-00-000Z', '2026-01-06T10-00-00-000Z']
    for (const id of [a, b]) {
      await mkdir(join(runs, id, 'auth'), { recursive: true })
      await writeFile(join(runs, id, 'auth', 'login.json'), '{}')
    }
    await deleteRun(fileStore(dir), a)
    expect(await readdir(runs)).toEqual([b])
    await expect(deleteRun(fileStore(dir), '..')).rejects.toThrow(/Invalid run id/)
    await expect(deleteRun(fileStore(dir), a)).rejects.toMatchObject({ code: 'ENOENT' })
  })
  it('keeps only the newest sign-in session, never one of a run that may still be going', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
    const runs = join(dir, '.allgreen/runs')
    const [old, stopped, going, last] = [
      '2026-01-01T10-00-00-000Z',
      '2026-01-02T09-00-00-000Z',
      '2026-01-03T09-00-00-000Z',
      '2026-01-03T10-00-00-000Z',
    ]
    for (const id of [old, stopped, going, last]) {
      await mkdir(join(runs, id, 'auth'), { recursive: true })
      await writeFile(join(runs, id, 'auth', 'chromium-Desktop.json'), '{}')
    }
    await writeFile(join(runs, old, 'result.json'), '{}')
    await writeFile(join(runs, last, 'result.json'), '{}')
    await forgetOldSessions(fileStore(dir), last)
    expect(await readdir(join(runs, old))).toEqual(['result.json']) // the report stays
    expect(await readdir(join(runs, stopped))).toEqual([]) // stopped more than a day before
    expect(await readdir(join(runs, going, 'auth'))).toEqual(['chromium-Desktop.json'])
    expect(await readdir(join(runs, last, 'auth'))).toEqual(['chromium-Desktop.json'])
  })
  it('forgets no session when the newest run did not sign in', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
    const runs = join(dir, '.allgreen/runs')
    const [old, last] = ['2026-01-01T10-00-00-000Z', '2026-01-03T10-00-00-000Z']
    await mkdir(join(runs, old, 'auth'), { recursive: true })
    await writeFile(join(runs, old, 'result.json'), '{}')
    await mkdir(join(runs, last), { recursive: true })
    await forgetOldSessions(fileStore(dir), last)
    expect((await readdir(join(runs, old))).sort()).toEqual(['auth', 'result.json'])
  })
  it('treats a truncated result as interrupted', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
    const id = '2026-01-01T10-00-00-000Z'
    await mkdir(join(dir, '.allgreen/runs', id), { recursive: true })
    await writeFile(join(dir, '.allgreen/runs', id, 'result.json'), '{"version":1,')
    expect((await listRuns(fileStore(dir))).map((r) => r.status)).toEqual(['interrupted'])
  })
  it('treats an old-format or broken result as interrupted, and readRun rejects it', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
    const shapes = [
      { version: 2, cells: [], summary: { ok: true } },
      { version: 1, summary: { ok: true } },
      { version: 1, cells: [] },
      null,
    ]
    for (const [i, shape] of shapes.entries()) {
      const id = `2026-01-0${i + 1}T10-00-00-000Z`
      await mkdir(join(dir, '.allgreen/runs', id), { recursive: true })
      await writeFile(join(dir, '.allgreen/runs', id, 'result.json'), JSON.stringify(shape))
      await expect(readRun(fileStore(dir), id), id).rejects.toThrow()
    }
    expect((await listRuns(fileStore(dir))).map((r) => r.status)).toEqual(
      shapes.map(() => 'interrupted'),
    )
  })
  it('returns nothing without a runs folder and rejects unsafe ids', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
    expect(await listRuns(fileStore(dir))).toEqual([])
    await expect(readRun(fileStore(dir), '../x')).rejects.toThrow('Invalid run id')
  })
  it('runFiles lists the failure files, captures and videos a result links to', () => {
    const base = { browser: 'chromium', device: 'Desktop', durationMs: 1 } as const
    const result = {
      cells: [
        {
          ...base,
          plan: 'a',
          status: 'failed',
          failure: {
            stepIndex: 1,
            code: 'timeout',
            params: {},
            raw: 'x',
            screenshot: 'a/fail.png',
            trace: 'a/trace.zip',
            video: 'a/video.webm',
          },
        },
        {
          ...base,
          plan: 'b',
          status: 'passed',
          captures: [
            { stepIndex: 0, name: 'one', path: 'b/one.png' },
            { stepIndex: 2, name: 'two', path: 'b/two.png' },
          ],
        },
        { ...base, plan: 'c', status: 'passed' },
        // a filmed run: every cell's videos, passed ones too
        { ...base, plan: 'd', status: 'passed', videos: ['d/video.webm', 'd/video-1.webm'] },
        // a run that recorded the network: every cell's file
        { ...base, plan: 'e', status: 'passed', har: 'e/network.har' },
      ],
    } as Partial<RunResult> as RunResult
    expect(runFiles(result)).toEqual([
      'a/fail.png',
      'a/trace.zip',
      'a/video.webm',
      'b/one.png',
      'b/two.png',
      'd/video.webm',
      'd/video-1.webm',
      'e/network.har',
    ])
  })
  it('newRunId matches the run id shape', () => {
    expect(newRunId()).toMatch(RUN_ID)
  })
})
