import type { ChildProcess } from 'node:child_process'
import { realpath } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import type { Page } from '@playwright/test'
import type { Locale } from '../core/locales.js'
import { createRecorder } from '../core/recorder.js'
import { killTree } from '../core/run.js'
import { runRegistry } from '../core/run-registry.js'
import { browserStatus, installBrowsers, type BrowserTools } from '../core/browsers.js'
import { appStore, fileStore, type Keyring, type ProjectStore } from '../core/store.js'
import type { SyncEnv } from '../core/synced.js'
import { appEvents, type AppEvent } from './app-events.js'
import { revealInFolder } from './reveal.js'
import { latestRelease, type Release } from '../core/updates.js'
import { describeHttp, handleApi, type Ctx, type State } from './routes.js'
import { isAllowed, newToken } from './security.js'
import { serveUi } from './static.js'

/** The longest closing waits for runs to stop. */
const CLOSE_WAIT_MS = 5000

const listen = (server: Server, port: number) =>
  new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () => {
      server.off('error', reject)
      resolve()
    })
  })

/**
 * Serves the JSON API over the project in `dir` and the built UI in `uiDir`, on 127.0.0.1 only. Port 4747 by default,
 * any free port if taken. Runs and secrets go through `store` (default: the CLI's files in `dir`). `url` carries the session token the UI needs. `recorder.headless` hides the recording
 * browser; `recordingPage()` is its page (tests drive it). `close()` also closes that browser, stops a run in progress and a browsers install, and kills the trace viewers.
 *
 * With `app` instead of `dir`, the server starts with no project open and serves `/api/app…` to list and open
 * projects, one at a time, each with its {@link appStore} in `app.dataDir` and `app.keyring`.
 */
export async function startServer(
  opts: {
    port?: number
    uiDir: string
    recorder?: { headless: boolean }
  } & (
    | { dir: string; store?: ProjectStore }
    | {
        app: {
          dataDir: string
          keyring: Keyring
          syncEnv?: SyncEnv
          browsers?: BrowserTools
          /** How to run this Allgreen again (`allgreen mcp --app`), for the Connect an AI page. */
          launch?: { node: string; main: string }
          /** How long the assistant waits for the window to show a page (tests shorten it). */
          showWaitMs?: number
          /** Opens the file manager on a run's file (tests stand in another). */
          reveal?: (file: string, folder?: boolean) => void
          /** Where a run's file the user downloads is saved (tests stand in another): their Downloads folder. */
          downloads?: string
          /** The latest published version (tests stand in another: they never ask GitHub). */
          latest?: () => Promise<Release | undefined>
        }
      }
  ),
): Promise<{
  url: string
  token: string
  /** For the AI relay only: it opens the AI's route, nothing else. */
  aiToken: string
  recordingPage(): Page | undefined
  /** Tells the app's window (app mode; nothing otherwise). */
  emit(e: AppEvent): void
  /** The window's language as it last said (app mode; `en` otherwise). */
  locale(): Locale
  close(): Promise<void>
}> {
  const viewers = new Set<ChildProcess>()
  const events = appEvents()
  const context = (store: ProjectStore, name?: string, app?: true): Ctx => ({
    dir: store.dir,
    viewers,
    ...(app && {
      app,
      reveal: ('app' in opts && opts.app.reveal) || revealInFolder,
      downloads: ('app' in opts && opts.app.downloads) || join(homedir(), 'Downloads'),
    }),
    ...(name && { name }),
    store,
    runs: runRegistry(
      store,
      async (e) => (await describeHttp(store, e)).body,
      // a run started by the assistant ends: the window showing it reloads
      app && (() => events.emit({ type: 'changed', dir: store.dir })),
    ),
    recording: { recorder: createRecorder(opts.recorder) },
  })
  let state: State
  const contexts = new Map<string, Ctx>()
  if ('app' in opts) {
    const {
      dataDir,
      keyring,
      syncEnv,
      browsers = { status: browserStatus, install: installBrowsers },
      launch,
      showWaitMs,
      latest = latestRelease,
    } = opts.app
    state = {
      app: {
        dataDir,
        keyring,
        syncEnv,
        browsers,
        install: { running: false },
        contexts,
        live(dir, name) {
          let ctx = contexts.get(dir)
          if (!ctx) contexts.set(dir, (ctx = context(appStore(dir, dataDir, keyring), name, true)))
          else if (name) ctx.name = name
          return ctx
        },
        queue: Promise.resolve(),
        events,
        locale: 'en',
        latest,
        ...(launch && { launch }),
        ...(showWaitMs !== undefined && { showWaitMs }),
      },
    }
  } else {
    // Real path once: Playwright reports real paths, so a symlinked dir (macOS /var) would leave them unstripped in errors
    state = { project: context(opts.store ?? fileStore(await realpath(opts.dir))) }
  }
  const token = newToken()
  const aiToken = newToken()
  let port = 0
  const server = createServer((req, res) => {
    res.setHeader('x-content-type-options', 'nosniff')
    const done = (e?: unknown) => {
      if (e === undefined) return
      console.error(`Allgreen server error (${e instanceof Error ? e.name : typeof e})`) // no message: could hold a secret
      if (!res.headersSent) res.writeHead(500)
      res.end()
    }
    try {
      const { pathname } = new URL(req.url ?? '/', 'http://x')
      if (pathname.startsWith('/api/')) res.setHeader('cache-control', 'no-store') // refusals included
      if (!isAllowed(req, port, token, aiToken)) {
        res.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ error: 'forbidden', message: 'Forbidden' }))
        return
      }
      const handled = pathname.startsWith('/api/')
        ? handleApi(state, req, res, pathname)
        : serveUi(res, opts.uiDir, pathname)
      handled.then(() => done(), done)
    } catch (e) {
      done(e) // a malformed request URL
    }
  })
  try {
    await listen(server, opts.port ?? 4747)
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'EADDRINUSE') throw e
    await listen(server, 0)
  }
  port = (server.address() as AddressInfo).port
  return {
    url: `http://127.0.0.1:${port}/?token=${token}`,
    token,
    aiToken,
    recordingPage: () => state.project?.recording.recorder.page(),
    emit: (e) => events.emit(e),
    locale: () => state.app?.locale ?? 'en',
    close: async () => {
      for (const v of viewers) killTree(v)
      state.app?.install.stop?.abort()
      // their Playwright runs in their own process groups: Ctrl-C would not reach them
      // stopped for good before closing: a run still starting must not write after the app is gone
      // …within reason: a Playwright that never closes must not keep the app from quitting
      await Promise.race([
        Promise.all(
          [...(state.app ? contexts.values() : [state.project])].map((ctx) => ctx?.runs.abort()),
        ),
        new Promise((resolve) => setTimeout(resolve, CLOSE_WAIT_MS).unref()),
      ])
      await state.project?.recording.recorder.close()
      await new Promise<void>((resolve, reject) => {
        server.close((e) => (e ? reject(e) : resolve()))
        server.closeAllConnections()
      })
    },
  }
}
