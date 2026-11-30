<script setup lang="ts">
// The navigation and settings, in the sidebar on a wide screen and in the drawer on a phone.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { appState } from '../app-mode.js'
import { inspection } from '../project.js'

const { t, locale } = useI18n()
const links = computed(() => [
  // in the desktop app
  ...(appState.value
    ? [{ label: t('nav.projects'), icon: 'i-lucide-folders', to: '/projects' }]
    : []),
  ...(appState.value?.open !== null && (inspection.value?.project || inspection.value?.projectError)
    ? [
        { label: t('nav.plans'), icon: 'i-lucide-list-checks', to: '/' },
        { label: t('nav.runs'), icon: 'i-lucide-history', to: '/runs' },
        { label: t('nav.secrets'), icon: 'i-lucide-key-round', to: '/secrets' },
        { label: t('nav.project'), icon: 'i-lucide-settings', to: '/project' },
      ]
    : []),
])
// in the desktop app, which project the pages below are about
const openName = computed(() => {
  const open = appState.value?.open
  if (!open) return undefined
  return (
    inspection.value?.project?.name ?? open.name ?? open.dir.split(/[\\/]/).filter(Boolean).pop()
  )
})
const languages = [
  { label: 'English', value: 'en' },
  { label: 'Français', value: 'fr' },
]
</script>

<template>
  <div v-if="openName" class="grid gap-0.5 px-2.5">
    <span class="text-xs text-muted">{{ t('nav.openProject') }}</span>
    <span class="truncate font-medium text-highlighted" :title="appState?.open?.dir">{{
      openName
    }}</span>
  </div>
  <UNavigationMenu
    v-if="links.length"
    orientation="vertical"
    :items="links"
    :aria-label="t('nav.label')"
  />
  <div class="mt-auto grid gap-3">
    <UFormField :label="t('settings.language')" size="sm">
      <USelect v-model="locale" :items="languages" class="w-full" />
    </UFormField>
    <UFormField :label="t('settings.theme')" size="sm">
      <UColorModeSelect class="w-full" />
    </UFormField>
  </div>
</template>
