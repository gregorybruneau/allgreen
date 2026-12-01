import { realpath } from 'node:fs/promises'
import { addProject, listProjects } from '../core/app-projects.js'
import { inspectProject } from '../core/project-write.js'
import type { Tool } from '../mcp/protocol.js'
import { appMcpTools } from '../mcp/tools/app-tools.js'
import type { State } from './routes.js'

type AppState = State & { app: NonNullable<State['app']> }

const cache = new WeakMap<object, Tool[]>()

/**
 * The assistant's tools over the app's projects (one set per server): a folder is reachable only once it is in the
 * app's list, and works on the same live project as the window. `serial` runs a change of the list after the others.
 */
export function appTools(
  state: AppState,
  serial: (change: () => Promise<void>) => Promise<void>,
): Tool[] {
  const known = cache.get(state.app)
  if (known) return known
  const { app } = state
  const listed = async () =>
    (await listProjects(app.dataDir, app.syncEnv)).filter((p) => p.status === 'ok')
  const tools = appMcpTools({
    list: async () =>
      Promise.all(
        (await listed()).map(async (p) => ({
          dir: p.dir,
          ...(p.name && { name: p.name }),
          ...(await inspectProject(p.dir).then(
            (i) => (i.project ? { baseUrl: i.project.baseUrl } : {}),
            () => ({}),
          )),
          shown: state.project?.dir === p.dir,
        })),
      ),
    async resolve(path) {
      const list = await listed()
      const real = path === undefined ? undefined : await realpath(path).catch(() => undefined)
      const entry =
        path === undefined
          ? list.length === 1
            ? list[0]
            : undefined
          : list.find((p) => p.dir === real)
      return entry && app.live(entry.dir, entry.name)
    },
    async add(dir, create) {
      let entry: Awaited<ReturnType<typeof addProject>> | undefined
      await serial(async () => {
        entry = await addProject(app.dataDir, dir, { ...(create && { create }) })
      })
      app.events.emit({ type: 'projects' })
      return entry as Awaited<ReturnType<typeof addProject>>
    },
    show: (dir, path) => app.events.show(dir, path, app.showWaitMs),
    changed: (dir) => app.events.emit({ type: 'changed', dir }),
    locale: () => app.locale,
    ...(app.syncEnv?.home && { home: app.syncEnv.home }),
  })
  cache.set(state.app, tools)
  return tools
}
