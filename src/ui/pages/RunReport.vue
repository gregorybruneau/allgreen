<script setup lang="ts">
// One run: the yes / no answer first, then counts, the grid and each failure's detail. Polled while running.
import { computed, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { stepPhrase, type Locale } from '../../core/phrases.js'
import type { Cell, CellStatus, RunResult } from '../../core/results.js'
import { api, ApiError } from '../api.js'
import FailureDetail from '../components/FailureDetail.vue'
import RunGrid from '../components/RunGrid.vue'
import { errorText } from '../errors.js'
import { columnLabel, planCounts, toGrid, type Grid } from '../lib/grid.js'
import { inspection } from '../project.js'

type Status =
  | { status: 'running' }
  | { status: 'failedToStart'; error: { error?: string; message?: string } }
  | { status: 'interrupted' }
  | (RunResult & { status: 'done' })

const props = defineProps<{ id: string }>()
const i18n = useI18n()
const { t, locale } = i18n
const run = ref<Status>()
const failure = ref('')
const now = ref(Date.now())
let timer: ReturnType<typeof setTimeout> | undefined
let clock: ReturnType<typeof setInterval> | undefined

async function poll(id: string) {
  try {
    const r = await api<Status>('GET', `/api/runs/${encodeURIComponent(id)}`)
    if (id !== props.id) return // the page moved to another run meanwhile
    run.value = r
    if (r.status === 'running') timer = setTimeout(() => poll(id), 1000)
  } catch (e) {
    if (id === props.id) failure.value = errorText(e, i18n)
  }
}
function stop() {
  clearTimeout(timer)
  clearInterval(clock)
}
watch(
  () => props.id,
  (id) => {
    stop()
    run.value = undefined
    failure.value = ''
    clock = setInterval(() => (now.value = Date.now()), 1000)
    void poll(id)
  },
  { immediate: true },
)
watch(
  () => run.value?.status,
  (s) => s && s !== 'running' && clearInterval(clock),
)
onUnmounted(stop)

// the run id is its start instant (core's `runStartedAt`)
const startedAt = computed(
  () => new Date(props.id.replace(/T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/, 'T$1:$2:$3.$4Z')),
)
const elapsed = computed(() => {
  const s = Math.max(0, Math.floor((now.value - startedAt.value.getTime()) / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
})
const date = (d: Date) => d.toLocaleString(locale.value, { dateStyle: 'long', timeStyle: 'short' })

const plans = computed(() =>
  Object.fromEntries(
    (inspection.value?.plans ?? []).flatMap((p) => ('plan' in p ? [[p.slug, p.plan]] : [])),
  ),
)
const done = computed(() => (run.value?.status === 'done' ? run.value : undefined))
const grid = computed(() =>
  done.value
    ? toGrid(
        done.value,
        Object.fromEntries(Object.entries(plans.value).map(([s, p]) => [s, p.name])),
      )
    : undefined,
)
const counts = computed(() => grid.value && planCounts(grid.value))
const headline = computed(() => {
  if (!done.value || !counts.value) return ''
  if (done.value.summary.ok) return t('report.green')
  const { failed, notRun } = counts.value
  return failed ? t('report.failed', failed) : t('report.notRun', notRun)
})
const STATUSES: CellStatus[] = ['passed', 'failed', 'flaky', 'notRun', 'notApplicable']
const startError = computed(() =>
  run.value?.status === 'failedToStart'
    ? errorText(
        new ApiError(
          500,
          run.value.error.error ?? 'internal',
          run.value.error.message ?? '',
          run.value.error,
        ),
        i18n,
      )
    : '',
)

const picked = ref<{ cell: Cell; row: Grid['rows'][number]; where: string }>()
const detailOpen = ref(false)
function openDetail(row: Grid['rows'][number], i: number) {
  const cell = row.cells[i]
  const col = grid.value?.columns[i]
  if (!cell || !col) return
  picked.value = { cell, row, where: columnLabel(col) }
  detailOpen.value = true
}
const step = computed(() => {
  const n = picked.value?.cell.failure?.stepIndex
  const s = n == null ? undefined : plans.value[picked.value?.row.slug ?? '']?.steps[n]
  return s && n != null ? { n: n + 1, phrase: stepPhrase(s, locale.value as Locale) } : undefined
})
</script>

<template>
  <ULink to="/runs" class="inline-flex items-center gap-1 text-sm text-muted hover:text-default">
    <UIcon name="i-lucide-arrow-left" class="size-4" />{{ t('report.back') }}
  </ULink>
  <UAlert
    v-if="failure"
    class="mt-6"
    color="error"
    variant="subtle"
    icon="i-lucide-circle-alert"
    :title="t('common.loadFailed')"
    :description="failure"
    role="alert"
  />
  <!-- polite: the answer is read out once the run ends; the ticking time stays outside -->
  <div aria-live="polite" class="mt-3">
    <template v-if="run?.status === 'running'">
      <h1 class="flex items-center gap-3 text-2xl font-semibold tracking-tight">
        <UIcon name="i-lucide-loader-circle" class="size-7 shrink-0 animate-spin text-primary" />{{
          t('report.running')
        }}
      </h1>
      <p class="mt-2 text-muted">{{ t('report.runningText') }}</p>
    </template>
    <template v-else-if="run?.status === 'interrupted' || run?.status === 'failedToStart'">
      <h1 class="flex items-center gap-3 text-2xl font-semibold tracking-tight">
        <UIcon name="i-lucide-circle-pause" class="size-7 shrink-0 text-muted" />{{
          run.status === 'interrupted' ? t('report.interrupted') : t('report.failedToStart')
        }}
      </h1>
      <p class="mt-2 text-muted">
        {{ run.status === 'interrupted' ? t('report.interruptedText') : startError }}
      </p>
    </template>
    <template v-else-if="done">
      <h1
        class="flex items-center gap-3 text-3xl font-semibold tracking-tight"
        :class="done.summary.ok ? 'text-success' : 'text-error'"
      >
        <UIcon
          :name="done.summary.ok ? 'i-lucide-circle-check' : 'i-lucide-circle-x'"
          class="size-9 shrink-0"
        />{{ headline }}
      </h1>
      <p v-if="done.summary.ok" class="mt-2 text-muted">{{ t('report.greenText') }}</p>
      <p v-if="counts?.flaky" class="mt-2 flex gap-2">
        <UIcon name="i-lucide-triangle-alert" class="mt-0.5 size-5 shrink-0 text-warning" />
        {{ t('report.flaky', counts.flaky) }}
      </p>
    </template>
  </div>
  <p v-if="run?.status === 'running'" class="mt-4 font-medium tabular-nums">
    {{ t('report.elapsed', { time: elapsed }) }}
  </p>
  <p v-else-if="run" class="mt-2 text-sm text-muted">
    {{ t('report.started', { date: date(startedAt) }) }}
  </p>
  <template v-if="done && grid">
    <ul :aria-label="t('report.counts')" class="mt-6 flex flex-wrap gap-2">
      <li v-for="s in STATUSES" :key="s">
        <UBadge color="neutral" variant="outline" size="lg">{{
          t('report.count', { label: t(`report.status.${s}`), n: done.summary[s] })
        }}</UBadge>
      </li>
    </ul>
    <RunGrid class="mt-6" :grid="grid" @open="openDetail" />
    <ul class="mt-3 grid gap-1 text-sm text-muted">
      <li v-if="done.summary.notApplicable">{{ t('report.na') }}</li>
      <li>{{ t('report.limits') }}</li>
    </ul>
    <FailureDetail
      v-if="picked"
      v-model:open="detailOpen"
      :run-id="id"
      :cell="picked.cell"
      :title="picked.row.name"
      :where="picked.where"
      :step="step"
    />
  </template>
</template>
