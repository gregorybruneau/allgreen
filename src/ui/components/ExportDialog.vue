<script setup lang="ts">
// "Export to Playwright": the plans as a standard Playwright project, in a zip, for a developer or a CI.
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { api, download } from '../api.js'
import { appState } from '../app-mode.js'
import { errorText } from '../errors.js'

const open = defineModel<boolean>('open', { required: true })
const i18n = useI18n()
const { t, locale } = i18n
const shell = window.allgreenShell
const dir = ref('')
const busy = ref(false)
const failure = ref('')
const done = ref<{ file: string; plans: number }>()
const saved = ref('') // the file's name, downloaded by the browser

watch(open, (o) => {
  if (!o) return
  failure.value = ''
  done.value = undefined
  saved.value = ''
})

async function choose() {
  const picked = await shell?.pickFolder()
  if (picked) dir.value = picked
}

async function exportPlans() {
  busy.value = true
  failure.value = ''
  try {
    if (!shell)
      saved.value = await download('/api/export', { download: true, locale: locale.value })
    else
      done.value = await api<{ file: string; plans: number }>('POST', '/api/export', {
        to: dir.value,
        locale: locale.value,
      })
  } catch (e) {
    failure.value = errorText(e, i18n)
  } finally {
    busy.value = false
  }
}

const reveal = () => api('POST', '/api/export/reveal', {}).catch(() => undefined)
</script>

<template>
  <UModal v-model:open="open" :title="t('plans.exportTitle')" :description="t('plans.exportIntro')">
    <template #body>
      <form class="grid gap-4" novalidate @submit.prevent="exportPlans">
        <p class="text-sm text-muted">
          {{ t('plans.exportHow') }} <code>npx playwright test</code>
        </p>
        <!-- the desktop app saves in a folder picked with its dialog; a browser downloads the file -->
        <UFormField v-if="shell" :label="t('plans.exportFolder')">
          <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
            <UButton
              color="neutral"
              variant="outline"
              icon="i-lucide-folder-open"
              @click="choose"
              >{{ t('plans.exportChoose') }}</UButton
            >
            <span
              class="min-w-0 text-sm break-all"
              :class="dir ? 'text-highlighted' : 'text-muted'"
              >{{ dir || t('plans.exportNoFolder') }}</span
            >
          </div>
        </UFormField>
        <p v-if="failure" role="alert" class="text-sm text-error">{{ failure }}</p>
        <p role="status" class="text-sm">
          <template v-if="done">{{
            t('plans.exported', { n: done.plans, file: done.file }, done.plans)
          }}</template>
          <template v-else-if="saved">{{ t('plans.downloaded', { file: saved }) }}</template>
        </p>
        <div class="flex flex-wrap gap-2">
          <UButton
            type="submit"
            :icon="shell ? 'i-lucide-package' : 'i-lucide-download'"
            :loading="busy"
            :disabled="!!shell && !dir"
            >{{ shell ? t('plans.exportGo') : t('plans.download') }}</UButton
          >
          <UButton
            v-if="done && appState"
            color="neutral"
            variant="outline"
            icon="i-lucide-folder-open"
            @click="reveal"
            >{{ t('viewer.reveal') }}</UButton
          >
        </div>
      </form>
    </template>
  </UModal>
</template>
