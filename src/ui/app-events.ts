// The desktop app tells its window what the assistant did (`GET /api/app/events`, long polling): show a page,
// the project list changed, the open project's plans or runs changed.
import type { Ref } from 'vue'
import type { Router } from 'vue-router'
import { api } from './api.js'
import { appState, projectChanged, projectsChanged, shownAt, switchProject } from './app-mode.js'
import type { Translate } from './errors.js'
import { reloadProject } from './project.js'

type AppEvent =
  | { type: 'show'; id: number; dir: string; path: string }
  | { type: 'projects' }
  | { type: 'changed'; dir: string }

const RETRY_MS = 2000

/** Follows the app's events for as long as the page lives; its language goes with each ask (runs use it). */
export function followApp(
  router: Router,
  i18n: Translate & { locale: Ref<string> },
  toast: (text: string) => void,
): void {
  const handle = async (e: AppEvent) => {
    const open = appState.value?.open?.dir
    if (e.type === 'projects') projectsChanged.value++
    else if (e.type === 'changed') {
      if (e.dir !== open) return
      projectChanged.value++
      await reloadProject().catch(() => undefined) // the page says why if it cannot read it
    } else {
      // asked to show: in front, then the page (the leave guards may keep the user where they are)
      await window.allgreenShell?.bringToFront?.().catch(() => undefined)
      const shown =
        e.dir === open
          ? await router.push(e.path).then(shownAt, () => false)
          : await switchProject(router, e.dir, e.path, i18n, toast)
      await api('POST', '/api/app/events/shown', { id: e.id, shown }).catch(() => undefined)
    }
  }
  void (async () => {
    let since: number | undefined
    for (;;) {
      try {
        const q = new URLSearchParams({ locale: i18n.locale.value })
        if (since !== undefined) q.set('since', String(since))
        const r = await api<{ seq: number; events: AppEvent[] }>('GET', `/api/app/events?${q}`)
        since = r.seq
        for (const e of r.events) await handle(e).catch(() => undefined)
      } catch {
        // for as long as the page lives: when the server stops, the desktop shell replaces this page
        await new Promise((resolve) => setTimeout(resolve, RETRY_MS))
      }
    }
  })()
}
