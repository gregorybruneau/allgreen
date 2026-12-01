<script setup lang="ts">
// Run history, most recent first: when, the yes / no answer and the counts; each opens its report.
import { onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { RunResult } from '../../core/results.js'
import { api } from '../api.js'
import { projectChanged } from '../app-mode.js'
import { errorText } from '../errors.js'

type Summary = {
  id: string
  startedAt: string
  status: 'running' | 'done' | 'interrupted'
  ok?: boolean
  summary?: RunResult['summary']
}
const i18n = useI18n()
const { t, locale } = i18n
const runs = ref<Summary[]>()
const failure = ref('')
const load = () =>
  api<Summary[]>('GET', '/api/runs').then(
    (r) => (runs.value = r),
    (e: unknown) => (failure.value = errorText(e, i18n)),
  )
onMounted(load)
watch(projectChanged, load)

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
  <p v-else-if="!runs" class="mt-8 text-muted">{{ t('common.loading') }}</p>
  <p v-else-if="!runs.length" class="mt-8 text-muted">{{ t('runs.empty') }}</p>
  <ul v-else class="mt-8 divide-y divide-default rounded-lg border border-default">
    <li v-for="r in runs" :key="r.id">
      <ULink :to="`/runs/${r.id}`" class="grid gap-1 p-4 hover:bg-elevated/50">
        <span class="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span class="font-medium text-highlighted">{{
            new Date(r.startedAt).toLocaleString(locale, { dateStyle: 'long', timeStyle: 'short' })
          }}</span>
          <UBadge v-bind="badge(r)" variant="subtle" />
        </span>
        <span v-if="r.summary" class="text-sm text-muted">{{ counts(r.summary) }}</span>
      </ULink>
    </li>
  </ul>
</template>
