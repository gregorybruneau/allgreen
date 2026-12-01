import { mkdtemp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { stat } from 'node:fs/promises'
import { writeFileAtomic } from './atomic.js'
import { initProject, loadProject, ProjectFileError } from './project-files.js'
import {
  createPlan,
  deletePlan,
  inspectProject,
  type PlanEntry,
  PlanNotFoundError,
  VersionConflictError,
  saveProject,
  savePlan,
  secretStatus,
  setSecret,
} from './project-write.js'
import { existsSync } from 'node:fs'
import { prepareRun } from './run.js'
import { fileStore, SecretsUnavailableError } from './store.js'

const ver = (p?: PlanEntry) => (p && 'version' in p ? p.version : undefined)
let dir: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
  await initProject(dir, { name: 'Shop', baseUrl: 'https://example.com' })
})
const plansDir = () => join(dir, 'allgreen/plans')
const read = (rel: string) => readFile(join(dir, 'allgreen', rel), 'utf8')
const fail = async (p: Promise<unknown>) => (await p.catch((e: unknown) => e)) as ProjectFileError

describe('writeFileAtomic', () => {
  it('writes the file and leaves no temp file', async () => {
    await writeFileAtomic(join(plansDir(), 'a.json'), 'x')
    expect(await read('plans/a.json')).toBe('x')
    expect((await readdir(plansDir())).filter((n) => n.endsWith('.tmp'))).toEqual([])
  })
  it('cleans up the temp file when the rename fails', async () => {
    await mkdir(join(plansDir(), 'dir.json'))
    await expect(writeFileAtomic(join(plansDir(), 'dir.json'), 'x')).rejects.toThrow()
    expect((await readdir(plansDir())).filter((n) => n.endsWith('.tmp'))).toEqual([])
  })
})

