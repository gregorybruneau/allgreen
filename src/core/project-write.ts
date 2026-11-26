import { createHash } from 'node:crypto'
import { readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { ZodType } from 'zod'
import { writeFileAtomic } from './atomic.js'
import { parseData, projectIssues, ProjectFileError, SLUG } from './project-files.js'
import {
  PlanSchema,
  ProjectSchema,
  SecretNameSchema,
  type Plan,
  type Project,
  type SecretName,
} from './schema.js'
import { loadSecrets, secretRefs } from './secrets.js'

/** The file changed on disk since the caller read it. */
export class PlanConflictError extends Error {
  constructor(public readonly file: string) {
    super(`${file} changed on disk since it was read`)
    this.name = 'PlanConflictError'
  }
}

/** A plan as inspected: its slug, version and either its content or why it is invalid. */
export type PlanEntry = { slug: string; version: string } & (
  { plan: Plan } | { error: ProjectFileError }
)

/** What `<dir>/allgreen/` holds. `project: null` without `projectError` means there is no project folder. */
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

function parseText<T>(file: string, text: string, schema: ZodType<T>): T {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch (e) {
    throw new ProjectFileError(file, [{ path: '', message: (e as Error).message }])
  }
  return parseData(file, data, schema)
}

async function planSlugs(dir: string): Promise<string[]> {
  const names = await readdir(join(root(dir), 'plans')).catch((e) => {
    if (missing(e)) return [] as string[]
    throw e
  })
  return names
    .filter((n) => n.endsWith('.json'))
    .map((n) => n.slice(0, -'.json'.length))
    .sort()
}

function checkSlug(dir: string, slug: string): string {
  const file = planFile(dir, slug)
  if (!SLUG.test(slug))
    throw new ProjectFileError(file, [{ path: '', message: 'Plan name must match [a-z0-9-]+' }])
  return file
}

/** Reads the project and every plan without failing on an invalid file: each carries its own error. */
export async function inspectProject(dir: string): Promise<ProjectInspection> {
  const slugs = await planSlugs(dir)
  const plans: PlanEntry[] = []
  for (const slug of slugs) {
    const file = planFile(dir, slug)
    const text = await readFile(file, 'utf8')
    const version = planVersion(text)
    try {
      checkSlug(dir, slug)
      plans.push({ slug, version, plan: parseText(file, text, PlanSchema) })
    } catch (e) {
      if (!(e instanceof ProjectFileError)) throw e
      plans.push({ slug, version, error: e })
    }
  }
  const file = projectFile(dir)
  let text: string
  try {
    text = await readFile(file, 'utf8')
  } catch (e) {
    if (missing(e)) return { project: null, plans }
    throw e
  }
  const projectVersion = planVersion(text)
  try {
    const project = parseText(file, text, ProjectSchema)
    const errors = projectIssues(file, project, slugs)
    if (errors.length) throw merge(file, errors)
    return { project, projectVersion, plans }
  } catch (e) {
    if (!(e instanceof ProjectFileError)) throw e
    return { project: null, projectError: e, projectVersion, plans }
  }
}

/** Creates `plans/<slug>.json` from `name` (slug suffixed `-2`, `-3`… when taken) with a single `goto /` step. */
export async function createPlan(
  dir: string,
  name: string,
): Promise<{ slug: string; version: string }> {
  const text = json(
    parseData('plan', { version: 1, name, steps: [{ action: 'goto', path: '/' }] }, PlanSchema),
  )
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+/, '')
      .slice(0, 60)
      .replace(/-+$/, '') || 'plan'
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`
    try {
      await writeFile(planFile(dir, slug), text, { flag: 'wx' }) // fails if taken, even under a race
      return { slug, version: planVersion(text) }
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e
    }
  }
}

async function writeVersioned(
  file: string,
  text: string,
  expected: string,
): Promise<{ version: string }> {
  if (planVersion(await readFile(file, 'utf8')) !== expected) throw new PlanConflictError(file)
  await writeFileAtomic(file, text)
  return { version: planVersion(text) }
}

/** Validates then overwrites an existing plan if its on-disk version is still `expectedVersion`. */
export async function savePlan(
  dir: string,
  slug: string,
  plan: unknown,
  expectedVersion: string,
): Promise<{ version: string }> {
  const file = checkSlug(dir, slug)
  return writeVersioned(file, json(parseData(file, plan, PlanSchema)), expectedVersion)
}

/** Deletes a plan; refuses the project's login plan. */
export async function deletePlan(dir: string, slug: string): Promise<void> {
  const file = checkSlug(dir, slug)
  const { project } = await inspectProject(dir)
  if (project?.loginPlan === slug)
    throw new ProjectFileError(projectFile(dir), [
      { path: 'loginPlan', message: `"${slug}" is the login plan and cannot be deleted` },
    ])
  await rm(file)
}

/** Validates then overwrites `project.json` (known devices, existing login plan) if its version is still `expectedVersion`. */
export async function saveProject(
  dir: string,
  project: unknown,
  expectedVersion: string,
): Promise<{ version: string }> {
  const file = projectFile(dir)
  const parsed = parseData(file, project, ProjectSchema)
  const errors = projectIssues(file, parsed, await planSlugs(dir))
  if (errors.length) throw merge(file, errors)
  return writeVersioned(file, json(parsed), expectedVersion)
}

/** Every secret name referenced by the valid plans or present in the file, and whether it has a value; never the values. */
export async function secretStatus(dir: string): Promise<{ name: SecretName; set: boolean }[]> {
  const { project, plans } = await inspectProject(dir)
  const values = await loadSecrets(dir)
  const refs = project
    ? secretRefs(
        project,
        plans.flatMap((p) => ('plan' in p ? [p.plan] : [])),
      )
    : []
  const names = [...new Set([...refs, ...Object.keys(values)])].sort() as SecretName[]
  return names.map((name) => ({ name, set: Object.hasOwn(values, name) }))
}

/** Stores a secret value in `secrets.local.json`; an empty value removes it. */
export async function setSecret(dir: string, name: SecretName, value: string): Promise<void> {
  SecretNameSchema.parse(name)
  const values = await loadSecrets(dir)
  if (value === '') delete values[name]
  else values[name] = value
  await writeFileAtomic(join(root(dir), 'secrets.local.json'), json(values))
}
