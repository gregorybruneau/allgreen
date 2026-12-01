import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { referencesDir } from './files.js'
import { acceptAllLooks, acceptLook } from './looks.js'
import { initProject } from './project-files.js'
import type { RunResult } from './results.js'
import { runFiles } from './runs-history.js'
import { fileStore } from './store.js'

const RUN = '2026-11-30T10-00-00-000Z'
let dir: string
let runDir: string
const reference = () =>
  join(referencesDir(dir), 'looks.spec', `Box-chromium-desktop-${process.platform}.png`)

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'allgreen-accept-'))
  await initProject(dir, { name: 'Shop', baseUrl: 'https://example.com' })
  runDir = join(fileStore(dir).runsDir, RUN)
  const art = join(runDir, 'artifacts', 'c')
  await mkdir(art, { recursive: true })
  await writeFile(join(art, 'Box-actual.png'), 'new look')
  const result: RunResult = {
    version: 1,
    id: RUN,
    startedAt: '2026-11-30T10:00:00.000Z',
    finishedAt: '2026-11-30T10:00:05.000Z',
    projectName: 'Shop',
    cells: [
      {
        plan: 'looks',
        browser: 'chromium',
        device: 'Desktop',
        status: 'failed',
        durationMs: 1,
        failure: {
          stepIndex: 1,
          code: 'lookChanged',
          params: {},
          raw: '',
          look: {
            name: 'Box',
            actual: 'artifacts/c/Box-actual.png',
            expected: 'artifacts/c/Box-expected.png',
          },
        },
      },
    ],
    summary: { passed: 0, failed: 1, flaky: 0, notRun: 0, notApplicable: 0, ok: false },
  }
  await writeFile(join(runDir, 'result.json'), JSON.stringify(result))
})

describe('accepting a new look', () => {
  it('puts the image obtained in place of this cell’s reference', async () => {
    await acceptLook(
      fileStore(dir),
      RUN,
      { plan: 'looks', browser: 'chromium', device: 'Desktop' },
      'Box',
    )
    expect(await readFile(reference(), 'utf8')).toBe('new look')
  })

  it('refuses a cell or a look the run does not have', async () => {
    const store = fileStore(dir)
    await expect(
      acceptLook(store, RUN, { plan: 'looks', browser: 'firefox', device: 'Desktop' }, 'Box'),
    ).rejects.toMatchObject({ code: 'notFound' })
    await expect(
      acceptLook(store, RUN, { plan: 'looks', browser: 'chromium', device: 'Desktop' }, '../x'),
    ).rejects.toMatchObject({ code: 'notFound' })
    expect(existsSync(referencesDir(dir))).toBe(false)
  })

  it('refuses when the reference changed after the run started', async () => {
    await mkdir(join(referencesDir(dir), 'looks.spec'), { recursive: true })
    await writeFile(reference(), 'newer')
    await utimes(reference(), new Date('2026-12-01'), new Date('2026-12-01'))
    await expect(
      acceptLook(
        fileStore(dir),
        RUN,
        { plan: 'looks', browser: 'chromium', device: 'Desktop' },
        'Box',
      ),
    ).rejects.toMatchObject({ code: 'referenceNewer' })
    expect(await readFile(reference(), 'utf8')).toBe('newer')
  })

  it('accepts every changed look of a run at once', async () => {
    expect(await acceptAllLooks(fileStore(dir), RUN)).toBe(1)
    expect(await readFile(reference(), 'utf8')).toBe('new look')
  })

  it('serves a look’s images with the run’s other files', async () => {
    const result = JSON.parse(await readFile(join(runDir, 'result.json'), 'utf8')) as RunResult
    expect(runFiles(result)).toEqual(
      expect.arrayContaining(['artifacts/c/Box-actual.png', 'artifacts/c/Box-expected.png']),
    )
  })
})

describe('accepting the same look again', () => {
  it('succeeds when the reference already is this run’s image', async () => {
    const where = { plan: 'looks', browser: 'chromium' as const, device: 'Desktop' }
    await acceptLook(fileStore(dir), RUN, where, 'Box')
    await expect(acceptLook(fileStore(dir), RUN, where, 'Box')).resolves.toBeUndefined()
    expect(await acceptAllLooks(fileStore(dir), RUN)).toBe(1)
  })
})
