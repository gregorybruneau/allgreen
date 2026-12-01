import { existsSync } from 'node:fs'
import { copyFile, cp, mkdir, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { compilePlan } from './compile.js'
import { filesDir, filesUsed, referencesDir, referenceTemplate } from './files.js'
import { compileConfig } from './config.js'
import type { Locale } from './phrases.js'
import { loadProject, selectPlans } from './project-files.js'
import { secretRefs } from './secrets.js'

const readme = (names: string[], looks: boolean): string =>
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
    ...(looks
      ? [
          'Look checks compare with the references in `references/`, one per browser, device and system.',
          'On a system with none yet (a Linux CI runner, say), create them once, then keep them:',
          '',
          '```sh',
          'npx playwright test --update-snapshots',
          '```',
          '',
        ]
      : []),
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
      compileConfig({
        project,
        testDir: './tests',
        outputDir: './test-results',
        importFrom,
        snapshotPathTemplate: referenceTemplate('./references'),
      }),
    ],
    ...plans.map(({ slug, plan }): [string, string] => [
      join('tests', `${slug}.spec.ts`),
      compilePlan({
        isLoginPlan: slug === project.loginPlan,
        plan,
        ...(project.banners && { banners: project.banners }),
        ...(project.pageErrors && { pageErrors: true as const }),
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
        plans.some(({ plan }) =>
          plan.steps.some((s) => s.action === 'expectLook' || s.action === 'expectPageLook'),
        ),
      ),
    ],
    ['.gitignore', 'test-results/\n'],
  ]
  await mkdir(join(outDir, 'tests'), { recursive: true })
  for (const [name, text] of files) await writeFile(join(outDir, name), text)
  // the files the plans upload, beside the tests that name them
  // the look references of the exported plans, every system's
  for (const { slug } of plans) {
    const from = join(referencesDir(dir), `${slug}.spec`)
    if (existsSync(from))
      await cp(from, join(outDir, 'references', `${slug}.spec`), { recursive: true })
  }
  const used = filesUsed(plans.map((p) => p.plan))
  if (used.length) await mkdir(join(outDir, 'files'))
  for (const name of used) {
    await copyFile(join(filesDir(dir), name), join(outDir, 'files', name))
    files.push([join('files', name), ''])
  }
  return files.map(([name]) => join(outDir, name))
}
