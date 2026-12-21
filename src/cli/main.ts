#!/usr/bin/env node
import { spawn } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Command, CommanderError, InvalidArgumentError, Option } from 'commander'
import { exportProject } from '../core/export.js'
import { fileKeyring } from '../core/file-keyring.js'
import { systemKeyring } from '../core/system-keyring.js'
import { LOCALES, type Locale } from '../core/locales.js'
import { initProject, loadProject } from '../core/project-files.js'
import { exportReport } from '../core/report.js'
import { listRuns } from '../core/runs-history.js'
import { playwrightPaths, RUN_ID, runProject } from '../core/run.js'
import { fileStore } from '../core/store.js'
import { startAppMcp } from '../mcp/app-relay.js'
import { removeConnection, writeConnection } from '../mcp/connection.js'
import { startMcp } from '../mcp/server.js'
import { serveDemoSite } from '../server/demo-site.js'
import { startServer } from '../server/server.js'
import { describeError, formatLive, formatRun } from './format.js'
import { openBrowser } from './open-browser.js'

const lang = () =>
  new Option('--lang <locale>', 'language of step phrases and failure messages')
    .choices([...LOCALES])
    .default('en')

const { version } = JSON.parse(
  await readFile(new URL('../../package.json', import.meta.url), 'utf8'),
) as { version: string }
const program = new Command('allgreen')
  .description('No-code browser test plans, run with Playwright.')
  .version(version)
const dir = process.cwd()
/** Said before a filmed run of a project that reduces motion. */
const REDUCED_MOTION: Record<Locale, string> = {
  en: 'This project has "Reduce motion" on, in its settings: the videos will not show the animations.',
  fr: 'Ce projet a «\u00a0Réduire les animations\u00a0» activé, dans ses réglages\u00a0: les vidéos ne montreront pas les animations.',
  de: 'Bei diesem Projekt ist „Bewegung reduzieren“ in den Einstellungen aktiv: Die Videos werden die Animationen nicht zeigen.',
  es: 'Este proyecto tiene «Reducir el movimiento» activado en sus ajustes: los vídeos no mostrarán las animaciones.',
  it: 'Questo progetto ha «Riduci le animazioni» attivo nelle impostazioni: i video non mostreranno le animazioni.',
}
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
  .option('--every-step', 'take a screenshot after each step, kept in the run and its report')
  .addOption(
    new Option(
      '--film',
      'film each plan, played like a person (smooth scrolling, a mouse that moves, typing letter by letter)',
    ).conflicts('everyStep'),
  )
  .option('--no-pointer', 'with --film: do not draw the mouse pointer on the videos')
  .option(
    '--har',
    "keep each plan's network in a .har file, passed plans too (a failed plan always keeps it); it may hold what was typed, passwords too",
  )
  .action(
    async (
      names: string[],
      o: { lang: Locale; everyStep?: true; film?: true; pointer: boolean; har?: true },
    ) => {
      if (o.film && (await loadProject(dir)).project.conditions?.reducedMotion)
        process.stderr.write(`${REDUCED_MOTION[o.lang]}\n`)
      const result = await runProject(fileStore(dir), {
        plans: names.length ? names : undefined,
        locale: o.lang,
        ...(o.everyStep && { everyStep: true as const }),
        ...(o.film && { film: { pointer: o.pointer } }),
        ...(o.har && { har: true as const }),
        // where the run is, on the error output: the summary below stays alone on the standard one
        onLive: ({ line }) => {
          if (line && !(line.kind === 'step' && line.ms !== undefined))
            // a step that ended was printed when it started
            process.stderr.write(
              `${formatLive(line, o.lang, Boolean(process.stderr.isTTY && !process.env.NO_COLOR))}\n`,
            )
        },
      })
      const { plans } = await loadProject(dir)
      console.log(
        formatRun(result, plans, o.lang, Boolean(process.stdout.isTTY && !process.env.NO_COLOR)),
      )
      process.exitCode = result.summary.ok ? 0 : 1
    },
  )

program
  .command('report [run-id]')
  .description("write a run's report as a web page or a PDF (default: the latest finished run)")
  .addOption(lang())
  .option('--pdf', 'write a PDF instead of a web page')
  .option('--out <dir>', 'folder to write the report in (default: the current folder)')
  .option('--failures-only', 'detail only the plans that failed; the others stay in the summary')
  .action(
    async (
      id: string | undefined,
      o: { lang: Locale; pdf?: true; out?: string; failuresOnly?: true },
    ) => {
      const store = fileStore(dir)
      const runId = id ?? (await listRuns(store)).find((r) => r.status === 'done')?.id
      // exit 1 like a failed run: nothing to report on, not a broken setup
      if (!runId || !RUN_ID.test(runId)) {
        console.error(
          id
            ? `No such run: ${id}`
            : 'There is no finished run yet: run the plans first (allgreen run).',
        )
        process.exitCode = 1
        return
      }
      const { file } = await exportReport(store, runId, {
        format: o.pdf ? 'pdf' : 'html',
        locale: o.lang,
        to: resolve(o.out ?? dir),
        failuresOnly: o.failuresOnly === true,
      })
      console.log(file)
    },
  )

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
          { stdio: 'inherit', windowsHide: true },
        )
        child.on('error', reject)
        child.on('close', (code) => {
          process.exitCode = code === 0 ? 0 : 2
          resolve()
        })
      }),
  )

