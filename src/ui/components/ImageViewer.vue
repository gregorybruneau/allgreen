<script setup lang="ts">
// A run's image whole, in a window over the report; in the desktop app, its folder one click away.
import { useToast } from '@nuxt/ui/composables'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { api, fileUrl } from '../api.js'
import { appState } from '../app-mode.js'
import { errorText } from '../errors.js'

const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{ runId: string; file: string; title: string }>()
const i18n = useI18n()
const { t } = i18n
const toast = useToast()

/** Shown whole first (a phone screenshot too), then zoomed by steps; a zoomed image scrolls both ways. */
const ZOOMS = [1, 1.5, 2, 3, 4, 6]
const frame = ref<HTMLElement>()
const natural = ref<{ w: number; h: number }>()
const zoom = ref(1)
// the scale at which the image fits the frame, never above its real size
const fit = ref(1)
function measureFit() {
  const f = frame.value
  const n = natural.value
  if (f && n) fit.value = Math.min(1, f.clientWidth / n.w, f.clientHeight / n.h)
}
function loaded(e: Event) {
  const img = e.target as HTMLImageElement
  natural.value = { w: img.naturalWidth, h: img.naturalHeight }
  measureFit()
}
const resized = new ResizeObserver(measureFit)
watch(frame, (f, old) => {
  if (old) resized.unobserve(old)
  if (f) resized.observe(f)
})
onBeforeUnmount(() => resized.disconnect())
const size = computed(() =>
  natural.value
    ? { width: `${natural.value.w * fit.value * zoom.value}px`, maxWidth: 'none' }
    : undefined,
)
const percent = computed(() => Math.round(fit.value * zoom.value * 100))
const zoomIn = () => (zoom.value = ZOOMS.find((z) => z > zoom.value) ?? zoom.value)
const zoomOut = () => (zoom.value = [...ZOOMS].reverse().find((z) => z < zoom.value) ?? 1)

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
      <!-- whole at first, so a phone screenshot needs no scrolling; zoomed, it scrolls both ways, by keyboard too -->
      <div
        ref="frame"
        role="region"
        tabindex="0"
        :aria-label="title"
        class="flex h-[70vh] overflow-auto rounded-md"
      >
        <img
          :src="fileUrl(runId, file)"
          :alt="title"
          :style="size"
          class="m-auto max-h-full max-w-full rounded-md border border-default"
          :class="size && 'max-h-none'"
          @load="loaded"
        />
      </div>
    </template>
    <template #footer>
      <!-- the zoom on the left, the way out of the window on the right -->
      <div class="flex w-full flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <UButton
            color="neutral"
            variant="outline"
            icon="i-lucide-zoom-out"
            :aria-label="t('viewer.zoomOut')"
            :disabled="zoom === 1"
            @click="zoomOut"
          />
          <span class="min-w-40 text-center text-sm text-muted" aria-live="polite">{{
            t('viewer.size', { n: percent })
          }}</span>
          <UButton
            color="neutral"
            variant="outline"
            icon="i-lucide-zoom-in"
            :aria-label="t('viewer.zoomIn')"
            :disabled="zoom === ZOOMS.at(-1)"
            @click="zoomIn"
          />
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-scan"
            :disabled="zoom === 1"
            @click="zoom = 1"
            >{{ t('viewer.whole') }}</UButton
          >
        </div>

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
