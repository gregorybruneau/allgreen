<script setup lang="ts">
// A run's network files (.har): per plan, one per browser x device, passed cells too, to attach to a ticket.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import DownloadButton from './DownloadButton.vue'
import { columnLabel, type Grid } from '../lib/grid.js'

const props = defineProps<{ runId: string; grid: Grid }>()
const { t } = useI18n()
const groups = computed(() =>
  props.grid.rows
    .map((row) => ({
      ...row,
      files: row.cells.flatMap((cell, i) => {
        const { browser, device } = props.grid.columns[i]!
        const column = columnLabel({ browser, device }, t('devices.desktop'))
        // saved under a name that says which plan, browser and device, not all as network.har
        const name = `${row.slug}-${browser}-${device}`.replace(/[^\w.-]+/g, '-') + '.har'
        // its result says why it is there: failed, or every plan's kept
        const where = `${column} · ${t(`report.status.${cell?.status ?? 'missing'}`)}`
        return cell?.har
          ? [{ path: cell.har, column: where, name, label: `${row.name} (${column})` }]
          : []
      }),
    }))
    .filter((g) => g.files.length),
)
// a passed plan with a file: the run kept every plan's network, not only the failed ones'
const all = computed(() =>
  props.grid.rows.some((r) => r.cells.some((c) => c?.har && c.status === 'passed')),
)
</script>

<template>
  <section v-if="groups.length" aria-labelledby="run-network" class="grid gap-6">
    <h2 id="run-network" class="text-xl font-semibold tracking-tight">{{ t('report.network') }}</h2>
    <div class="grid gap-2">
      <p class="text-muted">{{ t(all ? 'report.networkAll' : 'report.networkFailed') }}</p>
      <p class="flex gap-2 text-sm">
        <UIcon name="i-lucide-shield-alert" class="mt-0.5 size-4 shrink-0 text-warning" />
        {{ t('report.networkWarning') }}
      </p>
    </div>
    <div v-for="group in groups" :key="group.slug" class="grid gap-2">
      <h3 class="text-lg font-medium text-highlighted">{{ group.name }}</h3>
      <ul class="grid gap-1">
        <li
          v-for="file in group.files"
          :key="file.path"
          class="flex flex-wrap items-center gap-x-3"
        >
          <span>{{ file.column }}</span>
          <DownloadButton
            :run-id="runId"
            :file="file.path"
            :name="file.name"
            :label="t('report.downloadNetwork')"
            :aria-label="t('report.downloadNetworkOf', { name: file.label })"
            variant="link"
          />
        </li>
      </ul>
    </div>
  </section>
</template>
