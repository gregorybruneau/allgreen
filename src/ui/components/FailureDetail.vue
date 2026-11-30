<script setup lang="ts">
// One failed (or unstable) cell: the step, why in plain words, the screenshot, the video and the trace to download.
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { failureText } from '../../core/failures.js'
import type { Locale } from '../../core/phrases.js'
import type { Cell } from '../../core/results.js'
import { api, fileUrl } from '../api.js'
import { appState } from '../app-mode.js'
import ImageViewer from './ImageViewer.vue'

const props = defineProps<{
  runId: string
  cell: Cell
  /** Plan name and "browser · device", for the title. */
  title: string
  where: string
  /** The failed step's phrase and number (from 1), when the plan still has it. */
  step?: { n: number; phrase: string }
}>()
const open = defineModel<boolean>('open', { required: true })
defineEmits<{ rerun: [plan: string] }>()
const { t, locale } = useI18n()

const failure = computed(() => props.cell.failure)
const raw = computed(() => failure.value?.raw.split('\n').slice(0, 8).join('\n').trim())
// a name that tells traces apart in the Downloads folder
const baseName = computed(() =>
  `${props.cell.plan}-${props.cell.browser}-${props.cell.device}`.replace(/[^\w-]+/g, '-'),
)
const traceFailed = ref(false)
// the desktop app has no terminal: the trace opens in Playwright's own viewer, started by the server
async function openTrace() {
  traceFailed.value = false
  try {
    await api('POST', `/api/runs/${encodeURIComponent(props.runId)}/trace`, {
      file: failure.value?.trace,
    })
  } catch {
    traceFailed.value = true
  }
}
const traceName = computed(() => `${baseName.value}.zip`)
/** The failure's screenshot shown whole. */
const viewing = ref(false)
</script>

<template>
  <USlideover v-model:open="open" :title="title" :description="where">
    <template #body>
      <p v-if="!failure" class="flex gap-2">
        <UIcon name="i-lucide-triangle-alert" class="mt-0.5 size-5 shrink-0 text-warning" />
        {{ t('detail.flaky') }}
      </p>
      <div v-else class="grid gap-5">
        <p class="font-medium text-highlighted">
          {{ step ? t('detail.step', step) : t('detail.unknownStep') }}
        </p>
        <p class="flex gap-2">
          <UIcon name="i-lucide-circle-x" class="mt-0.5 size-5 shrink-0 text-error" />
          {{ failureText(failure, locale as Locale) }}
        </p>
        <!-- from the failure to the fix -->
        <div class="flex flex-wrap gap-2">
          <UButton
            v-if="step"
            icon="i-lucide-pencil"
            :to="`/plans/${encodeURIComponent(cell.plan)}?step=${step.n}&phrase=${encodeURIComponent(step.phrase)}`"
            >{{ t('detail.editStep', { n: step.n }) }}</UButton
          >
          <UButton
            color="neutral"
            variant="outline"
            icon="i-lucide-rotate-cw"
            @click="$emit('rerun', cell.plan)"
            >{{ t('detail.rerun') }}</UButton
          >
        </div>
        <div v-if="failure.code === 'unknown' && raw">
          <p class="text-sm text-muted">{{ t('detail.raw') }}</p>
          <pre class="mt-1 overflow-x-auto rounded-md bg-muted p-3 text-xs whitespace-pre-wrap">{{
            raw
          }}</pre>
        </div>
        <figure v-if="failure.screenshot" class="grid gap-2">
          <button
            type="button"
            class="block cursor-zoom-in rounded-md focus-visible:outline-2 focus-visible:outline-primary"
            :aria-label="t('viewer.view', { name: step?.phrase ?? t('detail.screenshot') })"
            @click="viewing = true"
          >
            <img
              :src="fileUrl(runId, failure.screenshot)"
              :alt="step?.phrase ?? t('detail.screenshot')"
              class="w-full rounded-md border border-default"
            />
          </button>
          <ImageViewer
            v-if="viewing"
            v-model:open="viewing"
            :run-id="runId"
            :file="failure.screenshot"
            :title="step?.phrase ?? t('detail.screenshot')"
          />
          <figcaption class="text-sm text-muted">{{ t('detail.screenshot') }}</figcaption>
        </figure>
        <div v-if="failure.video" class="grid gap-2">
          <figure class="grid gap-2">
            <video
              :src="fileUrl(runId, failure.video)"
              controls
              preload="metadata"
              :aria-label="t('detail.video')"
              class="w-full rounded-md border border-default"
            />
            <figcaption class="text-sm text-muted">{{ t('detail.video') }}</figcaption>
          </figure>
          <a
            :href="fileUrl(runId, failure.video)"
            :download="`${baseName}.webm`"
            class="inline-flex w-fit items-center gap-2 rounded-md border border-default px-3 py-2 text-sm font-medium hover:bg-elevated focus-visible:outline-2 focus-visible:outline-primary"
          >
            <UIcon name="i-lucide-download" class="size-4" />{{ t('detail.downloadVideo') }}
          </a>
        </div>
        <div v-if="failure.trace" class="grid gap-2">
          <UButton
            v-if="appState"
            icon="i-lucide-external-link"
            color="neutral"
            variant="outline"
            class="w-fit"
            @click="openTrace"
            >{{ t('detail.openTrace') }}</UButton
          >
          <!-- a plain link: the router must not catch a file download -->
          <a
            v-else
            :href="fileUrl(runId, failure.trace)"
            :download="traceName"
            class="inline-flex w-fit items-center gap-2 rounded-md border border-default px-3 py-2 text-sm font-medium hover:bg-elevated focus-visible:outline-2 focus-visible:outline-primary"
          >
            <UIcon name="i-lucide-download" class="size-4" />{{ t('detail.trace') }}
          </a>
          <p class="flex gap-2 text-sm">
            <UIcon name="i-lucide-shield-alert" class="mt-0.5 size-4 shrink-0 text-warning" />
            {{ t('detail.traceWarning') }}
          </p>
          <p v-if="traceFailed" role="alert" class="text-sm text-error">
            {{ t('detail.traceFailed') }}
          </p>
          <template v-if="!appState">
            <p class="text-sm text-muted">{{ t('detail.traceHelp') }}</p>
            <code class="rounded-md bg-muted p-2 text-xs break-all"
              >npx playwright show-trace {{ traceName }}</code
            >
          </template>
        </div>
      </div>
    </template>
  </USlideover>
</template>
