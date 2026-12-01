import { existsSync } from 'node:fs'
import { mkdir, readFile, realpath, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, relative, sep } from 'node:path'
import { expect, test } from 'vitest'
import { appServer, demo, tmp } from '../../test/helpers/app-server.js'

const PLAN = { version: 1, name: 'New', steps: [{ action: 'goto', path: '/' }] }

/** The app with projects A (open in the window) and B, and a client for its tools. */
async function twoProjects(opts: { showWaitMs?: number } = {}) {
  const app = await appServer(opts)
  const a = await demo()
  const b = await demo()
  await app.api('POST', '/api/app/open', { dir: b })
  await app.api('POST', '/api/app/open', { dir: a })
  const call = async (name: string, args: Record<string, unknown> = {}) => {
    const r = await app.api('POST', '/api/app/mcp', { name, arguments: args })
    const first = r.body?.content?.[0]
    return {
      status: r.status,
      isError: r.body?.isError ?? false,
      body: first?.type === 'text' ? JSON.parse(first.text) : r.body,
    }
  }
  const events = async () =>
    (await app.api('GET', '/api/app/events?since=0')).body.events as Record<string, unknown>[]
  return { ...app, a, b, call, events }
}

/** A folder as the AI sees it: in the home folder (the temp folder here), `~` instead of the user's path. */
const asAgent = async (dir: string) => `~${sep}${relative(await realpath(tmpdir()), dir)}`

test('list_projects lists the app projects and marks the one the window shows', async () => {
  const { a, b, call } = await twoProjects()
  const { body } = await call('list_projects')
  expect(body.projects).toHaveLength(2)
  expect(body.projects).toContainEqual({
    project: await asAgent(a),
    name: 'Demo shop',
    baseUrl: expect.any(String),
    shownInApp: true,
  })
  expect(body.projects).toContainEqual(
    expect.objectContaining({ project: await asAgent(b), shownInApp: false }),
  )
  // the user's path never reaches the AI, and the short path works in every tool
  expect(JSON.stringify(body)).not.toContain(await realpath(tmpdir()))
  const plans = await call('list_plans', { project: await asAgent(b) })
  expect(plans.isError).toBe(false)
})

test('the AI creates or adds projects only in the home folder, never in a hidden folder', async () => {
  const { call } = await twoProjects()
  const home = await realpath(tmpdir())
  for (const project of ['/allgreen-outside-home', join(home, '.ssh', 'shop'), '~/.config/shop']) {
    for (const name of ['create_project', 'add_project']) {
      const r = await call(name, { project, name: 'X', baseUrl: 'http://x' })
      expect(r, `${name} ${project}`).toMatchObject({
        isError: true,
        body: { error: 'outsideHome' },
      })
    }
  }
  expect(existsSync(join(home, '.ssh', 'shop'))).toBe(false)
  // in the home folder, by its short path: fine
  const dir = await tmp('allgreen-made-')
  const made = await call('create_project', {
    project: await asAgent(dir),
    name: 'Made',
    baseUrl: 'http://x.test',
  })
  expect(made).toMatchObject({ isError: false, body: { project: await asAgent(dir) } })
})

test('save_plan on B writes B, leaves the window on A and tells it B changed', async () => {
  const { a, b, api, call, events } = await twoProjects()
  const r = await call('save_plan', { project: b, slug: 'new', plan: PLAN })
  expect(r).toMatchObject({ isError: false, body: { slug: 'new' } })
  expect(existsSync(join(b, 'allgreen', 'plans', 'new.json'))).toBe(true)
  expect((await api('GET', '/api/app')).body).toMatchObject({ open: { dir: a } })
  expect(await events()).toContainEqual({ type: 'changed', dir: b })
})

test('run_plans names the missing secrets with a hint toward the app', async () => {
  const { b, call } = await twoProjects()
  const r = await call('run_plans', { project: b })
  expect(r.isError).toBe(true)
  expect(r.body).toMatchObject({
    error: 'missingSecrets',
    hint: expect.stringContaining('Secrets page'),
  })
})

test('a project outside the app list is refused without its path', async () => {
  const { a, call } = await twoProjects()
  const outside = await demo()
  const link = join(await tmp(), 'link')
  await symlink(outside, link)
  for (const project of [outside, `${a}/../${outside.split('/').pop()}`, link, '/nowhere']) {
    const r = await call('list_plans', { project })
    expect(r).toMatchObject({ isError: true, body: { error: 'unknownProject' } })
    expect(JSON.stringify(r.body)).not.toContain(project)
  }
  // more than one project: it must be named
  expect((await call('list_plans')).body.error).toBe('unknownProject')
})

