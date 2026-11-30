<script setup lang="ts">
// The run's screenshot steps: per plan and step, one image per browser x device (a grid), each opening whole.
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { fileUrl } from '../api.js'
import type { groupCaptures } from '../lib/captures.js'
import { columnLabel } from '../lib/grid.js'
import ImageViewer from './ImageViewer.vue'

defineProps<{ runId: string; groups: ReturnType<typeof groupCaptures> }>()
const { t } = useI18n()
const label = (name: string, column: Parameters<typeof columnLabel>[0]) =>
  `${name} — ${columnLabel(column, t('devices.desktop'))}`
/** The screenshot shown whole, if any. */
const viewing = ref<{ file: string; title: string }>()
</script>

<template>
  <section aria-labelledby="run-captures" class="grid gap-6">
    <h2 id="run-captures" class="text-xl font-semibold tracking-tight">
      {{ t('report.captures') }}
    </h2>
    <div v-for="group in groups" :key="group.slug" class="grid gap-4">
      <h3 class="text-lg font-medium text-highlighted">{{ group.plan }}</h3>
      <div v-for="shot in group.shots" :key="shot.stepIndex" class="grid gap-2">
        <h4 class="font-medium">{{ shot.name }}</h4>
        <ul class="grid grid-cols-[repeat(auto-fill,minmax(min(20rem,100%),1fr))] gap-4">
          <li v-for="image in shot.images" :key="image.path">
            <figure class="grid w-full gap-1">
              <button
                type="button"
                class="block cursor-zoom-in rounded-md focus-visible:outline-2 focus-visible:outline-primary"
                :aria-label="t('viewer.view', { name: label(shot.name, image.column) })"
                @click="viewing = { file: image.path, title: label(shot.name, image.column) }"
              >
                <img
                  :src="fileUrl(runId, image.path)"
                  :alt="label(shot.name, image.column)"
                  class="aspect-4/3 w-full rounded-md border border-default object-cover object-left-top"
                />
              </button>
              <figcaption class="text-sm text-muted">
                {{ columnLabel(image.column, t('devices.desktop')) }}
              </figcaption>
            </figure>
          </li>
        </ul>
      </div>
    </div>
    <ImageViewer
      v-if="viewing"
      :open="!!viewing"
      :run-id="runId"
      :file="viewing.file"
      :title="viewing.title"
      @update:open="(o: boolean) => !o && (viewing = undefined)"
    />
  </section>
</template>