const port = () =>
  new Option('--port <n>', 'port to listen on (another free one if taken)').argParser((v) => {
    if (!/^\d+$/.test(v) || Number(v) > 65535) throw new InvalidArgumentError('Not a port number.')
    return Number(v)
  })
const uiDir = fileURLToPath(new URL('../ui/', import.meta.url))

/**
 * Closes `server` and exits on Ctrl-C, kill or a closed terminal (and, with `stdin`, when standard input ends: the
 * desktop shell that owns it is gone); a second trigger does not interrupt the close.
 */
function stopOnSignals(server: Awaited<ReturnType<typeof startServer>>, stdin = false) {
  let stopping = false
  const stop = () => {
    if (stopping) return
    stopping = true
    void server.close().finally(() => process.exit(0))
  }
  // SIGHUP: the terminal closed; a run in its own process group would not get it otherwise
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) process.once(signal, stop)
  if (stdin) {
    // the desktop shell must keep stdin piped open: a closed stdin stops the app at once
    process.stdin.on('end', stop).on('close', stop)
    process.stdin.resume()
  }
}

program
  .command('ui', { isDefault: true })
  .description('open the visual editor in the browser (the default command)')
  .addOption(port())
  .option('--no-open', 'do not open the browser')
  .action(async (o: { port?: number; open: boolean }) => {
    const server = await startServer({ dir, port: o.port, uiDir })
    console.log(`Allgreen is running at ${server.url}\nPress Ctrl-C to stop it.`)
    if (o.open) openBrowser(server.url)
    stopOnSignals(server)
  })

program
  .command('app', { hidden: true })
  .description(
    'serve the editor for the desktop app, with its project list in --data-dir; prints {"url","token"} as one ' +
      'JSON line on stdout; opens no browser unless --open (the app opens its own window)',
  )
  .requiredOption('--data-dir <dir>', "folder for the app's project list, runs and sessions")
  .addOption(port())
  .option('--open', 'also open the browser')
  .option('--no-open', 'do not open the browser (the default)')
  .addOption(
    new Option(
      '--dev-keyring',
      'keep secrets in a plain file instead of the system keychain',
    ).hideHelp(),
  )
  // stdout carries the one JSON line only: help and usage errors go to stderr
  .configureOutput({
    writeOut: (t) => process.stderr.write(t),
    writeErr: (t) => process.stderr.write(t),
  })
  .action(async (o: { dataDir: string; port?: number; open?: boolean; devKeyring?: boolean }) => {
    const dataDir = resolve(o.dataDir)
    await mkdir(dataDir, { recursive: true })
    let keyring
    if (o.devKeyring === true) {
      console.error('Allgreen development keyring: secrets are stored in a file')
      keyring = fileKeyring(dataDir)
    } else {
      try {
        keyring = await systemKeyring()
      } catch (e) {
        const { name, code } =
          e instanceof Error ? (e as NodeJS.ErrnoException) : { name: typeof e, code: undefined }
        // the message is left out: a keychain's own could quote a value
        console.error(
          code === 'ERR_MODULE_NOT_FOUND' || code === 'MODULE_NOT_FOUND'
            ? 'The system keychain is only available in the desktop app; use --dev-keyring for development.'
            : `Allgreen could not load the system keychain (${name}${code ? ` ${code}` : ''})`,
        )
        process.exit(2)
      }
    }
    const server = await startServer({
      // this very Node and script: the installed app's own, or the ones a debug build was given
      app: {
        dataDir,
        keyring,
        launch: { node: process.execPath, main: fileURLToPath(import.meta.url) },
      },
      port: o.port,
      uiDir,
    })
    // for `allgreen mcp --app`; written before the app learns the address, removed when the server stops
    // the AI's own token: the file opens the AI's route, not the whole app
    await writeConnection(dataDir, { url: new URL(server.url).origin, token: server.aiToken })
    process.stdout.write(`${JSON.stringify({ url: server.url, token: server.token })}\n`)
    if (o.open === true) openBrowser(server.url)
    const close = server.close
    server.close = () => close().finally(() => removeConnection(dataDir))
    stopOnSignals(server, true)
  })

program
  .command('mcp')
  .description('serve the project to an AI assistant over MCP (stdio)')
  .option('--app', 'serve the projects of the open desktop app instead (needs --data-dir)')
  .option('--data-dir <dir>', "the desktop app's data folder, as its Connect an AI page shows it")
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
  .action((o: { project: string[]; app?: boolean; dataDir?: string }) => {
    if (!o.app) return startMcp({ projects: o.project })
    if (!o.dataDir || o.project.length) {
      process.stderr.write(
        "Allgreen: --app needs --data-dir <dir> (see the app's Connect an AI page) and no --project.\n",
      )
      process.exitCode = 1
      return
    }
    return startAppMcp({ dataDir: resolve(o.dataDir) })
  })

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
        uiDir,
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
