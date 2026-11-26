#!/usr/bin/env node
import { spawn } from 'node:child_process'
import { basename } from 'node:path'
import { Command, CommanderError, Option } from 'commander'
import { exportProject } from '../core/export.js'
import type { Locale } from '../core/phrases.js'
import { initProject, loadProject, ProjectLoadError } from '../core/project-files.js'
import { BrowsersMissingError, MissingSecretsError, playwrightPaths, runProject } from '../core/run.js'
import { formatRun } from './format.js'

const lang = () => new Option('--lang <locale>', 'language of step phrases and failure messages').choices(['en', 'fr']).default('en')

/** Message printed on stderr for an error; never a stack trace. */
function describe(e: unknown): string {
  if (e instanceof ProjectLoadError)
    return ['Invalid project files:', ...e.errors.flatMap((f) => f.issues.map((i) => `  ${f.file}${i.path ? ` (${i.path})` : ''}: ${i.message}`))].join('\n')
  if (e instanceof MissingSecretsError)
    return `Missing secrets: ${e.names.join(', ')}\nDefine them in allgreen/secrets.local.json, e.g. {"${e.names[0]}": "..."}`
  if (e instanceof BrowsersMissingError) return `Browsers not installed: ${e.browsers.join(', ')}\nRun: allgreen install-browsers`
  if ((e as NodeJS.ErrnoException).code === 'EEXIST') return 'allgreen/ already exists here; nothing was changed.'
  return (e instanceof Error ? e.message : String(e)).split('\n')[0] ?? 'Unknown error'
}

const program = new Command('allgreen').description('No-code browser test plans, run with Playwright.')
const dir = process.cwd()
// Commander would exit 1 on usage errors; throw instead so the catch below maps them to 2.
program.exitOverride().configureOutput({ writeErr: (t) => process.stderr.write(t) })

program
  .command('init')
  .description('create allgreen/ with an example plan')
  .option('--name <name>', 'project name', basename(dir))
  .option('--url <url>', 'base URL of the site to test', 'http://localhost:3000')
  .action(async (o: { name: string; url: string }) => {
    await initProject(dir, { name: o.name, baseUrl: o.url })
    console.log('Created allgreen/. Edit allgreen/plans/example.json, then run: allgreen run')
  })

program
  .command('run [plans...]')
  .description('run the plans (all, or the named ones) and print a summary; exit 1 if any failed')
  .addOption(lang())
  .action(async (names: string[], o: { lang: Locale }) => {
    const result = await runProject(dir, { plans: names.length ? names : undefined, locale: o.lang })
    const { plans } = await loadProject(dir)
    console.log(formatRun(result, plans, o.lang, Boolean(process.stdout.isTTY && !process.env.NO_COLOR)))
    process.exitCode = result.summary.ok ? 0 : 1
  })

program
  .command('export <outDir> [plans...]')
  .description('write the plans as standard Playwright tests')
  .addOption(lang())
  .action(async (outDir: string, names: string[], o: { lang: Locale }) => {
    const files = await exportProject(dir, outDir, { plans: names.length ? names : undefined, locale: o.lang })
    console.log(`Exported ${files.length} files to ${outDir}`)
  })

program
  .command('install-browsers')
  .description('download chromium, firefox and webkit for Allgreen')
  .action(
    () =>
      new Promise<void>((resolve, reject) => {
        const child = spawn(process.execPath, [playwrightPaths().cli, 'install', 'chromium', 'firefox', 'webkit'], { stdio: 'inherit' })
        child.on('error', reject)
        child.on('close', (code) => {
          process.exitCode = code === 0 ? 0 : 2
          resolve()
        })
      }),
  )

program.parseAsync().catch((e: unknown) => {
  if (e instanceof CommanderError && e.exitCode === 0) return // --help, --version
  // Commander already printed its own usage message.
  if (!(e instanceof CommanderError)) console.error(describe(e))
  process.exitCode = 2
})
