<script setup lang="ts">
// The navigation and settings, in the sidebar on a wide screen and in the drawer on a phone.
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { isNavigationFailure, NavigationFailureType, useRoute, useRouter } from 'vue-router'
import { api, type AppProject } from '../api.js'
import { appState, notice, openProject, projectLabel } from '../app-mode.js'
import { errorText } from '../errors.js'
import { inspection } from '../project.js'

const i18n = useI18n()
const { t, locale } = i18n
const router = useRouter()
const route = useRoute()
const links = computed(() =>
  appState.value?.open !== null && (inspection.value?.project || inspection.value?.projectError)
    ? [
        { label: t('nav.plans'), icon: 'i-lucide-list-checks', to: '/' },
        { label: t('nav.runs'), icon: 'i-lucide-history', to: '/runs' },
        { label: t('nav.secrets'), icon: 'i-lucide-key-round', to: '/secrets' },
        { label: t('nav.project'), icon: 'i-lucide-settings', to: '/project' },
      ]
    : [],
)

// in the desktop app: the project switcher, and the app's own pages
const openName = computed(() => {
  const open = appState.value?.open
  return open ? (inspection.value?.project?.name ?? projectLabel(open)) : undefined
})
const listed = ref<AppProject[]>([])
// read ahead, so the menu does not change under the pointer as it opens
async function loadListed() {
  if (appState.value)
    listed.value = await api<AppProject[]>('GET', '/api/app/projects').catch(() => [])
}
// again once the app is known, after each open, and after each page (My projects may have changed the list)
watch([appState, () => route.path], loadListed, { immediate: true })
const menu = computed(() =>
  [
    listed.value
      .filter((p) => p.status === 'ok')
      // alphabetical, so the order never moves under the eye
      .sort((a, b) =>
        projectLabel(a).localeCompare(projectLabel(b), locale.value, { numeric: true }),
      )
      .map((p) =>
        p.dir === appState.value?.open?.dir
          ? { label: openName.value, icon: 'i-lucide-check', to: '/' }
          : { label: projectLabel(p), icon: 'i-lucide-folder', onSelect: () => switchTo(p.dir) },
      ),
    [{ label: t('nav.allProjects'), icon: 'i-lucide-folders', to: '/projects' }],
  ].filter((group) => group.length),
)
/** Leaves through "My projects", so a run or unsaved changes are asked about first, then opens `dir`. */
async function switchTo(dir: string) {
  const failure = await router.push('/projects')
  if (failure && !isNavigationFailure(failure, NavigationFailureType.duplicated)) return
  try {
    await openProject(dir)
    await router.push('/')
  } catch (e) {
    notice.value = errorText(e, i18n)
  }
}
const appLinks = computed(() => [
  { label: t('nav.browsers'), icon: 'i-lucide-app-window', to: '/browsers' },
])

const languages = [
  { label: 'English', value: 'en' },
  { label: 'Français', value: 'fr' },
]
</script>

<template>
  <UDropdownMenu
    v-if="appState"
    :items="menu"
    :modal="false"
    :content="{ align: 'start' }"
    :ui="{ content: 'w-(--reka-dropdown-menu-trigger-width)' }"
  >
    <UButton
      color="neutral"
      variant="outline"
      block
      class="justify-between"
      trailing-icon="i-lucide-chevrons-up-down"
      :aria-label="`${t('nav.switcher')}: ${openName ?? t('nav.choose')}`"
    >
      <span class="truncate">{{ openName ?? t('nav.choose') }}</span>
    </UButton>
  </UDropdownMenu>
  <UNavigationMenu
    v-if="links.length"
    orientation="vertical"
    :items="links"
    :aria-label="t('nav.label')"
  />
  <div class="mt-auto grid gap-3">
    <UNavigationMenu
      v-if="appState"
      orientation="vertical"
      :items="appLinks"
      :aria-label="t('nav.app')"
    />
    <UFormField :label="t('settings.language')" size="sm">
      <USelect v-model="locale" :items="languages" class="w-full" />
    </UFormField>
    <UFormField :label="t('settings.theme')" size="sm">
      <UColorModeSelect class="w-full" />
    </UFormField>
  </div>
</template>
