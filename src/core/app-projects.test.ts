import { mkdir, mkdtemp, readFile, realpath, rename, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { addProject, listProjects, relocateProject, removeProject } from './app-projects.js'
import { projectKey, SecretsUnavailableError, type Keyring } from './store.js'

const exists = (p: string) =>
  stat(p).then(
    () => true,
    () => false,
  )
const keyring = () => {
  const entries = new Map<string, string>()
  const k: Keyring = {
    get: async (a) => entries.get(a),
    set: async (a, v) => void entries.set(a, v),
    delete: async (a) => void entries.delete(a),
  }
  return { entries, k }
}

let dataDir: string
let base: string
const project = async (name: string) => {
  const dir = join(base, name)
  await addProject(dataDir, dir, { create: { name, baseUrl: 'https://example.com' } })
  return realpath(dir)
}
beforeEach(async () => {
  base = await realpath(await mkdtemp(join(tmpdir(), 'allgreen-')))
  dataDir = join(base, 'data')
})

it('a project created by the app has no secrets file', async () => {
  const dir = await project('shop')
  expect(await exists(join(dir, 'allgreen', 'project.json'))).toBe(true)
  expect(await exists(join(dir, 'allgreen', 'secrets.local.json'))).toBe(false)
  expect(await exists(join(dir, 'allgreen', '.gitignore'))).toBe(false)
})

/** Gives `dir` a run folder and a secret, as a project used in the app has. */
async function use(dir: string, entries: Map<string, string>) {
  const run = join(dataDir, 'projects', projectKey(dir), 'runs', '2026-11-28T10-00-00')
  await mkdir(run, { recursive: true })
  await writeFile(join(run, 'result.json'), '{}')
  entries.set(projectKey(dir), '{"TOKEN":"abc"}')
}

describe('app projects', () => {
  it('a project renamed in its settings is listed and opened under its new name', async () => {
    const dir = await project('shop')
    const settings = join(dir, 'allgreen', 'project.json')
    const json = JSON.parse(await readFile(settings, 'utf8')) as { name: string }
    await writeFile(settings, JSON.stringify({ ...json, name: 'Main shop' }))
    expect((await listProjects(dataDir)).map((p) => p.name)).toEqual(['Main shop'])
    expect((await addProject(dataDir, dir)).name).toBe('Main shop')
    // its folder gone, the last name known still tells it
    await rm(dir, { recursive: true })
    expect((await listProjects(dataDir)).map((p) => p.name)).toEqual(['Main shop'])
  })
  it('addProject without project.json is a readable error', async () => {
    await expect(addProject(dataDir, base)).rejects.toThrow(/no allgreen\/project\.json/)
  })
  it('lists the most recent first, and marks a deleted folder missing', async () => {
    const a = await project('a')
    const b = await project('b')
    await new Promise((r) => setTimeout(r, 5))
    await addProject(dataDir, a) // opens a again: now the most recent
    expect((await listProjects(dataDir)).map((p) => [p.dir, p.status])).toEqual([
      [a, 'ok'],
      [b, 'ok'],
    ])
    await rm(a, { recursive: true })
    const [first, second] = await listProjects(dataDir)
    expect([first?.status, second?.status]).toEqual(['missing', 'ok'])
    expect(second?.planCount).toBe(1)
    expect(
      JSON.parse(await readFile(join(dataDir, 'projects.json'), 'utf8')).projects,
    ).toHaveLength(2)
  })
  it('relocate keeps runs and secrets', async () => {
    const { entries, k } = keyring()
    const old = await project('old')
    await use(old, entries)
    const moved = join(base, 'moved')
    await rename(old, moved)
    await relocateProject(dataDir, old, moved, k)
    const real = await realpath(moved)
    expect(
      await exists(join(dataDir, 'projects', projectKey(real), 'runs', '2026-11-28T10-00-00')),
    ).toBe(true)
    expect(await exists(join(dataDir, 'projects', projectKey(old)))).toBe(false)
    expect(entries.get(projectKey(real))).toBe('{"TOKEN":"abc"}')
    expect(entries.has(projectKey(old))).toBe(false)
    expect((await listProjects(dataDir)).map((p) => [p.dir, p.status])).toEqual([[real, 'ok']])
  })
  it('relocate refuses a folder that already has data', async () => {
    const { entries, k } = keyring()
    const a = await project('a')
    const b = await project('b')
    await use(a, entries)
    await use(b, entries)
    await expect(relocateProject(dataDir, a, b, k)).rejects.toThrow()
    expect(entries.has(projectKey(a))).toBe(true)
  })
  it('a failing keyring leaves the old state usable', async () => {
    for (const fail of ['set', 'delete'] as const) {
      const { entries, k } = keyring()
      const old = await project(`old-${fail}`)
      await use(old, entries)
      const moved = join(base, `moved-${fail}`)
      await rename(old, moved)
      const failing: Keyring = { ...k, [fail]: async () => Promise.reject(new Error('locked')) }
      const attempt = relocateProject(dataDir, old, moved, failing)
      const real = await realpath(moved)
      if (fail === 'set') {
        await expect(attempt).rejects.toThrow(SecretsUnavailableError) // never the keychain's own message
        expect(entries.get(projectKey(old))).toBe('{"TOKEN":"abc"}')
        expect(await exists(join(dataDir, 'projects', projectKey(old)))).toBe(true)
        expect((await listProjects(dataDir)).map((p) => p.dir)).toContain(old)
        await relocateProject(dataDir, old, moved, k) // a retry works
      } else {
        await attempt // the stale old entry is harmless
        expect(entries.get(projectKey(real))).toBe('{"TOKEN":"abc"}')
        expect((await listProjects(dataDir)).map((p) => p.dir)).toContain(real)
      }
      expect((await listProjects(dataDir)).map((p) => p.dir)).toContain(real)
    }
  })
  it('remove keeps data unless asked', async () => {
    const { entries, k } = keyring()
    const a = await project('a')
    const b = await project('b')
    await use(a, entries)
    await use(b, entries)
    await removeProject(dataDir, a, { deleteData: false }, k)
    expect(await exists(join(dataDir, 'projects', projectKey(a)))).toBe(true)
    expect(entries.has(projectKey(a))).toBe(true)
    await removeProject(dataDir, b, { deleteData: true }, k)
    expect(await exists(join(dataDir, 'projects', projectKey(b)))).toBe(false)
    expect(entries.has(projectKey(b))).toBe(false)
    expect(await listProjects(dataDir)).toEqual([])
  })
  // case-insensitive file systems (Windows, macOS APFS): realpath gives the folder's own case, so one key
  it.runIf(process.platform === 'win32' || process.platform === 'darwin')(
    'the same folder typed in another case is the same project',
    async () => {
      const a = await project('Shop')
      const swap = (s: string) => (s === s.toUpperCase() ? s.toLowerCase() : s.toUpperCase())
      const typed = a.replace(/Shop$/, 'sHOP').replace(/^[a-z]:/i, swap) // folder and drive letter
      expect(typed).not.toBe(a)
      await addProject(dataDir, typed)
      const listed = await listProjects(dataDir)
      expect(listed.map((p) => [p.dir, p.key])).toEqual([[a, projectKey(a)]])
    },
  )
  it('a failed remove with its data leaves the project listed, and a retry works', async () => {
    const { entries, k } = keyring()
    const a = await project('a')
    await use(a, entries)
    const failing: Keyring = { ...k, delete: async () => Promise.reject(new Error('locked')) }
    await expect(removeProject(dataDir, a, { deleteData: true }, failing)).rejects.toThrow(
      SecretsUnavailableError,
    )
    expect((await listProjects(dataDir)).map((p) => p.dir)).toEqual([a])
    await removeProject(dataDir, a, { deleteData: true }, k)
    expect(await exists(join(dataDir, 'projects', projectKey(a)))).toBe(false)
    expect(entries.has(projectKey(a))).toBe(false)
    expect(await listProjects(dataDir)).toEqual([])
  })
})
