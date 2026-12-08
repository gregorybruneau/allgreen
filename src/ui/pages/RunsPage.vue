<script setup lang="ts">
// Run history, most recent first: when, the yes / no answer and the counts; each opens its report.
import { useToast } from '@nuxt/ui/composables'
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { RunResult } from '../../core/results.js'
import { api } from '../api.js'
import { appState, projectChanged } from '../app-mode.js'
import ConfirmModal from '../components/ConfirmModal.vue'
import { errorText } from '../errors.js'

type Summary = {
  id: string
  startedAt: string
  status: 'running' | 'done' | 'interrupted'
  ok?: boolean
  summary?: RunResult['summary']
  bytes: number
}
const i18n = useI18n()
const { t, locale } = i18n
const toast = useToast()
const runs = ref<Summary[]>()
const failure = ref('')
const load = () =>
  api<Summary[]>('GET', '/api/runs').then(
    (r) => (runs.value = r),
    (e: unknown) => (failure.value = errorText(e, i18n)),
  )
onMounted(load)
watch(projectChanged, load)

/** A weight in the window's language: 850 kB, 12 MB, 1.2 GB. */
function size(bytes: number) {
  const [n, unit] =
    bytes >= 1e9
      ? [bytes / 1e9, 'gigabyte']
      : bytes >= 1e6
        ? [bytes / 1e6, 'megabyte']
        : [bytes / 1e3, 'kilobyte']
  return new Intl.NumberFormat(locale.value, {
    style: 'unit',
    unit,
    maximumFractionDigits: n < 10 ? 1 : 0,
  }).format(n)
}
const total = computed(() => (runs.value ?? []).reduce((a, r) => a + r.bytes, 0))
const when = (r: Summary) =>
  new Date(r.startedAt).toLocaleString(locale.value, { dateStyle: 'long', timeStyle: 'short' })

const doomed = ref<Summary>()
const deleting = ref(false)
async function remove(ok: boolean) {
  const run = doomed.value
  if (!ok || !run) return void (doomed.value = undefined)
  deleting.value = true
  try {
    await api('DELETE', `/api/runs/${run.id}`)
    toast.add({ title: t('runs.deleted'), color: 'success', icon: 'i-lucide-circle-check' })
    await load()
  } catch (e) {
    toast.add({
      title: t('runs.deleteFailed'),
      description: errorText(e, i18n),
      color: 'error',
      icon: 'i-lucide-circle-alert',
    })
  } finally {
    deleting.value = false
    doomed.value = undefined
  }
}

/** The folder of every run, in the system's file manager (the desktop app's). */
const openFolder = () =>
  api('POST', '/api/runs/reveal', {}).catch((e: unknown) =>
    toast.add({
      title: t('viewer.revealFailed'),
      description: errorText(e, i18n),
      color: 'error',
      icon: 'i-lucide-circle-alert',
    }),
  )

// the report's own result counts, those with at least one result
const counts = (s: RunResult['summary']) =>
  (['passed', 'failed', 'flaky', 'notRun', 'notApplicable'] as const)
    .filter((k) => s[k])
    .map((k) => t(`report.cells.${k}`, s[k]))
    .join(' · ')

const badge = (r: Summary) =>
  r.status === 'running'
    ? { label: t('runs.running'), color: 'neutral' as const, icon: 'i-lucide-loader-circle' }
    : r.status === 'interrupted'
      ? { label: t('runs.interrupted'), color: 'neutral' as const, icon: 'i-lucide-circle-pause' }
      : r.ok
        ? { label: t('runs.green'), color: 'success' as const, icon: 'i-lucide-circle-check' }
        : { label: t('runs.notGreen'), color: 'error' as const, icon: 'i-lucide-circle-x' }
</script>

<template>
  <h1 class="text-2xl font-semibold tracking-tight">{{ t('runs.title') }}</h1>
  <p class="mt-2 text-muted">{{ t('runs.intro') }}</p>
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
  <p v-if="!runs && !failure" class="mt-8 text-muted">{{ t('common.loading') }}</p>
  <p v-else-if="runs && !runs.length" class="mt-8 text-muted">{{ t('runs.empty') }}</p>
  <template v-else-if="runs">
    <div data-runs class="mt-6 flex flex-wrap items-center justify-between gap-2">
      <p class="text-sm text-muted">{{ t('runs.total', { size: size(total) }) }}</p>
      <UButton
        v-if="appState"
        color="neutral"
        variant="outline"
        size="sm"
        icon="i-lucide-folder-open"
        @click="openFolder"
        >{{ t('runs.openFolder') }}</UButton
      >
    </div>
    <ul class="mt-3 divide-y divide-default rounded-lg border border-default">
      <!-- the whole row is the link and lights up; its delete button stays on top of it -->
      <li
        v-for="r in runs"
        :key="r.id"
        class="relative flex items-center gap-2 pe-3 first:rounded-t-lg last:rounded-b-lg hover:bg-elevated/50"
      >
        <ULink
          :to="`/runs/${r.id}`"
          class="grid min-w-0 flex-1 gap-1 p-4 after:absolute after:inset-0 after:content-['']"
        >
          <span class="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span class="font-medium text-highlighted">{{ when(r) }}</span>
            <UBadge v-bind="badge(r)" variant="subtle" />
          </span>
          <span v-if="r.summary" class="text-sm text-muted">{{ counts(r.summary) }}</span>
        </ULink>
        <span class="shrink-0 text-sm text-muted tabular-nums">{{ size(r.bytes) }}</span>
        <UButton
          v-if="r.status !== 'running'"
          color="neutral"
          variant="ghost"
          icon="i-lucide-trash-2"
          class="relative z-10"
          :aria-label="t('runs.delete', { when: when(r) })"
          @click="doomed = r"
        />
      </li>
    </ul>
  </template>
  <ConfirmModal
    :open="!!doomed"
    :title="t('runs.deleteTitle')"
    :description="
      doomed ? t('runs.deleteText', { when: when(doomed), size: size(doomed.bytes) }) : ''
    "
    :cancel="t('runs.cancel')"
    :confirm="t('runs.confirmDelete')"
    :busy="deleting"
    @answer="remove"
  />
</template>
