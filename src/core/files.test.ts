import { existsSync } from 'node:fs'
import { mkdtemp, readFile, writeFile, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { compilePlan } from './compile.js'
import { exportProject } from './export.js'
import { addProjectFile, listProjectFiles } from './files.js'
import { initProject } from './project-files.js'
import { MissingFilesError, prepareRun } from './run.js'
import { PlanSchema, type Plan } from './schema.js'
import { fileStore } from './store.js'

const upload = (files: string[]): Plan => ({
  version: 1,
  name: 'Apply',
  steps: [{ action: 'upload', target: { by: 'label', text: 'CV' }, files }],
})

let dir: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'allgreen-files-'))
  await initProject(dir, { name: 'Shop', baseUrl: 'https://example.com' })
})

describe('a file to upload', () => {
  it('is named, never a path', () => {
    for (const bad of ['', '../cv.pdf', '/etc/passwd', 'a/b.pdf', 'a\\b.pdf', '..', '.'])
      expect(PlanSchema.safeParse(upload([bad])).success, bad).toBe(false)
    expect(PlanSchema.safeParse(upload(['cv.pdf', 'photo 1.png'])).success).toBe(true)
    expect(PlanSchema.safeParse(upload([])).success).toBe(false)
  })

  it('is kept in the project, the same file once, another one beside it', async () => {
    expect(await addProjectFile(dir, 'cv.pdf', Buffer.from('one'))).toBe('cv.pdf')
    expect(await addProjectFile(dir, 'cv.pdf', Buffer.from('one'))).toBe('cv.pdf')
    expect(await addProjectFile(dir, 'cv.pdf', Buffer.from('two'))).toBe('cv-2.pdf')
    expect(await readFile(join(dir, 'allgreen', 'files', 'cv-2.pdf'), 'utf8')).toBe('two')
    expect(await listProjectFiles(dir)).toEqual(['cv-2.pdf', 'cv.pdf'])
    await expect(addProjectFile(dir, '../x', Buffer.from('x'))).rejects.toThrow()
  })

  it('missing from the project stops the run before it starts, by name', async () => {
    await writeFile(
      join(dir, 'allgreen', 'plans', 'apply.json'),
      JSON.stringify(upload(['cv.pdf'])),
    )
    const e = await prepareRun(fileStore(dir), ['apply']).catch((e: unknown) => e)
    expect(e).toBeInstanceOf(MissingFilesError)
    expect((e as MissingFilesError).names).toEqual(['cv.pdf'])
    await addProjectFile(dir, 'cv.pdf', Buffer.from('x'))
    await expect(prepareRun(fileStore(dir), ['apply'])).resolves.toBeDefined()
  })

  it('compiles to the project file on a run, and beside the tests in an export', async () => {
    const run = compilePlan({
      isLoginPlan: false,
      plan: upload(['cv.pdf']),
      locale: 'en',
      importFrom: '@playwright/test',
      filesDir: '/p/allgreen/files',
    })
    expect(run).toContain(
      `.setInputFiles([${JSON.stringify(join('/p/allgreen/files', 'cv.pdf'))}])`,
    )
    await mkdir(join(dir, 'allgreen', 'files'), { recursive: true })
    await addProjectFile(dir, 'cv.pdf', Buffer.from('x'))
    await writeFile(
      join(dir, 'allgreen', 'plans', 'apply.json'),
      JSON.stringify(upload(['cv.pdf'])),
    )
    const out = await mkdtemp(join(tmpdir(), 'allgreen-export-'))
    await exportProject(dir, out, { plans: ['apply'] })
    expect(existsSync(join(out, 'files', 'cv.pdf'))).toBe(true)
    const spec = await readFile(join(out, 'tests', 'apply.spec.ts'), 'utf8')
    expect(spec).toContain('import { fileURLToPath } from "node:url"')
    expect(spec).toContain('fileURLToPath(new URL("../files/cv.pdf", import.meta.url))')
  })
})
