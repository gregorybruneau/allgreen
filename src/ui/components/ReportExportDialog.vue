<script setup lang="ts">
// "Export the report": a finished run's report as a PDF or a web page, saved in a folder.
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { api, ApiError } from '../api.js'
import { appState } from '../app-mode.js'
import { errorText } from '../errors.js'

const props = defineProps<{ runId: string }>()
const open = defineModel<boolean>('open', { required: true })
const i18n = useI18n()
const { t, locale } = i18n
const shell = window.allgreenShell
const dir = ref('')
const format = ref<'pdf' | 'html'>('pdf')
const failuresOnly = ref(false)
const busy = ref(false)
const failure = ref('')
const done = ref<{ file: string }>()

watch(open, (o) => {
  if (!o) return
  failure.value = ''
  done.value = undefined
})
// another format or folder is another file: what was said about the last one no longer holds
watch([format, dir, failuresOnly], () => {
  failure.value = ''
  done.value = undefined
})

async function choose() {
  const picked = await shell?.pickFolder()
  if (picked) dir.value = picked
}

async function exportReport() {
  busy.value = true
  failure.value = ''
  done.value = undefined
  try {
    done.value = await api<{ file: string }>(
      'POST',
      `/api/runs/${encodeURIComponent(props.runId)}/report`,
      {
        format: format.value,
        to: dir.value.trim(),
        locale: locale.value,
        failuresOnly: failuresOnly.value,
      },
    )
  } catch (e) {
    failure.value =
      e instanceof ApiError && e.code === 'browsersMissing' && format.value === 'pdf'
        ? t('report.exportNoPdf')
        : e instanceof ApiError && e.code === 'runNotDone'
          ? t('report.exportNotDone')
          : errorText(e, i18n)
  } finally {
    busy.value = false
  }
}

const reveal = () => api('POST', '/api/export/reveal', {}).catch(() => undefined)
</script>

<template>
  <UModal
    v-model:open="open"
    :title="t('report.exportTitle')"
    :description="t('report.exportIntro')"
  >
    <template #body>
      <form class="grid gap-4" novalidate @submit.prevent="exportReport">
        <URadioGroup
          v-model="format"
          :legend="t('report.exportFormat')"
          :items="[
            { value: 'pdf', label: t('report.exportPdf'), description: t('report.exportPdfHelp') },
            {
              value: 'html',
              label: t('report.exportWeb'),
              description: t('report.exportWebHelp'),
            },
          ]"
        />
        <UCheckbox
          v-model="failuresOnly"
          :label="t('report.exportFailuresOnly')"
          :description="t('report.exportFailuresOnlyHelp')"
        />
        <UFormField :label="t('report.exportFolder')" :help="t('plans.exportFolderHelp')">
          <div class="flex flex-wrap gap-2">
            <UInput v-model="dir" class="min-w-0 flex-1" autocomplete="off" />
            <UButton
              v-if="shell"
              color="neutral"
              variant="outline"
              icon="i-lucide-folder-open"
              @click="choose"
              >{{ t('plans.exportChoose') }}</UButton
            >
          </div>
        </UFormField>
        <p v-if="failure" role="alert" class="text-sm text-error">{{ failure }}</p>
        <p role="status" class="text-sm">
          <template v-if="done">{{ t('report.exported', { file: done.file }) }}</template>
        </p>
        <div class="flex flex-wrap gap-2">
          <UButton
            type="submit"
            icon="i-lucide-file-output"
            :loading="busy"
            :disabled="!dir.trim()"
            >{{ t('plans.exportGo') }}</UButton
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