test('create_project adds a project without switching the window; an existing one is refused', async () => {
  const { a, api, call, events } = await twoProjects()
  const dir = join(await tmp(), 'shop')
  await mkdir(dir)
  const r = await call('create_project', {
    project: dir,
    name: 'Shop',
    baseUrl: 'http://localhost:3000',
    locale: 'fr',
  })
  expect(r).toMatchObject({ isError: false, body: { project: await asAgent(dir), name: 'Shop' } })
  expect((await call('list_projects')).body.projects).toContainEqual(
    expect.objectContaining({ project: await asAgent(dir), name: 'Shop' }),
  )
  expect((await api('GET', '/api/app')).body).toMatchObject({ open: { dir: a } })
  expect(await events()).toContainEqual({ type: 'projects' })
  const before = await readFile(join(dir, 'allgreen', 'project.json'), 'utf8')
  const again = await call('create_project', { project: dir, name: 'Other', baseUrl: 'http://x' })
  expect(again.isError).toBe(true)
  expect(await readFile(join(dir, 'allgreen', 'project.json'), 'utf8')).toBe(before)
})

test('add_project adds an existing project and refuses a plain folder', async () => {
  const { call } = await twoProjects()
  const c = await demo()
  expect(await call('add_project', { project: c })).toMatchObject({
    isError: false,
    body: { project: await asAgent(c), name: 'Demo shop' },
  })
  const plain = await tmp()
  expect(await call('add_project', { project: plain })).toMatchObject({
    isError: true,
    body: { error: 'projectRefused' },
  })
})

test('show_in_app says the page is shown once the window has shown it', async () => {
  const { b, api, call } = await twoProjects()
  const asked = call('show_in_app', { project: b, plan: 'login' })
  // the window: reads the event, shows the page, says so
  let show: Record<string, unknown> | undefined
  while (!show) {
    const { events } = (await api('GET', '/api/app/events?since=0')).body
    show = events.find((e: { type: string }) => e.type === 'show')
  }
  expect(show).toEqual({ type: 'show', id: expect.any(Number), dir: b, path: '/plans/login' })
  await api('POST', '/api/app/events/shown', { id: show.id, shown: true })
  expect(await asked).toMatchObject({ isError: false, body: { shown: true } })
})

test('show_in_app says when the user kept their page', async () => {
  const { b, api, call } = await twoProjects()
  const asked = call('show_in_app', { project: b })
  let id: unknown
  while (id === undefined)
    id = (await api('GET', '/api/app/events?since=0')).body.events.find(
      (e: { type: string }) => e.type === 'show',
    )?.id
  await api('POST', '/api/app/events/shown', { id, shown: false })
  expect(await asked).toMatchObject({
    isError: false,
    body: { shown: false, reason: expect.stringContaining('unsaved changes') },
  })
})

test('show_in_app says when no window answered', async () => {
  const { b, call } = await twoProjects({ showWaitMs: 50 })
  expect(
    await call('show_in_app', { project: b, runId: '2026-11-27T10-00-00-000Z' }),
  ).toMatchObject({
    isError: false,
    body: { shown: false, reason: expect.stringContaining('did not answer') },
  })
  const both = await call('show_in_app', {
    project: b,
    plan: 'login',
    runId: '2026-11-27T10-00-00-000Z',
  })
  expect(both.isError).toBe(true)
})

test('stop_run says when there was no such run going', async () => {
  const { b, call } = await twoProjects()
  expect(await call('stop_run', { project: b, runId: '2026-11-27T10-00-00-000Z' })).toMatchObject({
    isError: false,
    body: { stopped: false },
  })
})

test('an unknown tool is a 404', async () => {
  const { call } = await twoProjects()
  expect((await call('nope')).status).toBe(404)
})

test('a tool call sent while the window removes its project finds it gone', async () => {
  const { b, api, call } = await twoProjects()
  const [, saved] = await Promise.all([
    api('POST', '/api/app/remove', { dir: b, deleteData: false }),
    call('save_plan', { project: b, slug: 'late', plan: PLAN }),
  ])
  expect(saved.body.error).toBe('unknownProject')
  expect(existsSync(join(b, 'allgreen', 'plans', 'late.json'))).toBe(false)
})
