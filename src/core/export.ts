import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { compilePlan } from './compile.js'
import { filesDir, filesUsed } from './files.js'
import { compileConfig } from './config.js'
import type { Locale } from './phrases.js'
import { loadProject, selectPlans } from './project-files.js'
import { secretRefs } from './secrets.js'

const readme = (names: string[]): string =>
  [
    '# Playwright tests exported by Allgreen',
    '',
    '## Install',
    '',
    '```sh',
    'npm i -D @playwright/test@1.65.1',
    'npx playwright install',
    '```',
    '',
    '## Run',
    '',
    '```sh',
    'npx playwright test',
    '```',
    '',
    ...(names.length
      ? [
          '## Environment variables',
          '',
          'Set these before running (values are not included in the export):',
          '',
          ...names.map((n) => `- \`ALLGREEN_${n}\``),
          '',
        ]
      : []),
    '## Note',
    '',
    'Playwright traces (kept on failure) may record typed values, secrets included.',
    '',
  ].join('\n')

/**
 * Writes the project's plans (all, or `opts.plans` plus the login plan) as standard Playwright Test files:
 * `playwright.config.ts`, `tests/<slug>.spec.ts`, a `README.md` and a `.gitignore`. Refuses a non-empty `outDir`.
 * Returns the written file paths.
 */
export async function exportProject(
  dir: string,
  outDir: string,
  opts: { plans?: string[]; locale?: Locale } = {},
): Promise<string[]> {
  const loaded = await loadProject(dir)
  const { project } = loaded
  const plans = selectPlans(loaded, opts.plans)
  if (
    (
      await readdir(outDir).catch((e: NodeJS.ErrnoException) =>
        e.code === 'ENOENT' ? [] : Promise.reject(e),
      )
    ).length
  )
    throw new Error(`Output directory is not empty: ${outDir}`)

  const importFrom = '@playwright/test'
  const files: [string, string][] = [
    [
      'playwright.config.ts',
      compileConfig({ project, testDir: './tests', outputDir: './test-results', importFrom }),
    ],
    ...plans.map(({ slug, plan }): [string, string] => [
      join('tests', `${slug}.spec.ts`),
      compilePlan({
        isLoginPlan: slug === project.loginPlan,
        plan,
        locale: opts.locale ?? 'en',
        importFrom,
      }),
    ]),
    [
      'README.md',
      readme(
        secretRefs(
          project,
          plans.map((p) => p.plan),
        ),
      ),
    ],
    ['.gitignore', 'test-results/\n'],
  ]
  await mkdir(join(outDir, 'tests'), { recursive: true })
  for (const [name, text] of files) await writeFile(join(outDir, name), text)
  // the files the plans upload, beside the tests that name them
  const used = filesUsed(plans.map((p) => p.plan))
  if (used.length) await mkdir(join(outDir, 'files'))
  for (const name of used) {
    await copyFile(join(filesDir(dir), name), join(outDir, 'files', name))
    files.push([join('files', name), ''])
  }
  return files.map(([name]) => join(outDir, name))
}
