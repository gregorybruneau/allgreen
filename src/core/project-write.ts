import { createHash, randomBytes } from 'node:crypto'
import { link, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { z } from 'zod'
import { writeFileAtomic } from './atomic.js'
import {
  parseData,
  parseText,
  PlanNotFoundError,
  planSlugs,
  projectIssues,
  ProjectFileError,
  SLUG,
} from './project-files.js'
import { PlanSchema, ProjectSchema, type Plan, type Project, type SecretName } from './schema.js'
import { secretRefs } from './secrets.js'
import type { ProjectStore } from './store.js'

export { PlanNotFoundError }

/** A plan or project file changed on disk since the caller read it. */
export class VersionConflictError extends Error {
  constructor(public readonly file: string) {
    super(`${file} changed on disk since it was read`)
    this.name = 'VersionConflictError'
  }
}

/** A plan as inspected: its slug, version and either its content or why it is invalid. */
export type PlanEntry =
  | ({ slug: string; version: string } & ({ plan: Plan } | { error: ProjectFileError }))
  | LeftoverEntry

/**
 * A file a sync service left in `plans/`, not a broken plan: `slug` is its file name without `.json` (the whole name
 * for `notDownloaded`), `of` the plan it copies or stands for.
 */
export type LeftoverEntry = {
  slug: string
  leftover: 'conflictCopy' | 'notDownloaded'
  of: string
}

/**
 * What `<dir>/allgreen/` holds. `project: null` without `projectError` means there is no project folder; a
 * `project` with a `projectError` passed the schema but has cross-file problems (unknown device, missing login plan).
 */
export type ProjectInspection = {
  project: Project | null
  projectError?: ProjectFileError
  projectVersion?: string
  plans: PlanEntry[]
}

const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`
const root = (dir: string) => join(dir, 'allgreen')
const planFile = (dir: string, slug: string) => join(root(dir), 'plans', `${slug}.json`)
const projectFile = (dir: string) => join(root(dir), 'project.json')
const missing = (e: unknown) => (e as NodeJS.ErrnoException).code === 'ENOENT'
const merge = (file: string, errors: ProjectFileError[]) =>
  new ProjectFileError(
    file,
    errors.flatMap((e) => e.issues),
  )

/** Fingerprint of a file's text: the first 16 hex characters of its sha256. */
export function planVersion(text: string): string {
  return createHash('sha256').update(text).digest('hex').slice(0, 16)
}

/** The file of plan `slug`, given by a front end; a bad slug names itself, never a path it would resolve to. */
function checkSlug(dir: string, slug: string): string {
  if (!SLUG.test(slug))
    throw new ProjectFileError(join(root(dir), 'plans'), [
      { path: 'slug', message: `Plan name "${slug}" must match [a-z0-9-]+` },
    ])
  return planFile(dir, slug)
}

// iCloud " 2", Dropbox " (… conflicted copy …)", OneDrive "-COMPUTER-NAME"
const COPY_SUFFIXES = [/ \d+$/, / \(.*conflicted copy.*\)$/, /-[A-Za-z0-9-]+$/]

/** The plan `name` is a sync copy of, if `name` is not itself a valid plan name and minus a suffix is one of `slugs`. */
function copyOf(name: string, slugs: string[]): string | undefined {
  if (SLUG.test(name)) return undefined // a plan's own name, e.g. "checkout-2"
  return COPY_SUFFIXES.map((re) => name.replace(re, '')).find(
    (s) => s !== name && slugs.includes(s),
  )
}

/** Reads the project and every plan without failing on an invalid file: each carries its own error. */
export async function inspectProject(dir: string): Promise<ProjectInspection> {
  const files = await planSlugs(dir)
  const slugs = files.filter((s) => !copyOf(s, files))
  const plans: PlanEntry[] = []
  for (const slug of files) {
    const of = copyOf(slug, files)
    if (of) {
      plans.push({ slug, leftover: 'conflictCopy', of })
      continue
    }
    const file = planFile(dir, slug)
    const text = await readFile(file, 'utf8')
    const version = planVersion(text)
    try {
      if (!SLUG.test(slug))
        throw new ProjectFileError(file, [
          { path: '', message: 'Plan file name must match [a-z0-9-]+.json' },
        ])
      plans.push({ slug, version, plan: parseText(file, text, PlanSchema) })
    } catch (e) {
      if (!(e instanceof ProjectFileError)) throw e
      plans.push({ slug, version, error: e })
    }
  }
  const names = await readdir(join(root(dir), 'plans')).catch(() => [] as string[])
  for (const n of names) {
    const of = /^\.(.+)\.json\.icloud$/.exec(n)?.[1]
    if (of) plans.push({ slug: n, leftover: 'notDownloaded', of })
  }
  plans.sort((a, b) => (a.slug < b.slug ? -1 : 1))
  const file = projectFile(dir)
  let text: string
  try {
    text = await readFile(file, 'utf8')
  } catch (e) {
    if (missing(e)) return { project: null, plans }
    throw e
  }
  const projectVersion = planVersion(text)
  let project: Project
  try {
    project = parseText(file, text, ProjectSchema)
  } catch (e) {
    if (!(e instanceof ProjectFileError)) throw e
    return { project: null, projectError: e, projectVersion, plans }
  }
  const errors = projectIssues(file, project, slugs)
  return {
    project,
    ...(errors.length && { projectError: merge(file, errors) }),
    projectVersion,
    plans,
  }
}

/** Creates `plans/<slug>.json` from `name` (slug suffixed `-2`, `-3`… when taken) with a single `goto /` step. */
export async function createPlan(
  dir: string,
  name: string,
): Promise<{ slug: string; version: string }> {
  const base =
    name
      .normalize('NFD')
      .replace(/\p{M}/gu, '') // "été" -> "ete", not a dropped letter
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+/, '')
      .slice(0, 60)
      .replace(/-+$/, '') || 'plan'
  const text = json(
    parseData(
      planFile(dir, base),
      { version: 1, name, steps: [{ action: 'goto', path: '/' }] },
      PlanSchema,
    ),
  )
  const tmp = join(root(dir), 'plans', `.${base}.${randomBytes(6).toString('hex')}.tmp`)
  await writeFile(tmp, text)
  try {
    for (let n = 1; ; n++) {
      const slug = n === 1 ? base : `${base}-${n}`
      try {
        await link(tmp, planFile(dir, slug)) // all-or-nothing and fails if taken, even under a race
        return { slug, version: planVersion(text) }
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e
      }
    }
  } finally {
    await rm(tmp, { force: true })
  }
}

async function writeVersioned(
  file: string,
  text: string,
  expected: string,
): Promise<{ version: string }> {
  // shortcut: the read -> write gap is a race between two writers in one process; add a per-file lock if the UI and MCP ever share a process.
  if (planVersion(await readFile(file, 'utf8')) !== expected) throw new VersionConflictError(file)
  await writeFileAtomic(file, text)
  return { version: planVersion(text) }
}

/**
 * Validates then overwrites an existing plan if its on-disk version is still `expectedVersion`; with `null`, creates it
 * and refuses ({@link VersionConflictError}) if it exists.
 */
export async function savePlan(
  dir: string,
  slug: string,
  plan: unknown,
  expectedVersion: string | null,
): Promise<{ version: string }> {
  const file = checkSlug(dir, slug)
  const text = json(parseData(file, plan, PlanSchema))
  if (expectedVersion === null) {
    const tmp = join(root(dir), 'plans', `.${slug}.${randomBytes(6).toString('hex')}.tmp`)
    await writeFile(tmp, text)
    try {
      await link(tmp, file) // all-or-nothing and fails if taken, even under a race
    } catch (e) {
      throw (e as NodeJS.ErrnoException).code === 'EEXIST' ? new VersionConflictError(file) : e
    } finally {
      await rm(tmp, { force: true })
    }
    return { version: planVersion(text) }
  }
  return writeVersioned(file, text, expectedVersion).catch((e) => {
    throw missing(e) ? new PlanNotFoundError([slug]) : e
  })
}

/** Deletes a plan; refuses the project's login plan. */
export async function deletePlan(dir: string, slug: string): Promise<void> {
  const file = checkSlug(dir, slug)
  // Read loginPlan from the raw file: any other issue in project.json must not disable the guard.
  const raw = await readFile(projectFile(dir), 'utf8').catch((e) => {
    if (missing(e)) return undefined
    throw e
  })
  if (raw !== undefined) {
    const { loginPlan } = parseText(
      projectFile(dir),
      raw,
      z.object({ loginPlan: z.unknown().optional() }).loose(),
    )
    if (loginPlan === slug)
      throw new ProjectFileError(projectFile(dir), [
        { path: 'loginPlan', message: `"${slug}" is the login plan and cannot be deleted` },
      ])
  }
  await rm(file).catch((e) => {
    throw missing(e) ? new PlanNotFoundError([slug]) : e
  })
}

/** Validates then overwrites `project.json` (known devices, existing login plan) if its version is still `expectedVersion`. */
export async function saveProject(
  dir: string,
  project: unknown,
  expectedVersion: string,
): Promise<{ version: string }> {
  const file = projectFile(dir)
  const parsed = parseData(file, project, ProjectSchema)
  const files = await planSlugs(dir)
  // a sync copy ("checkout 2") is not a plan the login can point at
  const errors = projectIssues(
    file,
    parsed,
    files.filter((s) => !copyOf(s, files)),
  )
  if (errors.length) throw merge(file, errors)
  return writeVersioned(file, json(parsed), expectedVersion)
}

/** Every secret name referenced by the valid plans or present in the store, and whether it has a value; never the values. */
export async function secretStatus(
  store: ProjectStore,
): Promise<{ name: SecretName; set: boolean }[]> {
  const { project, plans } = await inspectProject(store.dir)
  const values = await store.secrets.load()
  const refs = project
    ? secretRefs(
        project,
        plans.flatMap((p) => ('plan' in p ? [p.plan] : [])),
      )
    : []
  const names = [...new Set([...refs, ...Object.keys(values)])].sort() as SecretName[]
  return names.map((name) => ({ name, set: Object.hasOwn(values, name) }))
}

/** Stores a secret value (one line, no control character) in the project's store; an empty value removes it. */
export function setSecret(store: ProjectStore, name: SecretName, value: string): Promise<void> {
  return store.secrets.set(name, value)
}
