<script setup lang="ts">
// One run: the yes / no answer first, then counts, the grid and each failure's detail. Polled while running.
import { useToast } from '@nuxt/ui/composables'
import { computed, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { stepPhrase, type Locale } from '../../core/phrases.js'
import type { Cell, CellStatus, RunResult } from '../../core/results.js'
import type { LiveLine, LiveProgress } from '../../core/run.js'
import { api, ApiError, NetworkError } from '../api.js'
import FailureDetail from '../components/FailureDetail.vue'
import LaunchAlert from '../components/LaunchAlert.vue'
import ReportExportDialog from '../components/ReportExportDialog.vue'
import RunVideos from '../components/RunVideos.vue'
import RunNetwork from '../components/RunNetwork.vue'
import RunCaptures from '../components/RunCaptures.vue'
import RunGrid from '../components/RunGrid.vue'
import RunLog from '../components/RunLog.vue'
import { errorText } from '../errors.js'
import { groupCaptures } from '../lib/captures.js'
import { useLaunch } from '../lib/launch.js'
import { columnLabel, planCounts, toGrid, type Grid } from '../lib/grid.js'
import { inspection } from '../project.js'

type Status =
  | {
      status: 'running'
      plans?: string[]
      /** A step-by-step run's step waiting for the user. */
      waiting?: { plan: string; index: number; total: number; phrase: string }
      progress?: LiveProgress
      log?: LiveLine[]
    }
  | { status: 'failedToStart'; error: { error?: string; message?: string } }
  | { status: 'interrupted' }
  | (RunResult & { status: 'done' })

const props = defineProps<{ id: string }>()
const i18n = useI18n()
const toast = useToast()
const { t, locale } = i18n
const run = ref<Status>()
const failure = ref('')
const now = ref(Date.now())
let timer: ReturnType<typeof setTimeout> | undefined
let clock: ReturnType<typeof setInterval> | undefined

let alive = true // false once the page is left: an answer still on its way must not poll again

/** Asks for the run; again every second while it runs. A dropped connection is tried 3 more times. */
async function poll(id: string, tries = 3) {
  try {
    const r = await api<Status>('GET', `/api/runs/${encodeURIComponent(id)}`)
    if (!alive || id !== props.id) return // left, or moved to another run meanwhile
    run.value = r
    if (r.status === 'running') timer = setTimeout(() => poll(id), 1000)
  } catch (e) {
    if (!alive || id !== props.id) return
    if (e instanceof NetworkError && tries > 0) {
      timer = setTimeout(() => poll(id, tries - 1), 1000)
      return
    }
    stop()
    run.value = undefined // no longer known to be running: no spinner, no clock
    failure.value = errorText(e, i18n)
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
onUnmounted(() => {
  alive = false
  stop()
})

// while running, the run id is all there is: it is the start instant (core's `runStartedAt`)
const startedAt = computed(
  () =>
    new Date(
      run.value?.status === 'done'
        ? run.value.startedAt
        : props.id.replace(/T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/, 'T$1:$2:$3.$4Z'),
    ),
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
/** The plans with a failure, each once, to run again. */
const failedPlans = computed(() => [
  ...new Set(done.value?.cells.filter((c) => c.status === 'failed').map((c) => c.plan)),
])
const { launching, failure: launchFailure, launch } = useLaunch()
const planName = (slug: string) => {
  const p = inspection.value?.plans.find((x) => x.slug === slug)
  return p && 'plan' in p ? p.plan.name : slug
}
// looks: the references this run saved, and those that changed (accepted all at once when the change was meant)
const newReferences = computed(() =>
  (done.value?.cells ?? []).reduce((n, c) => n + (c.newReferences?.length ?? 0), 0),
)
const changedLooks = computed(() =>
  (done.value?.cells ?? []).some(
    (c) => c.failure?.look && (c.failure.code === 'lookChanged' || c.failure.code === 'lookSize'),
  ),
)
const acceptingAll = ref(false)
async function acceptAll() {
  acceptingAll.value = true
  try {
    const { accepted } = await api<{ accepted: number }>(
      'POST',
      `/api/runs/${encodeURIComponent(props.id)}/accept-all`,
      {},
    )
    toast.add({
      title: t('report.acceptedAll', accepted),
      color: 'success',
      icon: 'i-lucide-check',
    })
  } catch (e) {
    toast.add({ title: errorText(e, i18n), color: 'error', icon: 'i-lucide-circle-alert' })
  } finally {
    acceptingAll.value = false
  }
}
/** Lets the step shown go (`all`: every next one too); the panel waits for the next step, buttons off meanwhile. */
const lettingGo = ref(false)
async function letGo(all = false) {
  const r = run.value
  if (r?.status !== 'running' || !r.waiting) return
  const { plan, index } = r.waiting
  lettingGo.value = true
  try {
    // the step it means: a late or double click never lets the next one through
    await api(
      'POST',
      `/api/runs/${encodeURIComponent(props.id)}/go`,
      all ? { all: true } : { plan, index },
    )
    r.waiting = undefined
  } catch (e) {
    toast.add({ title: errorText(e, i18n), color: 'error', icon: 'i-lucide-circle-alert' })
  } finally {
    lettingGo.value = false
  }
}
const stopping = ref(false)
const stopFailure = ref('')
/** Stops the run; answered once it has ended, and the next poll shows it interrupted. */
async function stopRun() {
  stopping.value = true
  stopFailure.value = ''
  try {
    await api('POST', `/api/runs/${encodeURIComponent(props.id)}/stop`)
  } catch (e) {
    // the run itself goes on: said next to it, not as a page that could not load
    stopFailure.value = errorText(e, i18n)
  } finally {
    stopping.value = false
  }
}
const grid = computed(() =>
  done.value
    ? toGrid(
        done.value,
        Object.fromEntries(Object.entries(plans.value).map(([s, p]) => [s, p.name])),
        inspection.value?.project ?? undefined,
      )
    : undefined,
)
// the step as the run had it (its own copy of the plans), else the plan as it is now
function phraseOf(slug: string, index: number) {
  const s =
    done.value?.plans?.find((p) => p.slug === slug)?.steps[index] ?? plans.value[slug]?.steps[index]
  return s && stepPhrase(s, locale.value as Locale)
}
const exporting = ref(false)
const captures = computed(() => (grid.value ? groupCaptures(grid.value) : []))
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
  picked.value = { cell, row, where: columnLabel(col, t('devices.desktop')) }
  detailOpen.value = true
}
// the step as it ran; older results lack it, then the plan as it is now
const step = computed(() => {
  const f = picked.value?.cell.failure
  const n = f?.stepIndex
  if (n == null) return undefined
  const s = plans.value[picked.value?.row.slug ?? '']?.steps[n]
  const phrase = f?.stepPhrase ?? (s && stepPhrase(s, locale.value as Locale))
  return phrase ? { n: n + 1, phrase } : undefined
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
      <section
        v-if="run.waiting"
        class="mt-4 grid gap-3 rounded-lg border border-default p-4"
        :aria-label="t('report.stepByStep')"
        aria-live="polite"
      >
        <p class="font-medium">
          {{
            t('report.stepWaiting', {
              n: run.waiting.index + 1,
              total: run.waiting.total,
              phrase: run.waiting.phrase,
            })
          }}
        </p>
        <p class="text-sm text-muted">{{ t('report.stepPlan', { plan: run.waiting.plan }) }}</p>
        <div class="flex flex-wrap gap-2">
          <UButton icon="i-lucide-step-forward" :disabled="lettingGo" @click="letGo()">{{
            t('report.continue')
          }}</UButton>
          <UButton
            color="neutral"
            variant="outline"
            icon="i-lucide-fast-forward"
            :disabled="lettingGo"
            @click="letGo(true)"
            >{{ t('report.playAll') }}</UButton
          >
          <UButton
            color="neutral"
            variant="outline"
            icon="i-lucide-circle-stop"
            :loading="stopping"
            @click="stopRun"
            >{{ t('report.stop') }}</UButton
          >
        </div>
      </section>
      <p class="mt-4">
        {{
          run.plans
            ? t('report.runningPlans', { plans: run.plans.map(planName).join(', ') })
            : t('report.runningAll')
        }}
      </p>
      <UButton
        class="mt-4"
        color="neutral"
        variant="outline"
        icon="i-lucide-circle-stop"
        :loading="stopping"
        @click="stopRun"
        >{{ t('report.stop') }}</UButton
      >
      <UAlert
        v-if="stopFailure"
        class="mt-4"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="t('report.stopFailed')"
        :description="stopFailure"
        role="alert"
      />
    </template>
    <template v-else-if="run?.status === 'interrupted'">
      <h1 class="flex items-center gap-3 text-2xl font-semibold tracking-tight">
        <UIcon name="i-lucide-circle-pause" class="size-7 shrink-0 text-muted" />{{
          t('report.interrupted')
        }}
      </h1>
      <p class="mt-2 text-muted">{{ t('report.interruptedText') }}</p>
    </template>
    <template v-else-if="run?.status === 'failedToStart'">
      <h1 class="flex items-center gap-3 text-2xl font-semibold tracking-tight text-error">
        <UIcon name="i-lucide-circle-x" class="size-7 shrink-0" />{{ t('report.failedToStart') }}
      </h1>
      <UAlert
        class="mt-4"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="startError"
        role="alert"
      />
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
      <UButton
        v-else-if="failedPlans.length"
        class="mt-4"
        icon="i-lucide-rotate-cw"
        :loading="launching"
        @click="launch(failedPlans)"
        >{{ t('report.rerunFailed') }}</UButton
      >
      <LaunchAlert v-if="launchFailure" class="mt-4" :failure="launchFailure" />
      <UButton
        class="mt-4 ml-2"
        color="neutral"
        variant="outline"
        icon="i-lucide-file-output"
        @click="exporting = true"
        >{{ t('report.export') }}</UButton
      >
      <ReportExportDialog v-model:open="exporting" :run-id="id" />
      <UButton
        v-if="changedLooks"
        class="mt-4 ml-2"
        color="neutral"
        variant="outline"
        icon="i-lucide-check-check"
        :loading="acceptingAll"
        @click="acceptAll"
        >{{ t('report.acceptAll') }}</UButton
      >
      <p v-if="newReferences" class="mt-2 flex gap-2 text-sm text-muted">
        <UIcon name="i-lucide-image-plus" class="mt-0.5 size-4 shrink-0" />
        {{ t('report.newReferences', newReferences) }}
      </p>
      <p v-if="counts?.flaky" class="mt-2 flex gap-2">
        <UIcon name="i-lucide-triangle-alert" class="mt-0.5 size-5 shrink-0 text-warning" />
        {{ t('report.flaky', counts.flaky) }}
      </p>
    </template>
  </div>
  <template v-if="run?.status === 'running'">
    <p class="mt-4 font-medium tabular-nums">
      {{ t('report.elapsed', { time: elapsed }) }}
    </p>
    <RunLog :progress="run.progress" :log="run.log" :plan-name="planName" />
  </template>
  <p v-else-if="run" class="mt-2 text-sm text-muted">
    {{ t('report.started', { date: date(startedAt) }) }}
  </p>
  <template v-if="done && grid">
    <ul :aria-label="t('report.counts')" class="mt-6 flex flex-wrap gap-2">
      <li v-for="s in STATUSES" :key="s">
        <UBadge color="neutral" variant="outline" size="lg">{{
          t(`report.cells.${s}`, done.summary[s])
        }}</UBadge>
      </li>
    </ul>
    <RunGrid class="mt-6" :grid="grid" @open="openDetail" />
    <ul class="mt-3 grid gap-1 text-sm text-muted">
      <li v-if="done.summary.notApplicable">{{ t('report.na') }}</li>
      <!-- said only of what the grid shows -->
      <li v-if="grid.columns.some((c) => c.browser === 'webkit')">
        {{ t('report.limitsWebkit') }}
      </li>
      <li v-if="grid.columns.some((c) => c.device !== 'Desktop')">
        {{ t('report.limitsPhones') }}
      </li>
    </ul>
    <RunCaptures
      v-if="captures.length"
      class="mt-10"
      :run-id="id"
      :groups="captures"
      :phrase="phraseOf"
    />
    <RunVideos class="mt-10" :run-id="id" :grid="grid" />
    <RunNetwork class="mt-10" :run-id="id" :grid="grid" />
    <!-- one per cell: an accepted look in one cell says nothing of another -->
    <FailureDetail
      v-if="picked"
      :key="`${picked.cell.plan}|${picked.cell.browser}|${picked.cell.device}`"
      v-model:open="detailOpen"
      :run-id="id"
      :cell="picked.cell"
      :title="picked.row.name"
      :where="picked.where"
      :step="step"
      @rerun="(plan) => ((detailOpen = false), launch([plan]))"
    />
  </template>
</template>