describe('inspectProject', () => {
  it('keeps valid plans next to a broken one', async () => {
    await writeFile(join(plansDir(), 'broken.json'), '{"version":1,"name":"B","steps":[]}')
    const { project, plans } = await inspectProject(dir)
    expect(project?.name).toBe('Shop')
    expect(plans.map((p) => p.slug)).toEqual(['broken', 'example'])
    expect('plan' in plans[1]!).toBe(true)
    const broken = plans[0]!
    expect('error' in broken && broken.error.issues[0]?.path).toBe('steps')
  })
  it('keeps a schema-valid project next to its cross-file problems, so it can be fixed in a form', async () => {
    const { project } = await inspectProject(dir)
    await writeFile(
      join(dir, 'allgreen/project.json'),
      JSON.stringify({ ...project, loginPlan: 'ghost', devices: ['Desktop', 'Nope'] }),
    )
    const i = await inspectProject(dir)
    expect(i.project?.devices).toEqual(['Desktop', 'Nope'])
    expect(i.projectError?.issues.map((x) => x.path)).toEqual(['loginPlan', 'devices.1'])
    expect(i.projectVersion).toBeDefined()
    await writeFile(join(dir, 'allgreen/project.json'), '{"version":1}')
    expect((await inspectProject(dir)).project).toBeNull() // fails the schema: nothing to edit
  })
  it('sync leftovers are not broken plans', async () => {
    const valid = await read('plans/example.json')
    await writeFile(join(plansDir(), 'checkout.json'), valid)
    await writeFile(join(plansDir(), 'checkout 2.json'), valid)
    await writeFile(join(plansDir(), "checkout (Greg's conflicted copy 2026-11-28).json"), valid)
    await writeFile(join(plansDir(), '.login.json.icloud'), 'x')
    await writeFile(join(plansDir(), 'checkout-2.json'), valid) // a plan's own name, not a copy
    await writeFile(join(plansDir(), 'checkout-GREGPC.json'), valid) // OneDrive
    await writeFile(join(plansDir(), 'add-to-cart.json'), valid)
    await writeFile(join(plansDir(), 'add-to-cart-GREG-PC.json'), valid) // OneDrive, hyphens on both sides
    const { plans } = await inspectProject(dir)
    expect(plans.filter((p) => 'leftover' in p)).toEqual([
      { slug: '.login.json.icloud', leftover: 'notDownloaded', of: 'login' },
      { slug: 'add-to-cart-GREG-PC', leftover: 'conflictCopy', of: 'add-to-cart' },
      {
        slug: "checkout (Greg's conflicted copy 2026-11-28)",
        leftover: 'conflictCopy',
        of: 'checkout',
      },
      { slug: 'checkout 2', leftover: 'conflictCopy', of: 'checkout' },
      { slug: 'checkout-GREGPC', leftover: 'conflictCopy', of: 'checkout' },
    ])
    expect(plans.filter((p) => 'error' in p)).toEqual([])
    expect(plans.filter((p) => 'plan' in p).map((p) => p.slug)).toEqual([
      'add-to-cart',
      'checkout',
      'checkout-2',
      'example',
    ])
  })
  it('a run ignores sync leftovers', async () => {
    const valid = await read('plans/example.json')
    await writeFile(join(plansDir(), 'checkout.json'), valid)
    await writeFile(join(plansDir(), 'checkout 2.json'), valid)
    await writeFile(join(plansDir(), 'checkout-GREGPC.json'), valid)
    await writeFile(join(plansDir(), '.checkout.json.icloud'), 'x')
    const { plans } = await prepareRun(fileStore(dir))
    expect(plans.map((p) => p.slug)).toEqual(['checkout', 'example'])
  })
  it('saveProject refuses a sync copy as the login plan', async () => {
    await writeFile(join(plansDir(), 'example 2.json'), await read('plans/example.json'))
    const { project, projectVersion } = await inspectProject(dir)
    await expect(
      saveProject(dir, { ...project, loginPlan: 'example 2' }, projectVersion!),
    ).rejects.toMatchObject({ issues: [{ path: 'loginPlan' }] })
  })
  it('reports no project without a folder', async () => {
    const empty = await mkdtemp(join(tmpdir(), 'allgreen-'))
    expect(await inspectProject(empty)).toEqual({ project: null, plans: [] })
  })
})

