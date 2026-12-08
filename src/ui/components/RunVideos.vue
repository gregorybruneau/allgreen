<script setup lang="ts">
// A filmed run's videos: per plan, one per browser x device (and per page the plan opened), passed cells too.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { fileUrl } from '../api.js'
import { columnLabel, type Grid } from '../lib/grid.js'

const props = defineProps<{ runId: string; grid: Grid }>()
const { t } = useI18n()
const groups = computed(() =>
  props.grid.rows
    .map((row) => ({
      ...row,
      videos: row.cells.flatMap((cell, i) =>
        (cell?.videos ?? []).map((path, n, all) => ({
          path,
          label: `${row.name} (${columnLabel(props.grid.columns[i]!, t('devices.desktop'))}${all.length > 1 ? `, ${n + 1}/${all.length}` : ''})`,
        })),
      ),
    }))
    .filter((g) => g.videos.length),
)
</script>

<template>
  <section v-if="groups.length" aria-labelledby="run-videos" class="grid gap-6">
    <h2 id="run-videos" class="text-xl font-semibold tracking-tight">{{ t('report.videos') }}</h2>
    <p class="text-muted">{{ t('report.videosHelp') }}</p>
    <div v-for="group in groups" :key="group.slug" class="grid gap-3">
      <h3 class="text-lg font-medium text-highlighted">{{ group.name }}</h3>
      <div class="grid items-start gap-4 lg:grid-cols-2">
        <figure v-for="video in group.videos" :key="video.path" class="grid gap-2">
          <video
            :src="fileUrl(runId, video.path)"
            controls
            preload="metadata"
            class="max-h-[28rem] w-full rounded-md border border-default bg-black object-contain"
            :aria-label="video.label"
          ></video>
          <figcaption class="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
            <span>{{ video.label }}</span>
            <a :href="fileUrl(runId, video.path)" download class="text-primary underline">{{
              t('report.downloadVideo')
            }}</a>
          </figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>
