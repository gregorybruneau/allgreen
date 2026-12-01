import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { FileNameSchema, type Plan } from './schema.js'

/** Where a project keeps the files its plans upload. */
export const filesDir = (dir: string): string => join(dir, 'allgreen', 'files')

/** The files a project keeps, by name. */
export async function listProjectFiles(dir: string): Promise<string[]> {
  const names = await readdir(filesDir(dir), { withFileTypes: true }).catch(
    (e: NodeJS.ErrnoException) => (e.code === 'ENOENT' ? [] : Promise.reject(e)),
  )
  return names
    .filter((d) => d.isFile() && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort()
}

/**
 * Keeps `data` in the project as `name`, and returns the name it is kept under: the same one when that file already
 * holds the same content, `name-2.ext` (and so on) when another file has that name.
 */
export async function addProjectFile(dir: string, name: string, data: Buffer): Promise<string> {
  FileNameSchema.parse(name)
  await mkdir(filesDir(dir), { recursive: true })
  const ext = extname(name)
  const stem = name.slice(0, name.length - ext.length)
  // the names kept, by their lower case: Windows and macOS see CV.pdf and cv.pdf as one file
  const kept = new Map((await listProjectFiles(dir)).map((n) => [n.toLowerCase(), n]))
  for (let i = 1; ; i++) {
    const candidate = i === 1 ? name : `${stem}-${i}${ext}`
    const onDisk = kept.get(candidate.toLowerCase())
    if (onDisk) {
      const existing = await readFile(join(filesDir(dir), onDisk)).catch(() => undefined)
      if (existing?.equals(data)) return onDisk
      continue
    }
    try {
      await writeFile(join(filesDir(dir), candidate), data, { flag: 'wx' })
      return candidate
    } catch (e) {
      // another upload took this name meanwhile: the next one
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e
      const existing = await readFile(join(filesDir(dir), candidate)).catch(() => undefined)
      if (existing?.equals(data)) return candidate
    }
  }
}

/** The files the plans upload, each once. */
export const filesUsed = (plans: Plan[]): string[] => [
  ...new Set(plans.flatMap((p) => p.steps.flatMap((s) => (s.action === 'upload' ? s.files : [])))),
]

/** Where a project keeps its look references: one folder per plan (`<slug>.spec`), one image per look × browser × device × system. */
export const referencesDir = (dir: string): string => join(dir, 'allgreen', 'references')

/** Playwright's path of a reference, from the references folder `root` ('/' as written, on every system). */
export const referenceTemplate = (root: string): string =>
  `${root.split('\\').join('/')}/{testFileBaseName}/{arg}-{projectName}-{platform}{ext}`
