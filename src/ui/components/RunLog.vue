<script setup lang="ts">
// Where a run is, while it goes: how many results are in, and the latest steps, most recent first.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { LiveLine, LiveProgress } from '../../core/run.js'
import { columnLabel } from '../lib/grid.js'

const props = defineProps<{
  progress?: LiveProgress
  log?: LiveLine[]
  planName: (slug: string) => string
}>()
const { t, locale } = useI18n()

const ENDS = {
  passed: { icon: 'i-lucide-circle-check', color: 'text-success', key: 'report.livePassed' },
  failed: { icon: 'i-lucide-circle-x', color: 'text-error', key: 'report.liveFailed' },
  retry: { icon: 'i-lucide-rotate-ccw', color: 'text-warning', key: 'report.liveRetry' },
} as const

const lines = computed(() =>
  (props.log ?? []).map((l) => ({
    key: `${l.at}|${l.plan}|${l.browser}|${l.device}|${l.kind}|${'step' in l ? l.step : ''}`,
    time: new Date(l.at).toLocaleTimeString(locale.value),
    where: `${columnLabel(l, t('devices.desktop'))} · ${props.planName(l.plan)}`,
    end: l.kind === 'step' ? undefined : ENDS[l.kind],
    step:
      l.kind === 'step'
        ? t('report.stepWaiting', { n: l.step + 1, total: l.steps, phrase: l.text })
        : undefined,
  })),
)
const done = computed(() =>
  props.progress?.total
    ? t('report.liveDone', { done: props.progress.done, total: props.progress.total })
    : t('report.liveStarting'),
)
</script>

<template>
  <section class="mt-6 grid gap-3" aria-labelledby="run-log-h">
    <div class="grid gap-1.5">
      <UProgress
        :model-value="progress?.total ? progress.done : null"
        :max="progress?.total || 100"
        :get-value-label="() => done"
      />
      <p class="text-sm text-muted tabular-nums">{{ done }}</p>
    </div>
    <h2 id="run-log-h" class="text-base font-semibold">{{ t('report.live') }}</h2>
    <p v-if="!lines.length" class="text-sm text-muted">{{ t('report.liveEmpty') }}</p>
    <!-- not a live region: a line a second would drown a screen reader; the result is announced at the end -->
    <ol
      v-else
      class="max-h-96 divide-y divide-default overflow-y-auto rounded-lg border border-default text-sm"
      tabindex="0"
      :aria-label="t('report.live')"
    >
      <li v-for="l in lines" :key="l.key" class="flex gap-3 px-3 py-2">
        <span class="shrink-0 text-muted tabular-nums">{{ l.time }}</span>
        <span class="min-w-0">
          <span
            v-if="l.end"
            class="me-1.5 inline-flex items-center gap-1 font-medium"
            :class="l.end.color"
          >
            <UIcon :name="l.end.icon" class="size-4 shrink-0" />{{ t(l.end.key) }}
          </span>
          <span class="text-muted">{{ l.where }}</span>
          <span v-if="l.step" class="block break-words text-highlighted">{{ l.step }}</span>
        </span>
      </li>
    </ol>
  </section>
</template>
