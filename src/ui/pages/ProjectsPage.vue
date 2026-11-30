<script setup lang="ts">
// "My projects" in the desktop app: the folders opened so far, one open at a time, and adding one.
import { useToast } from '@nuxt/ui/composables'
import { nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { api, ApiError, type AppOpen, type AppProject } from '../api.js'
import { appState, notice, opened } from '../app-mode.js'
import ConfirmModal from '../components/ConfirmModal.vue'
import ProjectFields from '../components/ProjectFields.vue'
import { errorText, focusFailure } from '../errors.js'
import { useFormErrors } from '../form-errors.js'

const i18n = useI18n()
const { t, locale } = i18n
const router = useRouter()
const toast = useToast()
const projects = ref<AppProject[]>()
const failure = ref('')
/** The form shown: a new project, an existing one, or the new place of a missing one (`from`). */
const form = ref<{ mode: 'new' | 'open' | 'find'; from?: AppProject }>()
const state = reactive({ dir: '', name: '', baseUrl: '' })
const { errors, other, clear, show } = useFormErrors(['dir', 'to', 'name', 'baseUrl'])
const busy = ref(false)
const doomed = ref<AppProject>()
const deleteData = ref(false)
const shell = window.allgreenShell

async function load() {
  try {
    projects.value = await api<AppProject[]>('GET', '/api/app/projects')
  } catch (e) {
    failure.value = errorText(e, i18n)
  }
}
onMounted(load)
onUnmounted(() => (notice.value = ''))

const isOpen = (p: AppProject) => p.dir === appState.value?.open?.dir
const label = (p: AppProject) => p.name ?? p.dir.split(/[\\/]/).filter(Boolean).pop() ?? p.dir

/** "2 hours ago", in the interface language. */
function ago(iso: string) {
  const s = (new Date(iso).getTime() - Date.now()) / 1000
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['week', 604_800],
    ['day', 86_400],
    ['hour', 3600],
    ['minute', 60],
  ]
  const found = units.find(([, n]) => Math.abs(s) >= n)
  if (!found) return t('projects.now') // under a minute: never a count of seconds
  const [unit, size] = found
  return new Intl.RelativeTimeFormat(locale.value, { numeric: 'auto' }).format(
    Math.round(s / size),
    unit,
  )
}

/** Asks the app's folder dialog, or shows the form to type the path in a browser. */
async function choose(mode: 'new' | 'open' | 'find', from?: AppProject) {
  clear()
  state.dir = ''
  if (shell) {
    const dir = await shell.pickFolder()
    if (!dir) return
    state.dir = dir
  }
  // with the app's dialog, the form still shows the chosen folder and any refusal
  form.value = { mode, from }
  if (shell && mode !== 'new') return submit()
  await nextTick()
  document.querySelector<HTMLInputElement>('main form input')?.focus()
}

async function submit(mode = form.value?.mode, from = form.value?.from) {
  busy.value = true
  try {
    if (mode === 'find') {
      const { open } = await api<{ open: AppOpen | null }>('POST', '/api/app/relocate', {
        from: from?.dir,
        to: state.dir,
      })
      await opened(open) // it may be the project open, now at its new place
      form.value = undefined
      await load()
      return
    }
    const create = mode === 'new' ? { name: state.name, baseUrl: state.baseUrl } : undefined
    const { open } = await api<{ open: AppOpen | null }>('POST', '/api/app/projects', {
      dir: state.dir,
      ...(create && { create }),
    })
    await enter(open)
  } catch (e) {
    // New on a folder that is already a project: in the app, that is what Open a folder… is for
    if (mode === 'new' && e instanceof ApiError && e.code === 'exists') {
      errors.value = { dir: t('projects.alreadyAProject') }
      await focusFailure()
    } else await show(e)
  } finally {
    busy.value = false
  }
}

/** Shows the project just opened, warned about first if a sync service keeps its folder. */
async function enter(open: AppOpen | null) {
  const listed = await api<AppProject[]>('GET', '/api/app/projects').catch(() => [])
  await opened(open, listed.find((p) => p.dir === open?.dir)?.synced)
  await router.push('/')
}

async function openListed(p: AppProject) {
  failure.value = ''
  try {
    await enter((await api<{ open: AppOpen | null }>('POST', '/api/app/open', { dir: p.dir })).open)
  } catch (e) {
    failure.value = errorText(e, i18n)
    await focusFailure()
  }
}

async function remove(ok: boolean) {
  const p = doomed.value
  doomed.value = undefined
  if (!ok || !p) return
  failure.value = ''
  try {
    const { open } = await api<{ open: AppOpen | null }>('POST', '/api/app/remove', {
      dir: p.dir,
      deleteData: deleteData.value,
    })
    if (!open) await opened(null)
    await load()
    toast.add({ title: t('projects.removed'), color: 'success', icon: 'i-lucide-circle-check' })
  } catch (e) {
    failure.value = errorText(e, i18n)
    await focusFailure()
  }
}
</script>