describe('plans', () => {
  it('createPlan slugs the name and avoids collisions', async () => {
    expect((await createPlan(dir, 'Checkout!')).slug).toBe('checkout')
    expect((await createPlan(dir, 'Checkout!')).slug).toBe('checkout-2')
    expect((await createPlan(dir, 'Paiement été')).slug).toBe('paiement-ete')
    expect((await loadProject(dir)).plans.map((p) => p.slug)).toContain('checkout-2')
  })
  it('savePlan rejects a stale version', async () => {
    const { plans } = await inspectProject(dir)
    const version = ver(plans[0])!
    const before = await read('plans/example.json')
    await writeFile(join(plansDir(), 'example.json'), before.replace('Home page', 'Hand edit'))
    const edited = await read('plans/example.json')
    const plan = { version: 1, name: 'Mine', steps: [{ action: 'goto', path: '/' }] }
    await expect(savePlan(dir, 'example', plan, version)).rejects.toBeInstanceOf(
      VersionConflictError,
    )
    expect(await read('plans/example.json')).toBe(edited)
  })
  it('savePlan writes valid plans and returns the new version', async () => {
    const { plans } = await inspectProject(dir)
    const plan = { version: 1, name: 'Mine', steps: [{ action: 'goto', path: '/' }] }
    const { version } = await savePlan(dir, 'example', plan, ver(plans[0])!)
    expect(ver((await inspectProject(dir)).plans[0])).toBe(version)
    expect(await read('plans/example.json')).toBe(`${JSON.stringify(plan, null, 2)}\n`)
  })
  it('savePlan with null refuses an existing plan', async () => {
    const before = await read('plans/example.json')
    const plan = { version: 1, name: 'Mine', steps: [{ action: 'goto', path: '/' }] }
    await expect(savePlan(dir, 'example', plan, null)).rejects.toBeInstanceOf(VersionConflictError)
    expect(await read('plans/example.json')).toBe(before)
  })
  it('savePlan with null creates the plan', async () => {
    const plan = { version: 1, name: 'New', steps: [{ action: 'goto', path: '/' }] }
    const { version } = await savePlan(dir, 'new-one', plan, null)
    expect(await read('plans/new-one.json')).toBe(`${JSON.stringify(plan, null, 2)}\n`)
    expect(ver((await inspectProject(dir)).plans.find((p) => p.slug === 'new-one'))).toBe(version)
    expect((await readdir(plansDir())).filter((n) => n.endsWith('.tmp'))).toEqual([])
    await expect(savePlan(dir, '../x', plan, null)).rejects.toBeInstanceOf(ProjectFileError)
  })
  it('savePlan rejects an invalid plan and bad slugs', async () => {
    const { plans } = await inspectProject(dir)
    const before = await read('plans/example.json')
    const err = await fail(
      savePlan(dir, 'example', { version: 1, name: 'X', steps: [] }, ver(plans[0])!),
    )
    expect(err).toBeInstanceOf(ProjectFileError)
    expect(err.issues[0]?.path).toBe('steps')
    expect(await read('plans/example.json')).toBe(before)
    const bad = await fail(savePlan(dir, '../x', {}, 'v'))
    expect(bad).toBeInstanceOf(ProjectFileError)
    expect(bad.issues).toEqual([
      { path: 'slug', message: 'Plan name "../x" must match [a-z0-9-]+' },
    ])
    expect(bad.message).not.toContain('x.json')
  })
  it('deletePlan refuses the login plan only', async () => {
    const { project, projectVersion } = await inspectProject(dir)
    await saveProject(dir, { ...project, loginPlan: 'example' }, projectVersion!)
    const err = await fail(deletePlan(dir, 'example'))
    expect(err).toBeInstanceOf(ProjectFileError)
    expect(err.issues[0]?.path).toBe('loginPlan')
    const { slug } = await createPlan(dir, 'Other')
    await deletePlan(dir, slug)
    expect(existsSync(join(plansDir(), `${slug}.json`))).toBe(false)
  })
})

describe('saveProject', () => {
  it('applies the device and login plan checks', async () => {
    const { project, projectVersion } = await inspectProject(dir)
    const devices = await fail(saveProject(dir, { ...project, devices: ['Nope'] }, projectVersion!))
    expect(devices.issues[0]?.path).toBe('devices.0')
    const login = await fail(saveProject(dir, { ...project, loginPlan: 'absent' }, projectVersion!))
    expect(login.issues[0]?.path).toBe('loginPlan')
  })
  it('saves a valid project and rejects a stale version', async () => {
    const { project, projectVersion } = await inspectProject(dir)
    const { version } = await saveProject(dir, { ...project, name: 'Shop 2' }, projectVersion!)
    expect((await inspectProject(dir)).projectVersion).toBe(version)
    await expect(saveProject(dir, project, projectVersion!)).rejects.toBeInstanceOf(
      VersionConflictError,
    )
  })
})

