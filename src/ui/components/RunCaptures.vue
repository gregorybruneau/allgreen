<script setup lang="ts">
// The run's screenshot steps: per plan and step, one image per browser x device (a grid), each opening the full one.
import { useI18n } from 'vue-i18n'
import { fileUrl } from '../api.js'
import type { groupCaptures } from '../lib/captures.js'
import { columnLabel } from '../lib/grid.js'

defineProps<{ runId: string; groups: ReturnType<typeof groupCaptures> }>()
const { t } = useI18n()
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
              <!-- a plain link: the router must not catch the image file -->
              <a
                :href="fileUrl(runId, image.path)"
                target="_blank"
                rel="noopener"
                class="block rounded-md focus-visible:outline-2 focus-visible:outline-primary"
              >
                <img
                  :src="fileUrl(runId, image.path)"
                  :alt="`${shot.name} — ${columnLabel(image.column, t('devices.desktop'))}`"
                  class="aspect-4/3 w-full rounded-md border border-default object-cover object-left-top"
                />
                <span class="sr-only">{{ t('report.newTab') }}</span>
              </a>
              <figcaption class="text-sm text-muted">
                {{ columnLabel(image.column, t('devices.desktop')) }}
              </figcaption>
            </figure>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
