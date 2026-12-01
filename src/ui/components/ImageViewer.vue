<script setup lang="ts">
// A run's image whole, in a window over the report; in the desktop app, its folder one click away.
import { useToast } from '@nuxt/ui/composables'
import { useI18n } from 'vue-i18n'
import { api, fileUrl } from '../api.js'
import { appState } from '../app-mode.js'
import { errorText } from '../errors.js'

const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{ runId: string; file: string; title: string }>()
const i18n = useI18n()
const { t } = i18n
const toast = useToast()

async function reveal() {
  try {
    await api('POST', `/api/runs/${encodeURIComponent(props.runId)}/reveal`, { file: props.file })
  } catch (e) {
    toast.add({
      title: t('viewer.revealFailed'),
      description: errorText(e, i18n),
      color: 'error',
      icon: 'i-lucide-circle-alert',
    })
  }
}
</script>

<template>
  <UModal v-model:open="open" :title="title" :ui="{ content: 'sm:max-w-6xl' }">
    <template #body>
      <!-- whole, at the window's width: a full-page screenshot scrolls, by keyboard too -->
      <div tabindex="0" :aria-label="title" class="max-h-[70vh] overflow-y-auto rounded-md">
        <img
          :src="fileUrl(runId, file)"
          :alt="title"
          class="w-full rounded-md border border-default"
        />
      </div>
    </template>
    <template #footer>
      <div class="flex w-full flex-wrap justify-end gap-2">
        <UButton
          v-if="appState"
          color="neutral"
          variant="outline"
          icon="i-lucide-folder-open"
          @click="reveal"
          >{{ t('viewer.reveal') }}</UButton
        >
        <!-- a plain link: the router must not catch the image file -->
        <UButton
          v-else
          color="neutral"
          variant="outline"
          icon="i-lucide-external-link"
          :to="fileUrl(runId, file)"
          target="_blank"
          rel="noopener"
          external
          >{{ t('viewer.newTab') }}</UButton
        >
      </div>
    </template>
  </UModal>
</template>