describe('secrets', () => {
  it('sets, reports and removes a value without ever returning it', async () => {
    await setSecret(fileStore(dir), 'PASSWORD', 'hunter2')
    const status = await secretStatus(fileStore(dir))
    expect(status).toEqual([{ name: 'PASSWORD', set: true }])
    expect(JSON.stringify(status)).not.toContain('hunter2')
    await setSecret(fileStore(dir), 'PASSWORD', '')
    expect(await secretStatus(fileStore(dir))).toEqual([])
  })
  it('lists referenced names that have no value', async () => {
    const { project, projectVersion } = await inspectProject(dir)
    await saveProject(
      dir,
      { ...project, basicAuth: { username: 'u', passwordSecret: 'PASSWORD' } },
      projectVersion!,
    )
    expect(await secretStatus(fileStore(dir))).toEqual([{ name: 'PASSWORD', set: false }])
  })
  it('shows every secret as not set over an unreadable entry, but still throws when the keychain is locked', async () => {
    const { project, projectVersion } = await inspectProject(dir)
    await saveProject(
      dir,
      { ...project, basicAuth: { username: 'u', passwordSecret: 'PASSWORD' } },
      projectVersion!,
    )
    const withLoad = (e: SecretsUnavailableError) => {
      const store = fileStore(dir)
      return { ...store, secrets: { ...store.secrets, load: () => Promise.reject(e) } }
    }
    expect(await secretStatus(withLoad(new SecretsUnavailableError('x', true)))).toEqual([
      { name: 'PASSWORD', set: false },
    ])
    await expect(secretStatus(withLoad(new SecretsUnavailableError('x')))).rejects.toBeInstanceOf(
      SecretsUnavailableError,
    )
  })
})

describe('hardening', () => {
  it('deletePlan still guards the login plan when the project has another issue', async () => {
    const { project } = await inspectProject(dir)
    await writeFile(
      join(dir, 'allgreen/project.json'),
      JSON.stringify({ ...project, loginPlan: 'example', devices: ['Nope'] }),
    )
    const err = await fail(deletePlan(dir, 'example'))
    expect(err).toBeInstanceOf(ProjectFileError)
    expect(existsSync(join(plansDir(), 'example.json'))).toBe(true)
  })
  it('setSecret rejects non-string values before touching the file', async () => {
    const before = await read('secrets.local.json')
    await expect(setSecret(fileStore(dir), 'PASSWORD', 42 as unknown as string)).rejects.toThrow()
    expect(await read('secrets.local.json')).toBe(before)
  })
  it('setSecret rejects a value with a control character (a secret is one line), file unchanged', async () => {
    const before = await read('secrets.local.json')
    for (const value of ['hun\u0000ter2', 'two\nlines', 'a\tb', 'zz\r']) {
      const err = await fail(setSecret(fileStore(dir), 'PASSWORD', value))
      expect(err).toBeInstanceOf(ProjectFileError)
      expect(err.issues.map((i) => i.path)).toEqual(['value'])
      expect(JSON.stringify(err.issues)).not.toContain(value.slice(0, 2))
    }
    expect(await read('secrets.local.json')).toBe(before)
  })
  it('secrets.local.json is private', async () => {
    if (process.platform === 'win32') return
    expect((await stat(join(dir, 'allgreen/secrets.local.json'))).mode & 0o777).toBe(0o600)
    await setSecret(fileStore(dir), 'PASSWORD', 'x')
    expect((await stat(join(dir, 'allgreen/secrets.local.json'))).mode & 0o777).toBe(0o600)
  })
  it('createPlan errors carry the target path and leave no temp file', async () => {
    const err = await fail(createPlan(dir, ''))
    expect(err).toBeInstanceOf(ProjectFileError)
    expect(err.file).toContain(join('allgreen', 'plans'))
    await createPlan(dir, 'Ok')
    expect((await readdir(plansDir())).filter((n) => n.endsWith('.tmp'))).toEqual([])
  })
  it('savePlan and deletePlan on a missing slug throw PlanNotFoundError', async () => {
    const plan = { version: 1, name: 'M', steps: [{ action: 'goto', path: '/' }] }
    await expect(savePlan(dir, 'nope', plan, 'v')).rejects.toBeInstanceOf(PlanNotFoundError)
    await expect(deletePlan(dir, 'nope')).rejects.toBeInstanceOf(PlanNotFoundError)
    await expect(deletePlan(dir, 'nope')).rejects.toMatchObject({ slugs: ['nope'] })
  })
})
