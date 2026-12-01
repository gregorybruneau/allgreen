<script setup lang="ts">
// The plan x browser x device table: each status by icon and text, a failed or unstable cell opens its detail.
import { useI18n } from 'vue-i18n'
import type { Cell } from '../../core/results.js'
import { columnLabel, type Grid } from '../lib/grid.js'

defineProps<{ grid: Grid }>()
const emit = defineEmits<{ open: [row: Grid['rows'][number], column: number] }>()
const { t } = useI18n()

const LOOK: Record<Cell['status'] | 'missing', { icon: string; color: string }> = {
  passed: { icon: 'i-lucide-circle-check', color: 'text-success' },
  failed: { icon: 'i-lucide-circle-x', color: 'text-error' },
  flaky: { icon: 'i-lucide-triangle-alert', color: 'text-warning' },
  notRun: { icon: 'i-lucide-circle-minus', color: 'text-muted' },
  notApplicable: { icon: 'i-lucide-circle-slash', color: 'text-muted' },
  missing: { icon: 'i-lucide-circle-dashed', color: 'text-muted' },
}
</script>

<template>
  <!-- the table scrolls inside this box, never the page; focusable so the keyboard can scroll it too -->
  <div
    role="region"
    :aria-label="t('report.grid')"
    tabindex="0"
    class="overflow-x-auto rounded-lg border border-default focus-visible:outline-2 focus-visible:outline-primary"
  >
    <table class="w-full border-collapse text-sm">
      <thead class="bg-muted/60">
        <tr>
          <th scope="col" class="p-3 text-left font-medium">{{ t('report.plan') }}</th>
          <th
            v-for="col in grid.columns"
            :key="col.browser + col.device"
            scope="col"
            class="min-w-24 p-3 text-left font-medium"
          >
            {{ columnLabel(col, t('devices.desktop')) }}
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-default">
        <tr v-for="row in grid.rows" :key="row.slug">
          <th scope="row" class="min-w-36 p-3 text-left font-medium">{{ row.name }}</th>
          <td v-for="(cell, i) in row.cells" :key="i" class="p-2 whitespace-nowrap">
            <UButton
              v-if="cell && (cell.status === 'failed' || cell.status === 'flaky')"
              :color="cell.status === 'failed' ? 'error' : 'warning'"
              variant="soft"
              size="sm"
              :icon="LOOK[cell.status].icon"
              @click="emit('open', row, i)"
              >{{ t(`report.status.${cell.status}`)
              }}{{ cell.repeats ? ` ${cell.repeats.passed}/${cell.repeats.total}` : '' }}</UButton
            >
            <UTooltip
              v-else-if="cell?.status === 'notApplicable'"
              :text="t('report.naHelp')"
              :content="{ side: 'top' }"
            >
              <span tabindex="0" class="inline-flex items-center gap-1.5 px-1 text-muted">
                <UIcon :name="LOOK.notApplicable.icon" class="size-4 shrink-0" />{{
                  t('report.status.notApplicable')
                }}
              </span>
            </UTooltip>
            <span v-else class="inline-flex items-center gap-1.5 px-1">
              <UIcon
                :name="LOOK[cell?.status ?? 'missing'].icon"
                :class="['size-4 shrink-0', LOOK[cell?.status ?? 'missing'].color]"
              />{{ t(`report.status.${cell?.status ?? 'missing'}`)
              }}{{ cell?.repeats ? ` ${cell.repeats.passed}/${cell.repeats.total}` : '' }}
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
