import { mkdir, mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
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

test('a run file is saved to Downloads under a name that says what it is, then shown in its folder', async () => {
  const shown: string[] = []
  const downloads = await mkdtemp(join(tmpdir(), 'allgreen-downloads-'))
  const { api, dataDir } = await appServer({ reveal: (file) => void shown.push(file), downloads })
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  const runsDir = appStore(dir, dataDir, fileKeyring(dataDir)).runsDir
  const run = '2026-11-27T10-00-00-000Z'
  await mkdir(join(runsDir, run, 'cell'), { recursive: true })
  await writeFile(join(runsDir, run, 'cell', 'network.har'), '{"log":{}}')
  const cell = {
    plan: 'login',
    browser: 'chromium',
    device: 'Desktop',
    status: 'failed',
    durationMs: 1,
  }
  await writeFile(
    join(runsDir, run, 'result.json'),
    JSON.stringify({
      version: 1,
      id: run,
      startedAt: '2026-11-27T10:00:00.000Z',
      finishedAt: '2026-11-27T10:00:05.000Z',
      projectName: 'Demo shop',
      cells: [{ ...cell, har: 'cell/network.har' }],
      summary: { passed: 0, failed: 1, flaky: 0, notRun: 0, notApplicable: 0, ok: false },
    }),
  )
  const header = { 'x-allgreen-project': encodeURIComponent(dir) }
  const save = (body: object) => api('POST', `/api/runs/${run}/save`, body, header)
  const first = await save({ file: 'cell/network.har', name: 'login-chromium-Desktop.har' })
  expect(first).toMatchObject({ status: 200, body: { name: 'login-chromium-Desktop.har' } })
  expect(await readFile(join(downloads, 'login-chromium-Desktop.har'), 'utf8')).toBe('{"log":{}}')
  // saved again: a new file beside it, the first kept
  expect(
    (await save({ file: 'cell/network.har', name: 'login-chromium-Desktop.har' })).body,
  ).toEqual({
    name: 'login-chromium-Desktop (1).har',
  })
  await api('POST', '/api/export/reveal', {}, header)
  expect(shown).toEqual([join(downloads, 'login-chromium-Desktop (1).har')])
  // only a file the report names, under a plain name of the same kind
  for (const body of [
    { file: 'result.json', name: 'r.json' },
    { file: '../../x', name: 'x.har' },
    { file: 'cell/network.har', name: '../../evil.har' },
    { file: 'cell/network.har', name: 'network.exe' },
  ])
    expect((await save(body)).status, JSON.stringify(body)).toBeGreaterThanOrEqual(400)
  expect((await readdir(downloads)).sort()).toEqual([
    'login-chromium-Desktop (1).har',
    'login-chromium-Desktop.har',
  ])
})

test('a file sent to the open project is kept in it, by a safe name', async () => {
  const { api, base, server } = await appServer()
  const dir = await demo()
  const header = { 'x-allgreen-project': encodeURIComponent(dir) }
  const send = (name: string, body: string | Blob, extra = {}) =>
    fetch(`${base}/api/files?name=${encodeURIComponent(name)}`, {
      method: 'POST',
      headers: {
        'x-allgreen-token': server.token,
        'content-type': 'application/octet-stream',
        ...header,
        ...extra,
      },
      body,
    })
  expect((await send('cv.pdf', 'x')).status).toBe(409) // no project open
  await api('POST', '/api/app/open', { dir })
  const sent = await send('cv.pdf', 'x')
  expect(sent.status).toBe(200)
  expect(await sent.json()).toEqual({ name: 'cv.pdf' })
  expect((await api('GET', '/api/files', undefined, header)).body).toEqual(['cv.pdf'])
  expect((await send('../cv.pdf', 'x')).status).toBe(400)
  expect((await send('big.bin', new Blob([new Uint8Array(50 * 1024 * 1024 + 1)]))).status).toBe(413)
})

test('a new look is accepted through the run, one or all', async () => {
  const { api, dataDir } = await appServer()
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  const store = appStore(dir, dataDir, fileKeyring(dataDir))
  const run = '2026-11-27T10-00-00-000Z'
  await mkdir(join(store.runsDir, run, 'artifacts', 'c'), { recursive: true })
  await writeFile(join(store.runsDir, run, 'artifacts', 'c', 'Box-actual.png'), 'new')
  const look = (browser: string) => ({
    plan: 'add-to-cart',
    browser,
    device: 'Desktop',
    status: 'failed',
    durationMs: 1,
    failure: {
      stepIndex: 1,
      code: 'lookChanged',
      params: {},
      raw: '',
      look: { name: 'Box', actual: 'artifacts/c/Box-actual.png' },
    },
  })
  await writeFile(
    join(store.runsDir, run, 'result.json'),
    JSON.stringify({
      version: 1,
      id: run,
      startedAt: '2026-11-27T10:00:00.000Z',
      finishedAt: '2026-11-27T10:00:05.000Z',
      projectName: 'Demo shop',
      cells: [look('chromium'), look('firefox')],
      summary: { passed: 0, failed: 2, flaky: 0, notRun: 0, notApplicable: 0, ok: false },
    }),
  )
  const header = { 'x-allgreen-project': encodeURIComponent(dir) }
  const one = await api(
    'POST',
    `/api/runs/${run}/accept`,
    { plan: 'add-to-cart', browser: 'chromium', device: 'Desktop', name: 'Box' },
    header,
  )
  expect(one.status).toBe(204)
  const bad = await api(
    'POST',
    `/api/runs/${run}/accept`,
    { plan: 'add-to-cart', browser: 'chromium', device: 'Desktop', name: 'Nope' },
    header,
  )
  expect(bad.body.error).toBe('notFound')
  const all = await api('POST', `/api/runs/${run}/accept-all`, {}, header)
  // the one accepted already holds this run's image: accepted again without a fuss
  expect(all.body).toEqual({ accepted: 2 })
})

test('a run repeats 2 to 10 times, no more, no less', async () => {
  const { api } = await appServer()
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  const header = { 'x-allgreen-project': encodeURIComponent(dir) }
  for (const repeat of [1, 11, 2.5, '3'])
    expect(
      (await api('POST', '/api/runs', { locale: 'en', plans: ['checkout'], repeat }, header)).body
        .error,
      String(repeat),
    ).toBe('badRequest')
})

test('a screenshot at each step is asked with true, and never with repeat or watch', async () => {
  const { api } = await appServer()
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  const header = { 'x-allgreen-project': encodeURIComponent(dir) }
  const start = (body: object) => api('POST', '/api/runs', { locale: 'en', ...body }, header)
  const watch = { browser: 'chromium', device: 'Desktop' }
  for (const everyStep of [false, 'yes', 1])
    expect((await start({ plans: ['checkout'], everyStep })).body.error, String(everyStep)).toBe(
      'badRequest',
    )
  expect((await start({ plans: ['checkout'], everyStep: true, repeat: 2 })).body.error).toBe(
    'badRequest',
  )
  expect((await start({ plans: ['checkout'], everyStep: true, watch })).body.error).toBe(
    'badRequest',
  )
})

test('a filmed run says whether to draw the pointer, and is never repeated, watched or shot at each step', async () => {
  const { api } = await appServer()
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  const header = { 'x-allgreen-project': encodeURIComponent(dir) }
  const start = (body: object) => api('POST', '/api/runs', { locale: 'en', ...body }, header)
  const watch = { browser: 'chromium', device: 'Desktop' }
  for (const film of [true, {}, { pointer: 'yes' }, 1])
    expect((await start({ plans: ['checkout'], film })).body.error, JSON.stringify(film)).toBe(
      'badRequest',
    )
  for (const other of [{ repeat: 2 }, { watch }, { everyStep: true }])
    expect(
      (await start({ plans: ['checkout'], film: { pointer: true }, ...other })).body.error,
      JSON.stringify(other),
    ).toBe('badRequest')
})

test('a run records the network when asked with true', async () => {
  const { api } = await appServer()
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  const header = { 'x-allgreen-project': encodeURIComponent(dir) }
  for (const har of [false, 'yes', 1, {}])
    expect(
      (await api('POST', '/api/runs', { locale: 'en', plans: ['checkout'], har }, header)).body
        .error,
      JSON.stringify(har),
    ).toBe('badRequest')
})

test('a report is of a run that is done, in a folder given in full, as a web page or a PDF', async () => {
  const shown: string[] = []
  const { api, dataDir, base, server } = await appServer({
    reveal: (file) => void shown.push(file),
  })
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  const store = appStore(dir, dataDir, fileKeyring(dataDir))
  const header = { 'x-allgreen-project': encodeURIComponent(dir) }
  const run = '2026-11-27T10-00-00-000Z'
  const to = await mkdtemp(join(tmpdir(), 'report-'))
  const report = (id: string, body: object) =>
    api('POST', `/api/runs/${id}/report`, { locale: 'en', ...body }, header)
  expect((await report(run, { format: 'html', to: 'relative' })).body.error).toBe('badRequest')
  expect((await report(run, { format: 'docx', to })).body.error).toBe('badRequest')
  // not there (running, interrupted or unknown): said, not a crash
  const none = await report(run, { format: 'html', to })
  expect([none.status, none.body.error]).toEqual([409, 'runNotDone'])
  await mkdir(join(store.runsDir, run), { recursive: true })
  await writeFile(
    join(store.runsDir, run, 'result.json'),
    JSON.stringify({
      version: 1,
      id: run,
      startedAt: '2026-11-27T10:00:00.000Z',
      finishedAt: '2026-11-27T10:00:05.000Z',
      projectName: 'Demo shop',
      cells: [],
      summary: { passed: 0, failed: 0, flaky: 0, notRun: 0, notApplicable: 0, ok: true },
    }),
  )
  const done = await report(run, { format: 'html', to })
  expect(done.status).toBe(200)
  expect(await readFile(done.body.file, 'utf8')).toContain('Demo shop')
  // shown with the route that shows an export
  await api('POST', '/api/export/reveal', {}, header)
  expect(shown).toEqual([done.body.file]) // a browser downloads it instead: the file comes back, named, and no folder is left behind
  const res = await fetch(`${base}/api/runs/${run}/report`, {
    method: 'POST',
    headers: { 'x-allgreen-token': server.token, 'content-type': 'application/json', ...header },
    body: JSON.stringify({ locale: 'en', format: 'html', download: true }),
  })
  expect(res.status).toBe(200)
  expect(res.headers.get('content-disposition')).toBe(
    `attachment; filename*=UTF-8''Demo-shop-report-2026-11-27-100000.html`,
  )
  expect(await res.text()).toContain('Demo shop')
  // removed just after the answer is sent
  await expect
    .poll(async () => (await readdir(tmpdir())).filter((f) => f.startsWith('allgreen-download-')))
    .toEqual([])
})

test('watching runs one plan, on one browser and device of the project', async () => {
  const { api } = await appServer()
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  const header = { 'x-allgreen-project': encodeURIComponent(dir) }
  const start = (body: object) => api('POST', '/api/runs', { locale: 'en', ...body }, header)
  const watch = { browser: 'chromium', device: 'Desktop' }
  expect((await start({ plans: ['checkout', 'add-to-cart'], watch })).body.error).toBe('badRequest')
  expect((await start({ watch })).body.error).toBe('badRequest')
  expect(
    (await start({ plans: ['checkout'], watch: { ...watch, browser: 'opera' } })).body.error,
  ).toBe('badRequest')
  expect(
    (await start({ plans: ['checkout'], watch: { ...watch, device: 'Pixel 99' } })).body.error,
  ).toBe('badRequest')
  expect((await start({ plans: ['checkout'], watch, repeat: 2 })).body.error).toBe('badRequest')
  // Firefox does not emulate mobiles
  expect(
    (await start({ plans: ['checkout'], watch: { browser: 'firefox', device: 'iPhone 15' } })).body
      .error,
  ).toBe('badRequest')
})

test('a step asking for a run that is not going is let go at once', async () => {
  const { api } = await appServer()
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  const header = { 'x-allgreen-project': encodeURIComponent(dir) }
  const asked = await api(
    'POST',
    '/api/runs/2026-11-27T10-00-00-000Z/next',
    { plan: 'P', index: 0, total: 1, phrase: 'Go to /' },
    header,
  )
  expect(asked.body).toEqual({ go: true })
  expect(
    (await api('POST', '/api/runs/2026-11-27T10-00-00-000Z/go', { all: true }, header)).status,
  ).toBe(204)
})

test('a past run is listed with its weight, and can be deleted with its files', async () => {
  const { api, dataDir } = await appServer()
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  const store = appStore(dir, dataDir, fileKeyring(dataDir))
  const header = { 'x-allgreen-project': encodeURIComponent(dir) }
  const run = '2026-11-28T10-00-00-000Z'
  await mkdir(join(store.runsDir, run, 'artifacts'), { recursive: true })
  await writeFile(join(store.runsDir, run, 'artifacts', 'video.webm'), Buffer.alloc(5000))
  const listed = await api('GET', '/api/runs', undefined, header)
  expect(listed.body).toEqual([expect.objectContaining({ id: run, bytes: 5000 })])
  expect((await api('DELETE', `/api/runs/${run}`, undefined, header)).status).toBe(204)
  expect(await readdir(store.runsDir)).toEqual([])
  // gone, or never a run: said, not a crash
  const again = await api('DELETE', `/api/runs/${run}`, undefined, header)
  expect([again.status, again.body.error]).toEqual([404, 'notFound'])
  const odd = await api('DELETE', '/api/runs/..%2Fplans', undefined, header)
  expect(odd.status).toBe(404)
})

test('the window hears of a newer published version, asked once, and of nothing else', async () => {
  let asked = 0
  const page = 'https://github.com/gregorybruneau/allgreen/releases/tag/v99.0.0'
  const { api } = await appServer({
    latest: async () => (asked++, { version: '99.0.0', url: page }),
  })
  const first = await api('GET', '/api/app/update')
  expect(first.body).toEqual({
    current: expect.stringMatching(/^\d+\.\d+\.\d+$/),
    latest: { version: '99.0.0', url: page },
  })
  await api('GET', '/api/app/update')
  expect(asked).toBe(1)
  const same = await appServer({ latest: async () => ({ version: '0.0.1', url: page }) })
  expect((await same.api('GET', '/api/app/update')).body).not.toHaveProperty('latest')
})

test('the folder of every run opens in the file manager, made if there is none yet', async () => {
  const shown: [string, boolean | undefined][] = []
  const { api, dataDir } = await appServer({ reveal: (f, folder) => void shown.push([f, folder]) })
  const dir = await demo()
  await api('POST', '/api/app/open', { dir })
  const store = appStore(dir, dataDir, fileKeyring(dataDir))
  const header = { 'x-allgreen-project': encodeURIComponent(dir) }
  expect((await api('POST', '/api/runs/reveal', {}, header)).status).toBe(202)
  expect(shown).toEqual([[store.runsDir, true]])
  expect(await readdir(store.runsDir)).toEqual([])
})
