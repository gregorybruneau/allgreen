<script setup lang="ts">
import { de as uiDe, en as uiEn, es as uiEs, fr as uiFr, it as uiIt } from '@nuxt/ui/locale'
import { computed, onMounted, ref } from 'vue'
import type { Locale } from '../core/locales.js'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { api } from './api.js'
import { errorText } from './errors.js'
import { useToast } from '@nuxt/ui/composables'
import { followApp } from './app-events.js'
import { APP_PAGES, appState, loadApp } from './app-mode.js'
import LeaveRunDialog from './components/LeaveRunDialog.vue'
import SideMenu from './components/SideMenu.vue'
import InitPage from './pages/InitPage.vue'
import { inspection, reloadProject } from './project.js'

const i18n = useI18n()
const { t, locale } = i18n
const UI_LOCALES = { en: uiEn, fr: uiFr, de: uiDe, es: uiEs, it: uiIt } satisfies Record<
  Locale,
  unknown
>
const failure = ref('')
const route = useRoute()
const router = useRouter()
const toast = useToast()
onMounted(() =>
  loadApp()
    .then(() => {
      // in the desktop app, the window follows what the assistant does, and hears of a new version
      if (appState.value) {
        followApp(router, i18n, (title) =>
          toast.add({ title, color: 'error', icon: 'i-lucide-circle-alert' }),
        )
        api<Update>('GET', '/api/app/update').then(
          (u) => (update.value = u),
          () => undefined, // not known: nothing to say
        )
      }
      // with nothing open there is no project to read
      return appState.value?.open === null ? undefined : reloadProject()
    })
    .catch((e: unknown) => (failure.value = errorText(e, i18n))),
)
type Update = { current: string; latest?: { version: string; url: string } }
const update = ref<Update>()
const updateSeen = ref(false)
const synced = computed(() => appState.value?.open?.synced)
const syncSeen = ref('')

const menuOpen = ref(false)
// a chosen page closes the drawer, even the one already shown
router.afterEach(() => (menuOpen.value = false))
</script>

<template>
  <UApp :locale="UI_LOCALES[locale as Locale] ?? uiEn">
    <div class="flex min-h-dvh flex-col bg-default md:flex-row">
      <aside
        class="flex shrink-0 flex-col gap-8 border-b border-default bg-muted/60 p-5 md:sticky md:top-0 md:h-dvh md:w-64 md:border-r md:border-b-0"
      >
        <div class="flex items-center gap-3">
          <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary">
            <UIcon name="i-lucide-check" class="size-5 text-white" />
          </span>
          <div>
            <p class="text-lg leading-tight font-semibold tracking-tight">Allgreen</p>
            <p class="text-xs text-muted">{{ t('app.tagline') }}</p>
          </div>
          <!-- below 768 px the sidebar folds into a drawer -->
          <USlideover
            v-model:open="menuOpen"
            side="left"
            :title="t('nav.menu')"
            class="ml-auto md:hidden"
          >
            <UButton
              color="neutral"
              variant="ghost"
              icon="i-lucide-menu"
              :aria-label="t('nav.menu')"
            />
            <template #body>
              <div class="flex h-full flex-col gap-8"><SideMenu /></div>
            </template>
          </USlideover>
        </div>
        <div class="hidden flex-1 flex-col gap-8 md:flex">
          <SideMenu />
        </div>
      </aside>
      <main class="flex-1 px-5 py-8 md:px-12 md:py-12">
        <!-- a report's grid needs the room -->
        <div class="mx-auto" :class="route.path.startsWith('/runs/') ? 'max-w-5xl' : 'max-w-2xl'">
          <UAlert
            v-if="update?.latest && !updateSeen"
            class="mb-8"
            color="info"
            variant="subtle"
            icon="i-lucide-download"
            :title="t('update.title')"
            :description="
              t('update.text', { latest: update.latest.version, current: update.current })
            "
            :actions="[
              {
                label: t('update.download'),
                to: update.latest.url,
                target: '_blank',
                color: 'info',
                trailingIcon: 'i-lucide-external-link',
              },
            ]"
            close
            role="status"
            @update:open="updateSeen = true"
          />
          <UAlert
            v-if="failure"
            color="error"
            variant="subtle"
            icon="i-lucide-circle-alert"
            :title="t('common.loadFailed')"
            :description="failure"
            role="alert"
          />
          <RouterView v-else-if="APP_PAGES.includes(route.path)" />
          <p v-else-if="!inspection" class="text-muted">{{ t('common.loading') }}</p>
          <InitPage v-else-if="!inspection.project && !inspection.projectError" />
          <template v-else>
            <UAlert
              v-if="synced && syncSeen !== appState?.open?.dir"
              class="mb-8"
              color="warning"
              variant="subtle"
              icon="i-lucide-cloud"
              :description="
                synced === 'maybe iCloud'
                  ? t('projects.maybeSynced')
                  : t('projects.synced', { service: synced })
              "
              close
              @update:open="syncSeen = appState?.open?.dir ?? ''"
            />
            <RouterView />
          </template>
        </div>
      </main>
    </div>
    <LeaveRunDialog v-if="appState" />
  </UApp>
</template>
