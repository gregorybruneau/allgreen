import type { Locale } from './locales.js'

/** The first plan of a new project, in its language. */
const HOME_PLAN: Record<Locale, string> = {
  en: 'Home page loads',
  fr: 'La page d’accueil s’affiche',
  de: 'Die Startseite wird geladen',
  es: 'La página de inicio se carga',
  it: 'La pagina iniziale si carica',
}
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { ZodType } from 'zod'
import { isDeviceName } from './devices.js'
import { PlanSchema, ProjectSchema, zodIssues, type Plan, type Project } from './schema.js'

/** A project loaded from disk. Plans are sorted by slug. */
export type LoadedProject = { dir: string; project: Project; plans: { slug: string; plan: Plan }[] }

/** One invalid project file, with the offending fields. */
export class ProjectFileError extends Error {
  constructor(
    public readonly file: string,
    public readonly issues: { path: string; message: string }[],
  ) {
    super(
      `${file}: ${issues.map((i) => (i.path ? `${i.path}: ${i.message}` : i.message)).join('; ')}`,
    )
    this.name = 'ProjectFileError'
  }
}

/** No plan has these slugs. */
export class PlanNotFoundError extends Error {
  constructor(public readonly slugs: string[]) {
    super(`No plan${slugs.length > 1 ? 's' : ''} named ${slugs.map((s) => `"${s}"`).join(', ')}`)
    this.name = 'PlanNotFoundError'
  }
}

/** Every invalid file of a project, collected in one error. */
export class ProjectLoadError extends Error {
  constructor(public readonly errors: ProjectFileError[]) {
    super(errors.map((e) => e.message).join('\n'))
    this.name = 'ProjectLoadError'
  }
}

/** The plans a run or export covers: all, or the `wanted` slugs plus the login plan; throws on an unknown slug. */
export function selectPlans(
  { project, plans }: LoadedProject,
  wanted?: string[],
): LoadedProject['plans'] {
  const unknown = (wanted ?? []).filter((p) => !plans.some((a) => a.slug === p))
  if (unknown.length) throw new PlanNotFoundError(unknown)
  return plans.filter((p) => !wanted || wanted.includes(p.slug) || p.slug === project.loginPlan)
}

/** Plan file names (without `.json`) must match this. */
export const SLUG = /^[a-z0-9-]+$/

/** Validates `data` for `file`; throws a {@link ProjectFileError} listing the offending fields. */
export function parseData<T>(file: string, data: unknown, schema: ZodType<T>): T {
  const r = schema.safeParse(data)
  if (r.success) return r.data
  throw new ProjectFileError(file, zodIssues(r.error))
}

/** Parses and validates JSON `text` for `file`; a syntax error is a {@link ProjectFileError} too. */
export function parseText<T>(file: string, text: string, schema: ZodType<T>): T {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch (e) {
    throw new ProjectFileError(file, [
      { path: '', message: e instanceof Error ? e.message : String(e) },
    ])
  }
  return parseData(file, data, schema)
}

/** Reads and validates one JSON file. */
export async function readJson<T>(file: string, schema: ZodType<T>): Promise<T> {
  let text: string
  try {
    text = await readFile(file, 'utf8')
  } catch (e) {
    throw new ProjectFileError(file, [
      { path: '', message: e instanceof Error ? e.message : String(e) },
    ])
  }
  return parseText(file, text, schema)
}

/** Sorted plan slugs (file names without `.json`) under `<dir>/allgreen/plans`; none when the folder is missing. */
export async function planSlugs(dir: string): Promise<string[]> {
  const names = await readdir(join(dir, 'allgreen', 'plans')).catch((e: NodeJS.ErrnoException) => {
    if (e.code === 'ENOENT') return [] as string[]
    throw e
  })
  return names
    .filter((n) => n.endsWith('.json'))
    .map((n) => n.slice(0, -'.json'.length))
    .sort()
}

// iCloud " 2", Dropbox " (… conflicted copy …)"; OneDrive "-COMPUTER-NAME" is tried at each hyphen below
const COPY_SUFFIXES = [/ \d+$/, / \(.*conflicted copy.*\)$/]

