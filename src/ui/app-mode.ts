import { ref } from 'vue'
import { api, ApiError, showProject, type AppOpen, type AppProject } from './api.js'
import { inspection, reloadProject } from './project.js'

/** In the desktop app, the project open (`null`: none); `undefined` when served by the CLI or not yet known. */
export const appState = ref<{ open: (AppOpen & { synced?: AppProject['synced'] }) | null }>()
/** True once the browsers are known to be installed (the first-launch screen is skipped from then on). */
export const browsersReady = ref(false)
/** Why the interface came back to "My projects" by itself, shown there. */
export const notice = ref('')

let loaded: Promise<void> | undefined
/** Learns once whether the server is the desktop app's (`GET /api/app`; 404 outside app mode). */
export function loadApp(): Promise<void> {
  return (loaded ??= api<{ open: AppOpen | null }>('GET', '/api/app').then(
    (r) => {
      appState.value = r
      showProject(r.open?.dir)
    },
    (e: unknown) => {
      if (!(e instanceof ApiError && e.status === 404)) throw e
    },
  ))
}

/** Takes an app answer `{ open }` in: forgets the previous project's pages, reads the new one's. */
export async function opened(open: AppOpen | null, synced?: AppProject['synced']): Promise<void> {
  appState.value = { open: open && { ...open, ...(synced && { synced }) } }
  showProject(open?.dir)
  inspection.value = undefined
  if (open) await reloadProject()
}

/** Opens a project of the list (`POST /api/app/open`), warned about first if a sync service keeps its folder. */
export async function openProject(dir: string): Promise<void> {
  const { open } = await api<{ open: AppOpen | null }>('POST', '/api/app/open', { dir })
  await enter(open)
}

/** Takes a project just opened in, with what the list knows of its folder's sync service. */
export async function enter(open: AppOpen | null): Promise<void> {
  const listed = await api<AppProject[]>('GET', '/api/app/projects').catch(() => [])
  await opened(open, listed.find((p) => p.dir === open?.dir)?.synced)
}

/** A project's name, or its folder's when it has none. */
export const projectLabel = (p: AppOpen) =>
  p.name ?? p.dir.split(/[\\/]/).filter(Boolean).pop() ?? p.dir

/** Projects by name, so a list never reorders itself between two looks. */
export const byName = <T extends AppOpen>(list: T[], locale: string): T[] =>
  [...list].sort((a, b) =>
    projectLabel(a).localeCompare(projectLabel(b), locale, { numeric: true }),
  )
