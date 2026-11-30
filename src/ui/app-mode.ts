import { ref } from 'vue'
import { isNavigationFailure, NavigationFailureType, type Router } from 'vue-router'
import { api, ApiError, showProject, type AppOpen, type AppProject } from './api.js'
import { errorText, type Translate } from './errors.js'
import { inspection, reloadProject } from './project.js'

/** In the desktop app, the project open (`null`: none); `undefined` when served by the CLI or not yet known. */
export const appState = ref<{ open: (AppOpen & { synced?: AppProject['synced'] }) | null }>()
/** The app's own pages: shown whether a project is open or not. */
export const APP_PAGES = ['/projects', '/browsers', '/assistant']
/** True once the browsers are known to be installed (the first-launch screen is skipped from then on). */
export const browsersReady = ref(false)
/** Why the interface came back to "My projects" by itself, shown there. */
export const notice = ref('')
/** Bumped when the app's project list changed elsewhere (the assistant): lists of it read it again. */
export const projectsChanged = ref(0)
/** Bumped when the open project's plans or runs changed elsewhere: its pages read them again. */
export const projectChanged = ref(0)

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

/**
 * Opens `dir` and shows its page `to` (true once it is on screen), leaving through "My projects" so a run or unsaved changes are asked about
 * first (a refusal changes nothing). A failure to leave is `toast`ed where the user still is; one to open is the
 * notice of "My projects", where it leaves them.
 */
export async function switchProject(
  router: Router,
  dir: string,
  to: string,
  i18n: Translate,
  toast: (text: string) => void,
): Promise<boolean> {
  // stopping a run on the way out can fail: say so where the user still is
  const failure = await router.push('/projects').catch((e: unknown) => {
    toast(errorText(e, i18n))
    return e as Error
  })
  if (failure && !isNavigationFailure(failure, NavigationFailureType.duplicated)) return false
  try {
    await openProject(dir)
    return shownAt(await router.push(to))
  } catch (e) {
    notice.value = errorText(e, i18n)
    return false
  }
}

/** Whether a navigation's outcome left the page asked for on screen (it may have been there already). */
export const shownAt = (failure: unknown): boolean =>
  !failure || isNavigationFailure(failure, NavigationFailureType.duplicated)
