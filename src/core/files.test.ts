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
    expect(spec).toContain(
      '.setInputFiles([join(test.info().project.testDir, "..", "files", "cv.pdf")])',
    )
  })
})

describe('file names Windows and macOS would not keep as typed', () => {
  it('are refused', () => {
    for (const bad of [
      'a:b',
      'C:x',
      'NUL',
      'con.txt',
      'COM1',
      'lpt9.log',
      'report.pdf.',
      'x ',
      'a<b',
      'a|b',
      'a?b',
      'a*b',
      'a"b',
      'a\u0001b',
      '.env',
    ])
      expect(PlanSchema.safeParse(upload([bad])).success, JSON.stringify(bad)).toBe(false)
    expect(
      PlanSchema.safeParse(upload(['console.log', 'nullable.txt', 'my cv (2).pdf'])).success,
    ).toBe(true)
  })

  it('a name that differs only by case is the file already kept', async () => {
    expect(await addProjectFile(dir, 'cv.pdf', Buffer.from('one'))).toBe('cv.pdf')
    expect(await addProjectFile(dir, 'CV.pdf', Buffer.from('one'))).toBe('cv.pdf')
    expect(await addProjectFile(dir, 'CV.pdf', Buffer.from('two'))).toBe('CV-2.pdf')
  })

  it('two files with the same name sent at once both get kept', async () => {
    const names = await Promise.all([
      addProjectFile(dir, 'a.txt', Buffer.from('1')),
      addProjectFile(dir, 'a.txt', Buffer.from('2')),
    ])
    expect(names.sort()).toEqual(['a-2.txt', 'a.txt'])
  })

  it('an export finds a file whose name holds # or %', async () => {
    const spec = compilePlan({
      isLoginPlan: false,
      plan: upload(['photo #1 100%.jpg']),
      locale: 'en',
      importFrom: '@playwright/test',
    })
    expect(spec).toContain('"files", "photo #1 100%.jpg")])')
    expect(spec).not.toContain('import.meta')
  })
})

describe('look references in an export', () => {
  it('come along for the exported plans only, every system’s', async () => {
    const look = (name: string): Plan => ({
      version: 1,
      name,
      steps: [{ action: 'expectPageLook', name: 'Home' }],
    })
    await writeFile(join(dir, 'allgreen', 'plans', 'a.json'), JSON.stringify(look('A')))
    await writeFile(join(dir, 'allgreen', 'plans', 'b.json'), JSON.stringify(look('B')))
    for (const plan of ['a', 'b'])
      for (const os of ['win32', 'linux']) {
        const d = join(dir, 'allgreen', 'references', `${plan}.spec`)
        await mkdir(d, { recursive: true })
        await writeFile(join(d, `Home-chromium__desktop-${os}.png`), 'png')
      }
    const out = await mkdtemp(join(tmpdir(), 'allgreen-export-'))
    await exportProject(dir, out, { plans: ['a'] })
    expect(existsSync(join(out, 'references', 'a.spec', 'Home-chromium__desktop-win32.png'))).toBe(
      true,
    )
    expect(existsSync(join(out, 'references', 'a.spec', 'Home-chromium__desktop-linux.png'))).toBe(
      true,
    )
    expect(existsSync(join(out, 'references', 'b.spec'))).toBe(false)
    expect(await readFile(join(out, 'playwright.config.ts'), 'utf8')).toContain(
      'snapshotPathTemplate: "./references/{testFileBaseName}/{arg}-{projectName}-{platform}{ext}"',
    )
    expect(await readFile(join(out, 'README.md'), 'utf8')).toContain('--update-snapshots')
  })
})
