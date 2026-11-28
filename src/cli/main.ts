#!/usr/bin/env node
import { spawn } from 'node:child_process'
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Command, CommanderError, InvalidArgumentError, Option } from 'commander'
import { exportProject } from '../core/export.js'
import type { Locale } from '../core/phrases.js'
import { initProject, loadProject } from '../core/project-files.js'
import { playwrightPaths, runProject } from '../core/run.js'
import { fileStore } from '../core/store.js'
import { startMcp } from '../mcp/server.js'
import { serveDemoSite } from '../server/demo-site.js'
import { startServer } from '../server/server.js'
import { describeError, formatRun } from './format.js'
import { openBrowser } from './open-browser.js'

const lang = () =>
  new Option('--lang <locale>', 'language of step phrases and failure messages')
    .choices(['en', 'fr'])
    .default('en')

const { version } = JSON.parse(
  await readFile(new URL('../../package.json', import.meta.url), 'utf8'),
) as { version: string }
const program = new Command('allgreen')
  .description('No-code browser test plans, run with Playwright.')
  .version(version)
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
    const result = await runProject(fileStore(dir), {
      plans: names.length ? names : undefined,
      locale: o.lang,
    })
    const { plans } = await loadProject(dir)
    console.log(
      formatRun(result, plans, o.lang, Boolean(process.stdout.isTTY && !process.env.NO_COLOR)),
    )
    process.exitCode = result.summary.ok ? 0 : 1
  })

program
  .command('export <outDir> [plans...]')
  .description('write the plans as standard Playwright tests')
  .addOption(lang())
  .action(async (outDir: string, names: string[], o: { lang: Locale }) => {
    const files = await exportProject(dir, outDir, {
      plans: names.length ? names : undefined,
      locale: o.lang,
    })
    console.log(`Exported ${files.length} files to ${outDir}`)
  })

program
  .command('install-browsers')
  .description('download chromium, firefox and webkit for Allgreen')
  .action(
    () =>
      new Promise<void>((resolve, reject) => {
        const child = spawn(
          process.execPath,
          [playwrightPaths().cli, 'install', 'chromium', 'firefox', 'webkit'],
          { stdio: 'inherit' },
        )
        child.on('error', reject)
        child.on('close', (code) => {
          process.exitCode = code === 0 ? 0 : 2
          resolve()
        })
      }),
  )

program
  .command('ui', { isDefault: true })
  .description('open the visual editor in the browser (the default command)')
  .option('--port <n>', 'port to listen on (another free one if taken)', (v) => {
    if (!/^\d+$/.test(v) || Number(v) > 65535) throw new InvalidArgumentError('Not a port number.')
    return Number(v)
  })
  .option('--no-open', 'do not open the browser')
  .action(async (o: { port?: number; open: boolean }) => {
    const server = await startServer({
      dir,
      port: o.port,
      uiDir: fileURLToPath(new URL('../ui/', import.meta.url)),
    })
    console.log(`Allgreen is running at ${server.url}\nPress Ctrl-C to stop it.`)
    if (o.open) openBrowser(server.url)
    let stopping = false
    const stop = () => {
      if (stopping) return
      stopping = true
      void server.close().finally(() => process.exit(0))
    }
    // SIGHUP: the terminal closed; a run in its own process group would not get it otherwise
    for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) process.once(signal, stop)
  })

program
  .command('mcp')
  .description('serve the project to an AI assistant over MCP (stdio)')
  .option(
    '--project <dir>',
    'project folder the assistant may use (repeatable; default: the current folder)',
    (v: string, all: string[]) => [...all, v],
    [] as string[],
  )
  // stdout carries JSON-RPC only: help goes to stderr
  .configureOutput({
    writeOut: (t) => process.stderr.write(t),
    writeErr: (t) => process.stderr.write(t),
  })
  .action((o: { project: string[] }) => startMcp({ projects: o.project }))

program
  .command('demo')
  .description('try Allgreen on a temporary demo project and a local demo site')
  .option('--no-open', 'do not open the browser')
  .action(async (o: { open: boolean }) => {
    const root = await mkdtemp(join(tmpdir(), 'allgreen-demo-'))
    const demo = fileURLToPath(new URL('../../demo/allgreen/', import.meta.url))
    let site: Awaited<ReturnType<typeof serveDemoSite>> | undefined
    let server: Awaited<ReturnType<typeof startServer>> | undefined
    let stopping = false
    const stop = async (code: number) => {
      if (stopping) return // a second Ctrl-C must not interrupt the cleanup
      stopping = true
      console.error('Stopping…')
      await Promise.allSettled([site?.close(), server?.close()])
      await rm(root, { recursive: true, force: true }).catch(() =>
        console.error(`Could not delete the demo copy: remove ${root} yourself.`),
      )
      process.exit(code)
    }
    for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const)
      process.on(signal, () => void stop(0))
    try {
      site = await serveDemoSite()
      const copy = join(root, 'allgreen')
      await cp(demo, copy, { recursive: true, filter: (s) => !s.endsWith('secrets.local.json') })
      await writeFile(
        join(copy, 'secrets.local.json'),
        await readFile(join(copy, 'secrets.example.json')),
        { mode: 0o600 },
      )
      const file = join(copy, 'project.json')
      const project = JSON.parse(await readFile(file, 'utf8')) as object
      await writeFile(file, JSON.stringify({ ...project, baseUrl: site.url }, null, 2))
      server = await startServer({
        dir: root,
        uiDir: fileURLToPath(new URL('../ui/', import.meta.url)),
      })
    } catch (e) {
      console.error(describeError(e))
      return void (await stop(2))
    }
    console.log(
      `Allgreen demo is running at ${server.url}\nDemo site: ${site.url}\n` +
        `This is a demo copy in ${root}; it is deleted when you stop (Ctrl-C).`,
    )
    if (o.open) openBrowser(server.url)
  })

program.parseAsync().catch((e: unknown) => {
  if (e instanceof CommanderError && e.exitCode === 0) return // --help, --version
  // Commander already printed its own usage message.
  if (!(e instanceof CommanderError)) console.error(describeError(e))
  process.exitCode = 2
})
