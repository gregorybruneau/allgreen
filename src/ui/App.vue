<script setup lang="ts">
import { en as uiEn, fr as uiFr } from '@nuxt/ui/locale'
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { errorText } from './errors.js'
import InitPage from './pages/InitPage.vue'
import { inspection, reloadProject } from './project.js'

const i18n = useI18n()
const { t, locale } = i18n
const failure = ref('')
const route = useRoute()
onMounted(() => reloadProject().catch((e: unknown) => (failure.value = errorText(e, i18n))))

const links = computed(() => [
  { label: t('nav.plans'), icon: 'i-lucide-list-checks', to: '/' },
  { label: t('nav.runs'), icon: 'i-lucide-history', to: '/runs' },
  { label: t('nav.project'), icon: 'i-lucide-globe', to: '/project' },
  { label: t('nav.secrets'), icon: 'i-lucide-key-round', to: '/secrets' },
])
const languages = [
  { label: 'English', value: 'en' },
  { label: 'Français', value: 'fr' },
]
</script>

<template>
  <UApp :locale="locale === 'fr' ? uiFr : uiEn">
    <div class="flex min-h-dvh flex-col bg-default md:flex-row">
      <aside
        class="flex shrink-0 flex-col gap-8 border-b border-default bg-muted/60 p-5 md:sticky md:top-0 md:h-dvh md:w-64 md:border-r md:border-b-0"
      >
        <div class="flex items-center gap-3">
          <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary">
            <UIcon name="i-lucide-check" class="size-5 text-inverted" />
          </span>
          <div>
            <p class="text-lg leading-tight font-semibold tracking-tight">Allgreen</p>
            <p class="text-xs text-muted">{{ t('app.tagline') }}</p>
          </div>
        </div>
        <UNavigationMenu
          v-if="inspection?.project || inspection?.projectError"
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
      </aside>
      <main class="flex-1 px-5 py-8 md:px-12 md:py-12">
        <!-- a report's grid needs the room -->
        <div class="mx-auto" :class="route.path.startsWith('/runs/') ? 'max-w-5xl' : 'max-w-2xl'">
          <UAlert
            v-if="failure"
            color="error"
            variant="subtle"
            icon="i-lucide-circle-alert"
            :title="t('common.loadFailed')"
            :description="failure"
            role="alert"
          />
          <p v-else-if="!inspection" class="text-muted">{{ t('common.loading') }}</p>
          <InitPage v-else-if="!inspection.project && !inspection.projectError" />
          <RouterView v-else />
        </div>
      </main>
    </div>
  </UApp>
</template>
