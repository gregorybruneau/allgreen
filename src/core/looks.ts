import { copyFile, mkdir, readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { projectId, setupProjectId } from './config.js'
import type { DeviceName } from './devices.js'
import { referencesDir } from './files.js'
import { loadProject } from './project-files.js'
import type { Cell } from './results.js'
import { readRun } from './runs-history.js'
import type { BrowserName } from './schema.js'
import type { ProjectStore } from './store.js'

/** A look could not be accepted: `notFound` (no such image in the run), `referenceNewer` (changed since). */
export class LookError extends Error {
  constructor(
    readonly code: 'notFound' | 'referenceNewer',
    message: string,
  ) {
    super(message)
    this.name = 'LookError'
  }
}

/** Playwright's file-name form of a text: ASCII punctuation and spaces become `-`. */
const asFileName = (s: string) =>
  s.replace(/[\x00-\x2C\x2E-\x2F\x3A-\x40\x5B-\x60\x7B-\x7F]+/g, '-')

/** The reference of a look in a cell, on this system, as the run's `snapshotPathTemplate` names it. */
function referencePath(
  dir: string,
  cell: Cell,
  name: string,
  loginPlan: string | undefined,
): string {
  const id = (cell.plan === loginPlan ? setupProjectId : projectId)(
    cell.browser,
    cell.device as DeviceName,
  )
  return join(
    referencesDir(dir),
    `${cell.plan}.spec`,
    `${name}-${asFileName(id)}-${process.platform}.png`,
  )
}

type Where = { plan: string; browser: BrowserName; device: string }

/**
 * Makes the image a run obtained for look `name` in a cell the reference of that look, browser, device and system.
 * Refused when the run has no such image, or when the reference changed after the run started (a newer one).
 */
export async function acceptLook(
  store: ProjectStore,
  runId: string,
  where: Where,
  name: string,
): Promise<void> {
  const run = await readRun(store, runId)
  const cell = run.cells.find(
    (c) => c.plan === where.plan && c.browser === where.browser && c.device === where.device,
  )
  const look = cell?.failure?.look
  if (!cell || !look || look.name !== name)
    throw new LookError(
      'notFound',
      'This run has no new look of that name for this browser and device',
    )
  const { project } = await loadProject(store.dir)
  await replaceReference(store, runId, run.startedAt, cell, look, project.loginPlan)
}

/**
 * Accepts every look of a run that changed (or changed size), leaving those whose reference is newer than the run
 * (accepted one by one meanwhile, or by a later run); returns how many it accepted.
 */
export async function acceptAllLooks(store: ProjectStore, runId: string): Promise<number> {
  const run = await readRun(store, runId)
  const { project } = await loadProject(store.dir)
  let n = 0
  for (const cell of run.cells) {
    const look = cell.failure?.look
    if (!look || (cell.failure?.code !== 'lookChanged' && cell.failure?.code !== 'lookSize'))
      continue
    try {
      await replaceReference(store, runId, run.startedAt, cell, look, project.loginPlan)
      n++
    } catch (e) {
      if (!(e instanceof LookError)) throw e
    }
  }
  return n
}

async function replaceReference(
  store: ProjectStore,
  runId: string,
  startedAt: string,
  cell: Cell,
  look: NonNullable<NonNullable<Cell['failure']>['look']>,
  loginPlan: string | undefined,
): Promise<void> {
  const target = referencePath(store.dir, cell, look.name, loginPlan)
  const obtained = join(store.runsDir, runId, look.actual)
  const current = await stat(target).catch(() => undefined)
  // accepted already (one by one, then all): nothing to do
  if (current && (await readFile(target)).equals(await readFile(obtained))) return
  if (current && current.mtime > new Date(startedAt))
    throw new LookError('referenceNewer', 'A newer reference exists: run the plan again')
  await mkdir(join(target, '..'), { recursive: true })
  await copyFile(obtained, target)
}
