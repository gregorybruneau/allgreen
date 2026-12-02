<script setup lang="ts">
// Where a run is, while it goes: how many results are in, and a console of its steps, the latest at the bottom.
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { LiveLine, LiveProgress } from '../../core/run.js'
import { columnLabel } from '../lib/grid.js'

const props = defineProps<{
  progress?: LiveProgress
  log?: LiveLine[]
  planName: (slug: string) => string
}>()
const { t, locale } = useI18n()

// light shades: they read on the console's dark background; the word says it too, never the colour alone
const ENDS = {
  passed: { mark: '✔', color: 'text-green-400', key: 'report.livePassed' },
  failed: { mark: '✖', color: 'text-red-400', key: 'report.liveFailed' },
  retry: { mark: '↻', color: 'text-amber-400', key: 'report.liveRetry' },
} as const

const seconds = (ms: number) =>
  new Intl.NumberFormat(locale.value, {
    style: 'unit',
    unit: 'second',
    unitDisplay: 'narrow',
    maximumFractionDigits: 1,
  }).format(ms / 1000)

const lines = computed(() =>
  (props.log ?? []).map((l) => ({
    key: `${l.at}|${l.plan}|${l.browser}|${l.device}|${l.kind}|${'step' in l ? l.step : ''}`,
    time: new Date(l.at).toLocaleTimeString(locale.value),
    where: `[${columnLabel(l, t('devices.desktop'))}]`,
    plan: props.planName(l.plan),
    end: l.kind === 'step' ? undefined : ENDS[l.kind],
    step:
      l.kind === 'step'
        ? t('report.stepWaiting', { n: l.step + 1, total: l.steps, phrase: l.text })
        : undefined,
    took: l.ms === undefined ? undefined : seconds(l.ms),
  })),
)
const done = computed(() =>
  props.progress?.total
    ? t('report.liveDone', { done: props.progress.done, total: props.progress.total })
    : t('report.liveStarting'),
)

// follows the latest line, unless someone scrolled up to read
const box = ref<HTMLElement>()
let following = true
watch(
  lines,
  async () => {
    const el = box.value
    following = !el || el.scrollHeight - el.scrollTop - el.clientHeight < 24
    await nextTick()
    if (following && box.value) box.value.scrollTop = box.value.scrollHeight
  },
  { flush: 'pre' },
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
    <!-- not a live region: a line a second would drown a screen reader; the result is announced at the end -->
    <div
      ref="box"
      class="max-h-96 overflow-y-auto rounded-lg bg-neutral-900 p-3 font-mono text-xs leading-relaxed text-neutral-200"
      tabindex="0"
      role="region"
      :aria-label="t('report.live')"
    >
      <p v-if="!lines.length" class="text-neutral-400">{{ t('report.liveEmpty') }}</p>
      <ol v-else :aria-label="t('report.live')">
        <li v-for="l in lines" :key="l.key" class="break-words">
          <span class="text-neutral-400">{{ l.time }}</span>
          {{ ' ' }}<span class="text-sky-300">{{ l.where }}</span> {{ ' '
          }}<span class="text-neutral-50">{{ l.plan }}</span>
          <template v-if="l.step">
            {{ ' › ' }}<span>{{ l.step }}</span>
            <span v-if="l.took" class="text-neutral-400"> ({{ l.took }})</span>
            <span v-else class="text-neutral-400"> …</span>
          </template>
          <template v-else-if="l.end">
            {{ ' '
            }}<span class="font-semibold" :class="l.end.color"
              >{{ l.end.mark }} {{ t(l.end.key) }}</span
            >
            <span class="text-neutral-400"> ({{ l.took }})</span>
          </template>
        </li>
      </ol>
    </div>
  </section>
</template>