/** The plan `name` is a sync copy of, if `name` is not itself a valid plan name and minus a suffix is one of `slugs`. */
export function copyOf(name: string, slugs: string[]): string | undefined {
  if (SLUG.test(name)) return undefined // a plan's own name, e.g. "checkout-2"
  const cuts = COPY_SUFFIXES.map((re) => name.replace(re, ''))
  // the plan's name may hold hyphens too ("add-to-cart-GREGPC"): cut at each one, from the right
  for (let i = name.lastIndexOf('-'); i > 0; i = name.lastIndexOf('-', i - 1))
    if (/^-[A-Za-z0-9-]+$/.test(name.slice(i))) cuts.push(name.slice(0, i))
  return cuts.find((s) => s !== name && slugs.includes(s))
}

/** Cross-file checks on a valid project: the login plan exists and device names are known. */
export function projectIssues(file: string, project: Project, slugs: string[]): ProjectFileError[] {
  const errors: ProjectFileError[] = []
  if (project.loginPlan && !slugs.includes(project.loginPlan))
    errors.push(
      new ProjectFileError(file, [
        { path: 'loginPlan', message: `No plan named "${project.loginPlan}"` },
      ]),
    )
  project.devices.forEach((d, i) => {
    if (!isDeviceName(d))
      errors.push(
        new ProjectFileError(file, [{ path: `devices.${i}`, message: 'Unknown device name' }]),
      )
  })
  return errors
}

/** Reads `<dir>/allgreen/project.json` and `plans/*.json`; throws one {@link ProjectLoadError} listing every invalid file. */
export async function loadProject(dir: string): Promise<LoadedProject> {
  const root = join(dir, 'allgreen')
  const errors: ProjectFileError[] = []
  const collect = async <T>(file: string, schema: ZodType<T>): Promise<T | undefined> => {
    try {
      return await readJson(file, schema)
    } catch (e) {
      if (!(e instanceof ProjectFileError)) throw e
      errors.push(e)
    }
  }

  const project = await collect(join(root, 'project.json'), ProjectSchema)
  const files = await planSlugs(dir)
  const slugs = files.filter((s) => !copyOf(s, files)) // sync copies are not plans; inspectProject shows them
  const plans: LoadedProject['plans'] = []
  for (const slug of slugs) {
    const file = join(root, 'plans', `${slug}.json`)
    if (!SLUG.test(slug)) {
      errors.push(
        new ProjectFileError(file, [
          { path: '', message: 'Plan file name must match [a-z0-9-]+.json' },
        ]),
      )
      continue
    }
    const plan = await collect(file, PlanSchema)
    if (plan) plans.push({ slug, plan })
  }
  if (project) errors.push(...projectIssues(join(root, 'project.json'), project, slugs))
  if (errors.length || !project) throw new ProjectLoadError(errors)
  return { dir, project, plans }
}

/** Validates the project, then creates `<dir>/allgreen/` with a project file, an example plan, empty secrets and a `.gitignore` (both left out with `secretsFile: false`); rejects if it already exists. */
export async function initProject(
  dir: string,
  opts: { name: string; baseUrl: string; secretsFile?: boolean; locale?: Locale },
): Promise<void> {
  const parsed = ProjectSchema.safeParse({
    version: 1,
    name: opts.name,
    baseUrl: opts.baseUrl,
    browsers: ['chromium', 'firefox', 'webkit'],
    devices: ['Desktop', 'iPhone 15'],
  })
  if (!parsed.success)
    throw new ProjectFileError(
      join(dir, 'allgreen', 'project.json'),
      parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    )
  const project = parsed.data
  // "The page shows a heading": fails on a blank or broken page, passes on most sites.
  const plan: Plan = {
    version: 1,
    name: HOME_PLAN[opts.locale ?? 'en'],
    steps: [
      { action: 'goto', path: '/' },
      { action: 'expectVisible', target: { by: 'role', role: 'heading', nth: 1 } },
    ],
  }
  const root = join(dir, 'allgreen')
  await mkdir(dir, { recursive: true })
  await mkdir(root) // throws EEXIST if already initialised
  await mkdir(join(root, 'plans'))
  const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`
  await writeFile(join(root, 'project.json'), json(project))
  await writeFile(join(root, 'plans', 'example.json'), json(plan))
  if (opts.secretsFile === false) return // the app keeps secrets in the system keychain
  await writeFile(join(root, 'secrets.local.json'), '{}', { mode: 0o600 })
  await writeFile(join(root, '.gitignore'), 'secrets.local.json\n')
}
