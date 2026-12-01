import './main.css'
import ui from '@nuxt/ui/vue-plugin'
import { createApp, watchEffect } from 'vue'
import { createI18n } from 'vue-i18n'
import { createRouter, createWebHistory } from 'vue-router'
import { captureToken, onProjectGone } from './api.js'
import { api } from './api.js'
import { APP_PAGES, appState, browsersReady, loadApp, notice, opened } from './app-mode.js'
import App from './App.vue'
import en from './i18n/en.js'
import fr from './i18n/fr.js'
import de from './i18n/de.js'
import es from './i18n/es.js'
import it from './i18n/it.js'
import { isLocale, localeOf } from '../core/locales.js'
import AssistantPage from './pages/AssistantPage.vue'
import BrowsersPage from './pages/BrowsersPage.vue'
import PlanEditor from './pages/PlanEditor.vue'
import PlansPage from './pages/PlansPage.vue'
import ProjectsPage from './pages/ProjectsPage.vue'
import ProjectPage from './pages/ProjectPage.vue'
import RunReport from './pages/RunReport.vue'
import RunsPage from './pages/RunsPage.vue'
import SecretsPage from './pages/SecretsPage.vue'

const LOCALE_KEY = 'allgreen.locale'
const saved = (() => {
  try {
    return localStorage.getItem(LOCALE_KEY)
  } catch {
    return null // storage blocked: fall back to the browser language
  }
})()
const locale = isLocale(saved) ? saved : localeOf(navigator.language)
const i18n = createI18n({
  legacy: false,
  locale,
  fallbackLocale: 'en',
  messages: { en, fr, de, es, it },
})
watchEffect(() => {
  const l = i18n.global.locale.value
  document.documentElement.lang = l
  try {
    localStorage.setItem(LOCALE_KEY, l)
  } catch {
    // not remembered: harmless
  }
})

captureToken() // before the router reads the address
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: PlansPage },
    { path: '/plans/:slug', component: PlanEditor, props: true },
    { path: '/project', component: ProjectPage },
    { path: '/secrets', component: SecretsPage },
    { path: '/runs', component: RunsPage },
    { path: '/runs/:id', component: RunReport, props: true },
    { path: '/projects', component: ProjectsPage },
    { path: '/browsers', component: BrowsersPage },
    { path: '/assistant', component: AssistantPage },
  ],
})
// in the desktop app, "My projects" is all there is until a project is open
router.beforeEach(async (to) => {
  await loadApp().catch(() => undefined) // App says why
  if (appState.value && !browsersReady.value && to.path !== '/browsers') {
    // the plans cannot run without the browsers: download them first
    const b = await api<{ state: string }>('GET', '/api/app/browsers').catch(() => undefined)
    if (b?.state === 'ready') browsersReady.value = true
    else if (b) return '/browsers'
  }
  if (!appState.value && (to.path === '/browsers' || to.path === '/assistant')) return '/'
  if (appState.value?.open === null && !APP_PAGES.includes(to.path)) return '/projects'
  if (!appState.value && to.path === '/projects') return '/' // served by the CLI: no project list
})
onProjectGone(() => {
  if (!appState.value?.open) return
  notice.value = i18n.global.t('projects.gone')
  void opened(null)
  void router.push('/projects')
})

createApp(App).use(router).use(i18n).use(ui).mount('#app')
