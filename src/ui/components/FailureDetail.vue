<script setup lang="ts">
// One failed (or unstable) cell: the step, why in plain words, the screenshot, the video and the trace to download.
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { failureText } from '../../core/failures.js'
import type { Locale } from '../../core/phrases.js'
import type { Cell } from '../../core/results.js'
import { api, fileUrl } from '../api.js'
import { appState } from '../app-mode.js'
import { errorText } from '../errors.js'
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
const i18n = useI18n()
const { t, locale } = i18n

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

// a look that changed: the reference, the image obtained, the differences; accepted here when the change was meant
const looks = computed(() => {
  const l = failure.value?.look
  if (!l) return []
  return [
    ['look.reference', l.expected],
    ['look.obtained', l.actual],
    ['look.diff', l.diff],
  ].flatMap(([key, file]) => (file ? [{ title: t(key as string), file }] : []))
})
const lookViewing = ref<{ title: string; file: string }>()
const acceptable = computed(
  () =>
    !!failure.value?.look &&
    (failure.value.code === 'lookChanged' || failure.value.code === 'lookSize'),
)
const accepting = ref(false)
const accepted = ref(false)
const acceptFailure = ref('')
async function accept() {
  accepting.value = true
  acceptFailure.value = ''
  try {
    await api('POST', `/api/runs/${encodeURIComponent(props.runId)}/accept`, {
      plan: props.cell.plan,
      browser: props.cell.browser,
      device: props.cell.device,
      name: failure.value?.look?.name,
    })
    accepted.value = true
  } catch (e) {
    acceptFailure.value = errorText(e, i18n)
  } finally {
    accepting.value = false
  }
}
</script>

<template>
  <!-- the page keeps room for its scrollbar (main.css): the panel and its shade reach over it, to the window's edge -->
  <USlideover
    v-model:open="open"
    :title="title"
    :description="where"
    :ui="{ overlay: 'right-[calc(100%-100vw)]', content: 'right-[calc(100%-100vw)]' }"
  >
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
        <div v-if="looks.length" data-looks class="grid gap-3">
          <ul class="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <li v-for="l in looks" :key="l.file">
              <figure class="grid gap-1">
                <button
                  type="button"
                  class="block cursor-zoom-in rounded-md focus-visible:outline-2 focus-visible:outline-primary"
                  :aria-label="t('viewer.view', { name: l.title })"
                  @click="lookViewing = l"
                >
                  <img
                    :src="fileUrl(runId, l.file)"
                    :alt="l.title"
                    class="w-full rounded-md border border-default bg-elevated object-contain"
                  />
                </button>
                <figcaption class="text-sm text-muted">{{ l.title }}</figcaption>
              </figure>
            </li>
          </ul>
          <ImageViewer
            v-if="lookViewing"
            :open="!!lookViewing"
            :run-id="runId"
            :file="lookViewing.file"
            :title="lookViewing.title"
            @update:open="(o: boolean) => !o && (lookViewing = undefined)"
          />
          <div v-if="acceptable" class="grid gap-2">
            <UButton
              class="justify-self-start"
              icon="i-lucide-check-check"
              :loading="accepting"
              :disabled="accepted"
              @click="accept"
              >{{ t('look.accept') }}</UButton
            >
            <p role="status" class="text-sm">
              <template v-if="accepted">{{ t('look.accepted') }}</template>
            </p>
            <p v-if="acceptFailure" role="alert" class="text-sm text-error">{{ acceptFailure }}</p>
          </div>
        </div>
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
              :poster="failure.screenshot && fileUrl(runId, failure.screenshot)"
              controls
              preload="metadata"
              :aria-label="t('detail.video')"
              class="w-full rounded-md border border-default"
            />
            <figcaption class="text-sm text-muted">{{ t('detail.video') }}</figcaption>
          </figure>
        </div>
        <!-- every download of the failure on one row, the warning that goes with them just below -->
        <div v-if="failure.video || failure.trace || cell.har" class="grid gap-3">
          <div class="flex flex-wrap gap-2">
            <UButton
              v-if="failure.video"
              :to="fileUrl(runId, failure.video)"
              external
              :download="`${baseName}.webm`"
              icon="i-lucide-download"
              color="neutral"
              variant="outline"
              class="w-fit"
              >{{ t('detail.downloadVideo') }}</UButton
            >
            <UButton
              v-if="failure.trace && appState"
              icon="i-lucide-external-link"
              color="neutral"
              variant="outline"
              class="w-fit"
              @click="openTrace"
              >{{ t('detail.openTrace') }}</UButton
            >
            <!-- external: a plain link, the router must not catch a file download -->
            <UButton
              v-else-if="failure.trace"
              :to="fileUrl(runId, failure.trace)"
              external
              :download="traceName"
              icon="i-lucide-download"
              color="neutral"
              variant="outline"
              class="w-fit"
              >{{ t('detail.trace') }}</UButton
            >
            <!-- a failed plan keeps its network: for a ticket, beside the trace -->
            <UButton
              v-if="cell.har"
              :to="fileUrl(runId, cell.har)"
              external
              :download="`${baseName}.har`"
              icon="i-lucide-network"
              color="neutral"
              variant="outline"
              class="w-fit"
              >{{ t('detail.network') }}</UButton
            >
          </div>
          <div v-if="failure.trace" class="grid gap-2">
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
      </div>
    </template>
  </USlideover>
</template>
