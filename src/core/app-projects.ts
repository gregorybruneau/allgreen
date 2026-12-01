import type { Locale } from './phrases.js'
import { mkdir, readFile, realpath, rename, rm, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { writeFileAtomic } from './atomic.js'
import { initProject } from './project-files.js'
import { inspectProject } from './project-write.js'
import { listRuns } from './runs-history.js'
import { projectKey, SecretsUnavailableError, type Keyring } from './store.js'
import { syncedFolder, type SyncEnv } from './synced.js'

/** A keychain call, its failure replaced by a fixed message: the keychain's own could quote a value. */
const keychain = <T>(call: () => Promise<T>, reason: string): Promise<T> =>
  call().catch(() => {
    throw new SecretsUnavailableError(reason)
  })

/** The project list refuses a change (not a project, already listed…); the message says why in plain words. */
export class AppProjectError extends Error {
  /** `reason`: why, for a front end to say in its own words; `path`: the file or folder refused. */
  constructor(
    readonly reason: 'badList' | 'notAProject' | 'notListed' | 'alreadyListed' | 'hasOwnData',
    readonly path: string,
    message: string,
  ) {
    super(message)
    this.name = 'AppProjectError'
  }
}

/** A project the app knows: `dir` is its real path. */
export type AppProject = { dir: string; name?: string; lastOpenedAt?: string }

export type ProjectListing = AppProject & {
  key: string
  status: 'ok' | 'missing'
  synced?: ReturnType<typeof syncedFolder>
  planCount?: number
  lastRun?: { id: string; ok: boolean }
}

const listFile = (dataDir: string) => join(dataDir, 'projects.json')
const dataFolder = (dataDir: string, dir: string) => join(dataDir, 'projects', projectKey(dir))
const hasProject = (dir: string) =>
  stat(join(dir, 'allgreen', 'project.json')).then(
    (s) => s.isFile(),
    () => false,
  )

async function readList(dataDir: string): Promise<AppProject[]> {
  let text: string
  try {
    text = await readFile(listFile(dataDir), 'utf8')
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw e
  }
  const data = (() => {
    try {
      return JSON.parse(text) as { projects?: unknown }
    } catch {
      return undefined
    }
  })()
  if (!Array.isArray(data?.projects))
    throw new AppProjectError(
      'badList',
      listFile(dataDir),
      `${listFile(dataDir)} is not a project list; fix or delete it`,
    )
  return (data.projects as AppProject[]).filter((p) => typeof p?.dir === 'string')
}

async function writeList(dataDir: string, projects: AppProject[]): Promise<void> {
  await mkdir(dataDir, { recursive: true })
  await writeFileAtomic(listFile(dataDir), `${JSON.stringify({ projects }, null, 2)}\n`)
}

/** The listed projects, most recently opened first; a project whose folder is gone or unreadable is `missing`, never an error. */
export async function listProjects(dataDir: string, env?: SyncEnv): Promise<ProjectListing[]> {
  const projects = await readList(dataDir)
  const listing = await Promise.all(
    projects.map(async (p): Promise<ProjectListing> => {
      const base = { ...p, key: projectKey(p.dir) }
      if (!(await hasProject(p.dir))) return { ...base, status: 'missing' }
      const synced = syncedFolder(p.dir, env)
      const inspected = await inspectProject(p.dir).catch(() => undefined)
      const planCount = inspected?.plans.filter((x) => !('leftover' in x)).length
      // the name its settings give now: it may have been renamed since it was listed
      const name = inspected?.project?.name ?? p.name
      const run = await listRuns({ runsDir: join(dataFolder(dataDir, p.dir), 'runs') })
        .then((runs) => runs.find((r) => r.ok !== undefined))
        .catch(() => undefined)
      return {
        ...base,
        ...(name && { name }),
        status: 'ok',
        ...(synced && { synced }),
        ...(planCount !== undefined && { planCount }),
        ...(run && { lastRun: { id: run.id, ok: run.ok! } }),
      }
    }),
  )
  return listing.sort((a, b) => (b.lastOpenedAt ?? '').localeCompare(a.lastOpenedAt ?? ''))
}

/**
 * Lists `dir` (or just stamps its `lastOpenedAt` when it is listed). With `create`, makes the project first, as
 * `allgreen init` does; without, the folder must already hold `allgreen/project.json`.
 */
export async function addProject(
  dataDir: string,
  dir: string,
  opts: { create?: { name: string; baseUrl: string; locale?: Locale } } = {},
): Promise<AppProject> {
  if (opts.create) await initProject(dir, { ...opts.create, secretsFile: false })
  else if (!(await hasProject(dir)))
    throw new AppProjectError(
      'notAProject',
      dir,
      `${dir} is not an Allgreen project: it has no allgreen/project.json`,
    )
  const real = await realpath(dir)
  const projects = await readList(dataDir)
  const lastOpenedAt = new Date().toISOString()
  const known = projects.find((p) => p.dir === real)
  const name = opts.create?.name ?? (await inspectProject(real)).project?.name ?? known?.name
  const entry: AppProject = { dir: real, ...(name && { name }), lastOpenedAt }
  await writeList(dataDir, [...projects.filter((p) => p !== known), entry])
  return entry
}

/** Moves a project's runs, sessions and secrets to `newDir`'s key and points the list at it; refuses if `newDir` already has data. */
export async function relocateProject(
  dataDir: string,
  oldDir: string,
  newDir: string,
  keyring: Keyring,
): Promise<void> {
  if (!(await hasProject(newDir)))
    throw new AppProjectError(
      'notAProject',
      newDir,
      `${newDir} is not an Allgreen project: it has no allgreen/project.json`,
    )
  const real = await realpath(newDir)
  const [from, to] = [projectKey(oldDir), projectKey(real)]
  const projects = await readList(dataDir)
  const entry = projects.find((p) => p.dir === oldDir)
  if (!entry) throw new AppProjectError('notListed', oldDir, `${oldDir} is not in the project list`)
  if (projects.some((p) => p.dir === real && p !== entry))
    throw new AppProjectError('alreadyListed', real, `${real} is already in the project list`)
  const [target, source] = [dataFolder(dataDir, real), dataFolder(dataDir, oldDir)]
  const secret = from === to ? undefined : await keychain(() => keyring.get(from), 'cannot be read')
  if (
    from !== to &&
    ((await stat(target).then(
      () => true,
      () => false,
    )) ||
      (await keychain(() => keyring.get(to), 'cannot be read')) !== undefined)
  )
    throw new AppProjectError('hasOwnData', real, `${real} already has runs or secrets of its own`)
  const entries = projects.filter((p) => p !== entry)
  const moved = { ...entry, dir: real, lastOpenedAt: new Date().toISOString() }
  if (from === to) return writeList(dataDir, [...entries, moved])
  // Any failure before the list is written leaves the old state whole: copy the secret, move the data, list, then
  // drop the old secret last (a failure there only leaves a harmless stale entry).
  if (secret !== undefined)
    await keychain(() => keyring.set(to, secret), "refused to move the project's secrets")
  try {
    await mkdir(dirname(target), { recursive: true })
    await rename(source, target).catch((e: NodeJS.ErrnoException) => {
      if (e.code !== 'ENOENT') throw e // no runs yet
    })
  } catch (e) {
    if (secret !== undefined) await keyring.delete(to).catch(() => {})
    throw e
  }
  try {
    await writeList(dataDir, [...entries, moved])
  } catch (e) {
    await rename(target, source).catch(() => {})
    if (secret !== undefined) await keyring.delete(to).catch(() => {})
    throw e
  }
  if (secret !== undefined) await keyring.delete(from).catch(() => {})
}

/** Takes `dir` off the list; its runs, sessions and keychain entry go too only with `deleteData`. */
export async function removeProject(
  dataDir: string,
  dir: string,
  opts: { deleteData: boolean },
  keyring: Keyring,
): Promise<void> {
  const projects = await readList(dataDir)
  // the data first, the list last: a failure leaves the project listed, so removing it again retries
  if (opts.deleteData) {
    await keychain(() => keyring.delete(projectKey(dir)), "refused to delete the project's secrets")
    await rm(dataFolder(dataDir, dir), { recursive: true, force: true })
  }
  await writeList(
    dataDir,
    projects.filter((p) => p.dir !== dir),
  )
}
