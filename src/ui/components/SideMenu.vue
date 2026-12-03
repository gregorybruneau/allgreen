<script setup lang="ts">
// The navigation and settings, in the sidebar on a wide screen and in the drawer on a phone.
import { computed, ref, watch } from 'vue'
import { LOCALE_NAMES, LOCALES } from '../../core/locales.js'
import { useToast } from '@nuxt/ui/composables'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { api, type AppProject } from '../api.js'
import { appState, byName, projectLabel, projectsChanged, switchProject } from '../app-mode.js'
import { inspection } from '../project.js'

const i18n = useI18n()
const { t, locale } = i18n
const router = useRouter()
const toast = useToast()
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
/** From this many projects the menu offers a search box; under it, a glance is enough. */
const SEARCH_FROM = 8
// read ahead, so the menu does not change under the pointer as it opens
async function loadListed() {
  if (appState.value)
    listed.value = await api<AppProject[]>('GET', '/api/app/projects').catch(() => [])
}
// again once the app is known, after each open, and after each page (My projects may have changed the list)
watch([appState, () => route.path, projectsChanged], loadListed, { immediate: true })
const switcherOpen = ref(false)
/** Closes the switcher, then does `then`. */
const pick = (then: () => unknown) => () => {
  switcherOpen.value = false
  void then()
}
const groups = computed(() =>
  [
    {
      id: 'projects',
      items: byName(
        listed.value.filter((p) => p.status === 'ok'),
        locale.value,
      ).map((p) =>
        p.dir === appState.value?.open?.dir
          ? {
              label: openName.value,
              suffix: t('projects.current'),
              icon: 'i-lucide-check',
              onSelect: pick(() => router.push('/')),
            }
          : {
              label: projectLabel(p),
              icon: 'i-lucide-folder',
              onSelect: pick(() => switchTo(p.dir)),
            },
      ),
    },
    {
      id: 'app',
      items: [
        {
          label: t('nav.allProjects'),
          icon: 'i-lucide-folders',
          onSelect: pick(() => router.push('/projects')),
        },
      ],
    },
  ].filter((group) => group.items.length),
)
const switchTo = (dir: string) =>
  switchProject(router, dir, '/', i18n, (title) =>
    toast.add({ title, color: 'error', icon: 'i-lucide-circle-alert' }),
  )
const appLinks = computed(() => [
  ...(appState.value
    ? [
        { label: t('nav.browsers'), icon: 'i-lucide-app-window', to: '/browsers' },
        { label: t('nav.assistant'), icon: 'i-lucide-bot', to: '/assistant' },
      ]
    : []),
  // the docs in the interface's language; the desktop app opens it in the system browser
  {
    label: t('nav.docs'),
    icon: 'i-lucide-book-open',
    to: `${DOCS}${locale.value === 'en' ? '' : `${locale.value}/`}`,
    target: '_blank',
  },
])
const DOCS = 'https://gregorybruneau.github.io/allgreen/'

const languages = LOCALES.map((value) => ({ label: LOCALE_NAMES[value], value: value as string }))
</script>

<template>
  <UPopover
    v-if="appState"
    v-model:open="switcherOpen"
    :modal="false"
    :content="{ align: 'start' }"
    :ui="{ content: 'w-(--reka-popover-trigger-width)' }"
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
    <template #content>
      <!-- a search box once the list is long; exact substrings, not fuzzy matches -->
      <UCommandPalette
        :groups="groups"
        :input="listed.length >= SEARCH_FROM"
        :placeholder="t('nav.search')"
        :fuse="{ fuseOptions: { threshold: 0, ignoreLocation: true } }"
        :aria-label="t('nav.switcher')"
        :ui="{ itemLabelSuffix: 'text-muted' }"
        class="max-h-80"
      />
    </template>
  </UPopover>
  <UNavigationMenu
    v-if="links.length"
    orientation="vertical"
    :items="links"
    :aria-label="t('nav.label')"
  />
  <div class="mt-auto grid gap-3">
    <UNavigationMenu orientation="vertical" :items="appLinks" :aria-label="t('nav.app')" />
    <UFormField :label="t('settings.language')" size="sm">
      <USelect v-model="locale" :items="languages" class="w-full" />
    </UFormField>
    <UFormField :label="t('settings.theme')" size="sm">
      <UColorModeSelect class="w-full" />
    </UFormField>
  </div>
</template>
