<script setup lang="ts">
// The browsers the plans run in: downloaded at first launch (then back to "My projects"), or shown as installed.
import { onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { api } from '../api.js'
import { browsersReady } from '../app-mode.js'

type Status = {
  state: 'missing' | 'installing' | 'ready' | 'failed'
  progress?: { name: string; percent: number }
  failure?: { cause: string; tail: string[] }
  /** When ready: each package as Playwright names it, version included, and Playwright's version. */
  installed?: string[]
  playwright?: string
}

const { t } = useI18n()
const router = useRouter()
// not known yet: nothing shown until the first answer, so an installed set never flashes a download
const status = ref<Status>()
/** The package being downloaded, announced to screen readers each time it changes. */
const announced = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
let gone = false
/** True once this visit has seen a download: only then does the page leave by itself when done. */
const downloading = ref(false)

async function poll() {
  try {
    status.value = await api<Status>('GET', '/api/app/browsers')
  } catch {
    // the server hiccuped: ask again
    status.value ??= { state: 'installing' }
  }
  if (gone) return
  const { state, progress } = status.value
  if (progress && progress.name !== announced.value) announced.value = progress.name
  if (state === 'ready') {
    browsersReady.value = true
    if (downloading.value) void router.push('/projects')
    return
  }
  downloading.value = true
  if (state === 'missing') return void start()
  if (state === 'installing') timer = setTimeout(poll, 500)
}

async function start() {
  status.value = { state: 'installing' }
  announced.value = ''
  // already running (a reload, a second window): just follow it
  await api('POST', '/api/app/browsers/install').catch(() => undefined)
  await poll()
}

onMounted(poll)
onUnmounted(() => {
  gone = true
  clearTimeout(timer)
})
</script>

<template>
  <template v-if="status?.state === 'ready' && !downloading">
    <h1 class="text-2xl font-semibold tracking-tight">{{ t('browsers.readyTitle') }}</h1>
    <UAlert
      class="mt-6"
      color="success"
      variant="subtle"
      icon="i-lucide-circle-check"
      :title="t('browsers.ready')"
    />
    <ul
      v-if="status.installed?.length"
      class="mt-6 divide-y divide-default rounded-lg border border-default"
      :aria-label="t('browsers.installed')"
    >
      <li v-for="name in status.installed" :key="name" class="flex items-center gap-3 p-3">
        <UIcon name="i-lucide-circle-check" class="size-4 shrink-0 text-success" />
        {{ name }}
      </li>
    </ul>
    <p v-if="status.playwright" class="mt-4 text-sm text-muted">
      {{ t('browsers.playwright', { version: status.playwright }) }}
    </p>
  </template>
  <template v-else-if="status">
    <h1 class="text-2xl font-semibold tracking-tight">{{ t('browsers.title') }}</h1>
    <p class="mt-2 text-muted">{{ t('browsers.intro') }}</p>
    <template v-if="status.state === 'failed' && status.failure">
      <UAlert
        class="mt-6"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="t(`browsers.cause.${status.failure.cause}`)"
        role="alert"
      />
      <details v-if="status.failure.tail.length" class="mt-4">
        <summary class="cursor-pointer text-sm">{{ t('browsers.details') }}</summary>
        <pre class="mt-2 overflow-x-auto rounded-lg border border-default p-3 text-xs">{{
          status.failure.tail.join('\n')
        }}</pre>
      </details>
      <UButton class="mt-6" icon="i-lucide-refresh-cw" @click="start">
        {{ t('browsers.retry') }}
      </UButton>
    </template>
    <div v-else class="mt-8 grid max-w-lg gap-2">
      <UProgress
        :model-value="status.progress?.percent ?? null"
        :get-value-label="() => announced || t('browsers.title')"
      />
      <p aria-live="polite" class="text-sm text-muted">{{ announced }}</p>
    </div>
  </template>
</template>
