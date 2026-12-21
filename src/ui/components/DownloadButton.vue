<script setup lang="ts">
// A run's file to keep: a browser downloads it; the desktop app, whose window cannot say where a download went, saves
// it to Downloads and says so, with a way to show it in its folder.
import { useToast } from '@nuxt/ui/composables'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { api, fileUrl } from '../api.js'
import { appState } from '../app-mode.js'
import { errorText } from '../errors.js'

const props = defineProps<{
  runId: string
  /** The file's path in the run. */
  file: string
  /** The name it is kept under: plan, browser and device. */
  name: string
  label: string
  icon?: string
  variant?: 'outline' | 'link'
}>()
const i18n = useI18n()
const { t } = i18n
const toast = useToast()
const saving = ref(false)

async function save() {
  saving.value = true
  try {
    const { name } = await api<{ name: string }>(
      'POST',
      `/api/runs/${encodeURIComponent(props.runId)}/save`,
      { file: props.file, name: props.name },
    )
    toast.add({
      title: t('download.saved', { name }),
      color: 'success',
      icon: 'i-lucide-circle-check',
      actions: [
        {
          label: t('viewer.reveal'),
          icon: 'i-lucide-folder-open',
          color: 'neutral',
          variant: 'outline',
          onClick: () =>
            void api('POST', '/api/export/reveal').catch((e: unknown) =>
              toast.add({
                title: t('viewer.revealFailed'),
                description: errorText(e, i18n),
                color: 'error',
                icon: 'i-lucide-circle-alert',
              }),
            ),
        },
      ],
    })
  } catch (e) {
    toast.add({
      title: t('download.failed'),
      description: errorText(e, i18n),
      color: 'error',
      icon: 'i-lucide-circle-alert',
    })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UButton
    v-if="appState"
    :icon="icon"
    :loading="saving"
    color="neutral"
    :variant="variant ?? 'outline'"
    class="w-fit"
    :class="variant === 'link' && 'p-0 text-primary underline'"
    @click="save"
    >{{ label }}</UButton
  >
  <!-- external: a plain link, the router must not catch a file download -->
  <UButton
    v-else
    :to="fileUrl(runId, file)"
    external
    :download="name"
    :icon="icon"
    color="neutral"
    :variant="variant ?? 'outline'"
    class="w-fit"
    :class="variant === 'link' && 'p-0 text-primary underline'"
    >{{ label }}</UButton
  >
</template>
