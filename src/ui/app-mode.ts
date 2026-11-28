import { ref } from 'vue'
import { api, ApiError, type AppOpen, type AppProject } from './api.js'
import { inspection, reloadProject } from './project.js'

/** In the desktop app, the project open (`null`: none); `undefined` when served by the CLI or not yet known. */
export const appState = ref<{ open: (AppOpen & { synced?: AppProject['synced'] }) | null }>()
/** Why the interface came back to "My projects" by itself, shown there. */
export const notice = ref('')

let loaded: Promise<void> | undefined
/** Learns once whether the server is the desktop app's (`GET /api/app`; 404 outside app mode). */
export function loadApp(): Promise<void> {
  return (loaded ??= api<{ open: AppOpen | null }>('GET', '/api/app').then(
    (r) => void (appState.value = r),
    (e: unknown) => {
      if (!(e instanceof ApiError && e.status === 404)) throw e
    },
  ))
}

/** Takes an app answer `{ open }` in: forgets the previous project's pages, reads the new one's. */
export async function opened(open: AppOpen | null, synced?: AppProject['synced']): Promise<void> {
  appState.value = { open: open && { ...open, ...(synced && { synced }) } }
  inspection.value = undefined
  if (open) await reloadProject()
}
