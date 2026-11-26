import { spawn } from 'node:child_process'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { JSONReport } from '@playwright/test/reporter'
import { compilePlan } from './compile.js'
import { compileConfig } from './config.js'
import type { Locale } from './phrases.js'
import { loadProject } from './project-files.js'
import { summarize, toCells, type RunResult } from './results.js'
import { loadSecrets, missingSecrets, redactSecrets, secretEnv, secretRefs } from './secrets.js'

export { BrowsersMissingError, type Cell, type CellStatus, type RunResult } from './results.js'

/** Plans reference secrets that `allgreen/secrets.local.json` does not define. */
export class MissingSecretsError extends Error {
  constructor(public readonly names: string[]) {
    super(`Missing secrets in allgreen/secrets.local.json: ${names.join(', ')}`)
    this.name = 'MissingSecretsError'
  }
}

/** Allgreen's own `@playwright/test`: the `file://` URL generated code imports and the CLI that runs it. */
export function playwrightPaths(): { importFrom: string; cli: string } {
  const entry = fileURLToPath(import.meta.resolve('@playwright/test'))
  return { importFrom: pathToFileURL(entry).href, cli: join(dirname(entry), 'cli.js') }
}

function runPlaywright(cli: string, config: string, env: Record<string, string>): Promise<{ output: string; signal: NodeJS.Signals | null }> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cli, 'test', '-c', config], { cwd: dirname(config), env: { ...process.env, ...env } })
    let output = ''
    child.stdout.on('data', (d: Buffer) => (output += d.toString()))
    child.stderr.on('data', (d: Buffer) => (output += d.toString()))
    child.on('error', reject)
    child.on('close', (_code, signal) => resolve({ output, signal }))
  })
}

/**
 * Runs the project's plans (all, or `opts.plans` plus the login plan) on its browser x device matrix,
 * writes `<dir>/.allgreen/runs/<id>/result.json` and returns it.
 */
export async function runProject(dir: string, opts: { plans?: string[]; locale?: Locale } = {}): Promise<RunResult> {
  const { project, plans: all } = await loadProject(dir)
  const unknown = (opts.plans ?? []).filter((p) => !all.some((a) => a.slug === p))
  if (unknown.length) throw new Error(`Unknown plan: ${unknown.join(', ')}`)
  const plans = all.filter((p) => !opts.plans || opts.plans.includes(p.slug) || p.slug === project.loginPlan)
  const secrets = await loadSecrets(dir)
  const missing = missingSecrets(secretRefs(project, plans.map((p) => p.plan)), secrets)
  if (missing.length) throw new MissingSecretsError(missing)

  const startedAt = new Date().toISOString()
  const id = startedAt.replace(/[:.]/g, '-')
  const runDir = join(dir, '.allgreen', 'runs', id)
  const generated = join(runDir, 'generated')
  const reportFile = join(runDir, 'report.json')
  const { importFrom, cli } = playwrightPaths()
  await mkdir(generated, { recursive: true })
  await writeFile(join(generated, 'package.json'), '{"type":"module"}\n')
  for (const { slug, plan } of plans)
    await writeFile(
      join(generated, `${slug}.spec.ts`),
      compilePlan({ isLoginPlan: slug === project.loginPlan, plan, locale: opts.locale ?? 'en', importFrom }),
    )
  const config = join(generated, 'playwright.config.ts')
  await writeFile(config, compileConfig({ project, testDir: generated, outputDir: runDir, importFrom, reportFile }))

  const { output, signal } = await runPlaywright(cli, config, secretEnv(secrets))
  let text: string | undefined
  try {
    text = await readFile(reportFile, 'utf8')
  } catch {
    // no report: reported below
  } finally {
    await rm(reportFile, { force: true }) // Playwright's report holds unredacted call logs (typed secret values)
  }
  if (signal) throw new Error(`Playwright was stopped by ${signal}:\n${redactSecrets(output, secrets)}`)
  if (text === undefined) throw new Error(`Playwright produced no report:\n${redactSecrets(output, secrets)}`)
  let report: JSONReport
  try {
    report = JSON.parse(text) as JSONReport
  } catch (e) {
    throw new Error(`Playwright's report is not valid JSON: ${redactSecrets(String(e), secrets)}`)
  }
  const { expected, unexpected, flaky, skipped } = report.stats
  if (report.errors.length && expected + unexpected + flaky + skipped === 0)
    throw new Error(redactSecrets(report.errors.map((e) => e.message).join('\n'), secrets))
  const cells = toCells({ report, project, slugs: plans.map((p) => p.slug), runDir, secrets })
  const result: RunResult = { version: 1, id, startedAt, finishedAt: new Date().toISOString(), projectName: project.name, cells, summary: summarize(cells) }
  await writeFile(join(runDir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`)
  return result
}
