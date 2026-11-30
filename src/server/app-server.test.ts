import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { fileKeyring } from '../core/file-keyring.js'
import { appStore } from '../core/store.js'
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

test('a run file is shown in its folder, and nothing outside the run is', async () => {
  const shown: string[] = []
  const { api, dataDir } = await appServer({ reveal: (file) => void shown.push(file) })
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  const runsDir = appStore(dir, dataDir, fileKeyring(dataDir)).runsDir
  const run = '2026-11-27T10-00-00-000Z'
  await mkdir(join(runsDir, run, 'artifacts', 'cell'), { recursive: true })
  await writeFile(join(runsDir, run, 'artifacts', 'cell', 'shot.png'), 'png')
  const result = {
    version: 1,
    id: run,
    startedAt: '2026-11-27T10:00:00.000Z',
    finishedAt: '2026-11-27T10:00:05.000Z',
    projectName: 'Demo shop',
    cells: [
      {
        plan: 'login',
        browser: 'chromium',
        device: 'Desktop',
        status: 'passed',
        durationMs: 10,
        captures: [{ stepIndex: 0, name: 'Home', path: 'artifacts/cell/shot.png' }],
      },
    ],
    summary: { passed: 1, failed: 0, flaky: 0, notRun: 0, notApplicable: 0, ok: true },
  }
  await writeFile(join(runsDir, run, 'result.json'), JSON.stringify(result))
  const header = { 'x-allgreen-project': encodeURIComponent(dir) }
  const ok = await api(
    'POST',
    `/api/runs/${run}/reveal`,
    { file: 'artifacts/cell/shot.png' },
    header,
  )
  expect(ok.status).toBe(202)
  expect(shown).toEqual([join(runsDir, run, 'artifacts', 'cell', 'shot.png')])
  for (const file of ['result.json', '../../x', 'artifacts/cell/other.png']) {
    const refused = await api('POST', `/api/runs/${run}/reveal`, { file }, header)
    expect(refused.status).toBe(404)
  }
  expect(shown).toHaveLength(1)
})
