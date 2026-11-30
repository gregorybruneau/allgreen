import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  initProject,
  loadProject,
  PlanNotFoundError,
  ProjectLoadError,
  selectPlans,
} from './project-files.js'

let dir: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
})

const init = () => initProject(dir, { name: 'Shop', baseUrl: 'https://example.com' })
const write = async (rel: string, content: string) => {
  await mkdir(join(dir, 'allgreen/plans'), { recursive: true })
  await writeFile(join(dir, 'allgreen', rel), content)
}
const loadErrors = async () => {
  const err = await loadProject(dir).catch((e: unknown) => e)
  expect(err).toBeInstanceOf(ProjectLoadError)
  return (err as ProjectLoadError).errors
}

describe('project files', () => {
  it('names the first plan in the language the project was created in', async () => {
    await initProject(dir, { name: 'Boutique', baseUrl: 'https://example.com', locale: 'fr' })
    expect((await loadProject(dir)).plans[0]?.plan.name).toBe('La page d’accueil s’affiche')
  })

  it('round-trips initProject then loadProject', async () => {
    await init()
    const loaded = await loadProject(dir)
    expect(loaded.project.name).toBe('Shop')
    expect(loaded.project.browsers).toEqual(['chromium', 'firefox', 'webkit'])
    expect(loaded.project.devices).toEqual(['Desktop', 'iPhone 15'])
    expect(loaded.plans).toHaveLength(1)
    expect(loaded.plans[0]?.plan.steps).toEqual([
      { action: 'goto', path: '/' },
      { action: 'expectVisible', target: { by: 'role', role: 'heading', nth: 1 } },
    ])
    expect(await readFile(join(dir, 'allgreen/secrets.local.json'), 'utf8')).toBe('{}')
    expect(await readFile(join(dir, 'allgreen/.gitignore'), 'utf8')).toContain('secrets.local.json')
  })

  it('validates the project before creating anything', async () => {
    const sub = join(dir, 'sub')
    await expect(initProject(sub, { name: 'Shop', baseUrl: 'foo' })).rejects.toThrow(/baseUrl/)
    expect(existsSync(sub)).toBe(false)
  })

  it('refuses to init twice', async () => {
    await init()
    await expect(init()).rejects.toThrow()
  })

  it('invalid plan file names file and field', async () => {
    await init()
    await write('plans/broken.json', '{"version":1,"name":"x","steps":[{"action":"click"}]}')
    const errors = await loadErrors()
    expect(errors).toHaveLength(1)
    expect(errors[0]?.file.replaceAll('\\', '/').endsWith('plans/broken.json')).toBe(true)
    expect(errors[0]?.issues[0]?.path).toBe('steps.0.target')
  })

  it('reports an unknown key inside a target with a useful message', async () => {
    await init()
    await write(
      'plans/bad.json',
      '{"version":1,"name":"x","steps":[{"action":"click","target":{"by":"text","text":"a","oops":1}}]}',
    )
    const issue = (await loadErrors())[0]?.issues[0]
    expect(issue?.path).toMatch(/^steps\.0\.target/)
    expect(issue?.message).toContain('oops')
  })

  it('names the empty text of a nested area, as the interface does', async () => {
    await init()
    const target = {
      by: 'role',
      role: 'button',
      within: { by: 'role', role: 'region', within: { by: 'text', text: '' } },
    }
    await write(
      'plans/bad.json',
      JSON.stringify({ version: 1, name: 'x', steps: [{ action: 'click', target }] }),
    )
    expect((await loadErrors())[0]?.issues.map((i) => i.path)).toEqual([
      'steps.0.target.within.within.text',
    ])
  })

  it('names what is wrong when a target has a bad role', async () => {
    await init()
    await write(
      'plans/bad.json',
      '{"version":1,"name":"x","steps":[{"action":"click","target":{"by":"role","role":"bogus"}}]}',
    )
    const issue = (await loadErrors())[0]?.issues[0]
    expect(issue?.path).toBe('steps.0.target.role')
    expect(issue?.message).not.toBe('Invalid input')
  })

  it('names the file on broken JSON and collects every error', async () => {
    await init()
    await write('plans/broken.json', '{nope')
    await write('plans/Bad_Name.json', '{}')
    await write('plans/notes.txt', 'ignored')
    const errors = await loadErrors()
    expect(errors.map((e) => e.file.split(/[\\/]/).pop()).sort()).toEqual([
      'Bad_Name.json',
      'broken.json',
    ])
    const err = await loadProject(dir).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(ProjectLoadError)
    if (!(err instanceof ProjectLoadError)) return
    expect(err.message).toContain('broken.json')
    expect(err.message).toContain('Bad_Name.json')
  })

  it('sorts plans by slug, not by file name', async () => {
    await init()
    const ok = JSON.stringify({ version: 1, name: 'x', steps: [{ action: 'goto', path: '/' }] })
    await write('plans/a.json', ok)
    await write('plans/a-b.json', ok)
    expect((await loadProject(dir)).plans.map((p) => p.slug)).toEqual(['a', 'a-b', 'example'])
  })

  it('flags a loginPlan that matches no plan', async () => {
    await init()
    const p = JSON.parse(await readFile(join(dir, 'allgreen/project.json'), 'utf8')) as object
    await write('project.json', JSON.stringify({ ...p, loginPlan: 'nope' }))
    const errors = await loadErrors()
    expect(errors[0]?.file.endsWith('project.json')).toBe(true)
    expect(errors[0]?.issues[0]?.path).toBe('loginPlan')
  })

  it('flags a device unknown to Playwright at devices.<i>', async () => {
    await init()
    const p = JSON.parse(await readFile(join(dir, 'allgreen/project.json'), 'utf8')) as object
    await write('project.json', JSON.stringify({ ...p, devices: ['Desktop', 'Nope'] }))
    const errors = await loadErrors()
    expect(errors[0]?.file.endsWith('project.json')).toBe(true)
    expect(errors[0]?.issues).toEqual([{ path: 'devices.1', message: 'Unknown device name' }])
  })
})

describe('selectPlans', () => {
  it('names every unknown plan in one PlanNotFoundError', async () => {
    await init()
    const loaded = await loadProject(dir)
    expect(() => selectPlans(loaded, ['a', 'b'])).toThrow('No plans named "a", "b"')
    expect(() => selectPlans(loaded, ['a', 'b'])).toThrow(PlanNotFoundError)
    try {
      selectPlans(loaded, ['a'])
    } catch (e) {
      expect(e).toMatchObject({ slugs: ['a'], message: 'No plan named "a"' })
    }
  })
})