<template>
  <div class="flex flex-wrap items-start justify-between gap-4">
    <h1 class="text-2xl font-semibold tracking-tight">{{ t('projects.title') }}</h1>
    <div class="flex gap-2">
      <UButton icon="i-lucide-plus" @click="choose('new')">{{ t('projects.new') }}</UButton>
      <UButton
        color="neutral"
        variant="outline"
        icon="i-lucide-folder-open"
        @click="choose('open')"
      >
        {{ t('projects.open') }}
      </UButton>
    </div>
  </div>
  <p class="mt-2 text-muted">{{ t('projects.intro') }}</p>
  <UAlert
    v-if="notice"
    class="mt-6"
    color="info"
    variant="subtle"
    icon="i-lucide-info"
    :title="notice"
    role="status"
  />
  <form
    v-if="form"
    class="mt-6 grid gap-6 rounded-lg border border-default p-5"
    novalidate
    @submit.prevent="submit()"
  >
    <h2 class="text-lg font-semibold">
      {{
        form.mode === 'find'
          ? t('projects.findTitle', { name: form.from ? label(form.from) : '' })
          : t(`projects.${form.mode}Title`)
      }}
    </h2>
    <p v-if="shell" class="text-sm break-all text-muted">{{ state.dir }}</p>
    <UFormField
      v-else
      :label="t('projects.path')"
      :help="t('projects.pathHelp')"
      :error="errors.dir ?? errors.to"
      required
    >
      <UInput v-model="state.dir" class="w-full" autocomplete="off" spellcheck="false" />
    </UFormField>
    <ProjectFields
      v-if="form.mode === 'new'"
      v-model:name="state.name"
      v-model:base-url="state.baseUrl"
      :errors="errors"
    />
    <UAlert
      v-for="m in other"
      :key="m"
      color="error"
      variant="subtle"
      :title="m"
      role="alert"
      tabindex="-1"
      data-failure
    />
    <div class="flex flex-wrap gap-2">
      <UButton type="submit" :loading="busy">{{ t(`projects.${form.mode}Submit`) }}</UButton>
      <UButton color="neutral" variant="ghost" @click="form = undefined">
        {{ t('projects.cancel') }}
      </UButton>
    </div>
  </form>
  <UAlert
    v-if="failure"
    class="mt-6"
    color="error"
    variant="subtle"
    icon="i-lucide-circle-alert"
    :title="failure"
    role="alert"
    tabindex="-1"
    data-failure
  />
  <p class="mt-8 text-sm">
    <RouterLink to="/browsers" class="text-muted underline">{{
      t('projects.browsersLink')
    }}</RouterLink>
  </p>
  <p v-if="!projects" class="mt-8 text-muted">{{ t('common.loading') }}</p>
  <p v-else-if="!projects.length" class="mt-8 text-muted">{{ t('projects.empty') }}</p>
  <ul
    v-else
    class="mt-8 divide-y divide-default rounded-lg border border-default"
    :aria-label="t('projects.title')"
  >
    <li v-for="p in projects" :key="p.dir" class="flex flex-wrap items-start gap-x-4 gap-y-2 p-4">
      <UIcon
        :name="p.status === 'ok' ? 'i-lucide-folder' : 'i-lucide-folder-x'"
        class="mt-0.5 size-5 shrink-0"
        :class="p.status === 'ok' ? 'text-primary' : 'text-muted'"
      />
      <!-- wide enough that a phone puts the buttons below -->
      <div class="grid min-w-0 flex-1 basis-60 gap-1">
        <div class="flex flex-wrap items-baseline justify-between gap-x-4">
          <span class="inline-flex flex-wrap items-center gap-2">
            <span class="font-medium" :class="p.status === 'ok' && 'text-highlighted'">{{
              label(p)
            }}</span>
            <UBadge v-if="isOpen(p)" color="primary" variant="subtle" size="sm">{{
              t('projects.current')
            }}</UBadge>
          </span>
          <span v-if="p.lastOpenedAt" class="text-sm text-muted">{{ ago(p.lastOpenedAt) }}</span>
        </div>
        <span class="text-sm break-all text-muted">{{ p.dir }}</span>
        <span v-if="p.status === 'missing'" class="text-sm font-medium text-error">{{
          t('projects.missing')
        }}</span>
        <span v-else class="flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <span>{{
            p.planCount === 1 ? t('projects.onePlan') : t('projects.plans', { n: p.planCount ?? 0 })
          }}</span>
          <template v-if="p.lastRun">
            <span aria-hidden="true">·</span>
            <span class="inline-flex items-center gap-1">
              <UIcon
                :name="p.lastRun.ok ? 'i-lucide-circle-check' : 'i-lucide-circle-x'"
                :class="p.lastRun.ok ? 'text-success' : 'text-error'"
              />
              {{ p.lastRun.ok ? t('projects.green') : t('projects.red') }}
            </span>
          </template>
        </span>
      </div>
      <div v-if="p.status === 'ok'" class="ml-9 flex gap-2 sm:ml-0">
        <UButton
          v-if="isOpen(p)"
          color="neutral"
          variant="outline"
          size="sm"
          :aria-label="t('projects.showLabel', { name: label(p) })"
          to="/"
        >
          {{ t('projects.show') }}
        </UButton>
        <UButton
          v-else
          size="sm"
          :aria-label="t('projects.openOneLabel', { name: label(p) })"
          @click="openListed(p)"
        >
          {{ t('projects.openOne') }}
        </UButton>
      </div>
      <div v-else class="ml-9 flex gap-2 sm:ml-0">
        <UButton color="neutral" variant="outline" size="sm" @click="choose('find', p)">
          {{ t('projects.find') }}
        </UButton>
        <UButton
          color="neutral"
          variant="ghost"
          size="sm"
          @click="((deleteData = false), (doomed = p))"
        >
          {{ t('projects.remove') }}
        </UButton>
      </div>
    </li>
  </ul>
  <ConfirmModal
    :open="!!doomed"
    :title="t('projects.removeTitle', { name: doomed ? label(doomed) : '' })"
    :description="t('projects.removeText')"
    :cancel="t('projects.cancel')"
    :confirm="t('projects.confirmRemove')"
    @answer="remove"
  >
    <UCheckbox v-model="deleteData" :label="t('projects.deleteData')" />
  </ConfirmModal>
</template>
