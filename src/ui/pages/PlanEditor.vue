<script setup lang="ts">
import { useToast } from '@nuxt/ui/composables'
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import { PlanSchema, type Plan, type Step } from '../../core/schema.js'
import { api, ApiError } from '../api.js'
import ConfirmModal from '../components/ConfirmModal.vue'
import ReloadBanner from '../components/ReloadBanner.vue'
import StepRow from '../components/StepRow.vue'
import { errorText, focusFailure, planIssueText } from '../errors.js'
import { emptyStep, issuesByStep, moveStep, planIssues } from '../lib/step-form.js'
import { reloadProject } from '../project.js'

type Issue = { path: string; message: string }
const props = defineProps<{ slug: string }>()
const i18n = useI18n()
const { t } = i18n
const toast = useToast()

let nextId = 0 // rows keep their id when moved, so focus and field state move with them
const name = ref('')
const rows = ref<{ id: number; step: Step }[]>([])
const version = ref('')
const saved = ref('')
const loaded = ref(false)
const loadIssues = ref<string[]>([])
const issues = ref<Issue[]>([])
const failure = ref('')
const conflict = ref(false)
const busy = ref(false)
const secretNames = ref<string[]>([])

const plan = computed<Plan>(() => ({
  version: 1,
  name: name.value,
  steps: rows.value.map((r) => r.step),
}))
const dirty = computed(() => loaded.value && JSON.stringify(plan.value) !== saved.value)
const byStep = computed(() => issuesByStep(issues.value))
const nameError = computed(() => issues.value.some((i) => i.path === 'name'))
const others = computed(() =>
  issues.value.filter((i) => i.path !== 'name' && !/^steps\.\d+/.test(i.path)),
)

async function load() {
  loaded.value = false
  conflict.value = false
  issues.value = []
  failure.value = ''
  try {
    const [r, s] = await Promise.all([
      api<{ plan: Plan; version: string }>('GET', `/api/plans/${encodeURIComponent(props.slug)}`),
      api<{ name: string }[]>('GET', '/api/secrets'),
    ])
    name.value = r.plan.name
    rows.value = r.plan.steps.map((step) => ({ id: nextId++, step }))
    version.value = r.version
    secretNames.value = s.map((x) => x.name)
    saved.value = JSON.stringify(plan.value)
    loaded.value = true
  } catch (e) {
    loadIssues.value =
      e instanceof ApiError && e.code === 'invalid'
        ? ((e.details.issues ?? []) as Issue[]).map((i) => planIssueText(i, i18n))
        : [errorText(e, i18n)]
  }
}
watch(() => props.slug, load, { immediate: true })

async function save() {
  failure.value = ''
  const checked = PlanSchema.safeParse(plan.value)
  issues.value = checked.success ? [] : planIssues(checked.error)
  if (!checked.success) return focusFailure()
  busy.value = true
  try {
    const r = await api<{ version: string }>(
      'PUT',
      `/api/plans/${encodeURIComponent(props.slug)}`,
      { plan: checked.data, version: version.value },
    )
    version.value = r.version
    saved.value = JSON.stringify(plan.value)
    toast.add({ title: t('plan.saved'), color: 'success', icon: 'i-lucide-circle-check' })
    await reloadProject()
  } catch (e) {
    if (e instanceof ApiError && e.code === 'conflict') conflict.value = true
    else if (e instanceof ApiError && e.code === 'invalid')
      issues.value = (e.details.issues ?? []) as Issue[]
    else failure.value = errorText(e, i18n)
    await focusFailure()
  } finally {
    busy.value = false
  }
}

const focusIn = (id: number, sel: string) =>
  nextTick(() => document.querySelector<HTMLElement>(`[data-row="${id}"] ${sel}`)?.focus())

function move(i: number, by: -1 | 1) {
  const id = rows.value[i]?.id ?? -1
  rows.value = moveStep(rows.value, i, i + by)
  issues.value = [] // they point at step numbers
  // the pressed button may now be disabled (first or last): then the other one
  const end = by < 0 ? i + by === 0 : i + by === rows.value.length - 1
  return focusIn(id, `[data-move="${end ? -by : by}"]`)
}
function remove(i: number) {
  rows.value.splice(i, 1)
  issues.value = []
  const next = rows.value[i] ?? rows.value[i - 1]
  return next ? focusIn(next.id, 'button[role="combobox"]') : undefined
}
function add() {
  const id = nextId++
  rows.value.push({ id, step: emptyStep('click') })
  return focusIn(id, 'button[role="combobox"]')
}

// Unsaved changes: ask in the page before leaving (another page, or another plan by the history).
const leaving = ref<(ok: boolean) => void>()
const guard = () => !dirty.value || new Promise<boolean>((r) => (leaving.value = r))
onBeforeRouteLeave(guard)
onBeforeRouteUpdate(guard)
function answer(ok: boolean) {
  leaving.value?.(ok)
  leaving.value = undefined
}
</script>

<template>
  <ULink to="/" class="inline-flex items-center gap-1 text-sm text-muted hover:text-default">
    <UIcon name="i-lucide-arrow-left" class="size-4" />{{ t('plan.back') }}
  </ULink>
  <h1 class="mt-3 text-2xl font-semibold tracking-tight">{{ name || slug }}</h1>
  <UAlert
    v-if="loadIssues.length"
    class="mt-6"
    color="error"
    variant="subtle"
    icon="i-lucide-file-warning"
    :title="t('common.loadFailed')"
    role="alert"
  >
    <template #description>
      <ul class="list-disc pl-5">
        <li v-for="text in loadIssues" :key="text">{{ text }}</li>
      </ul>
    </template>
  </UAlert>
  <p v-else-if="!loaded" class="mt-6 text-muted">{{ t('common.loading') }}</p>
  <form v-else class="mt-8 grid gap-8" novalidate @submit.prevent="save">
    <ReloadBanner v-if="conflict" @reload="load" />
    <UFormField :label="t('plan.name')" :error="nameError && t('plan.invalid.name')" required>
      <UInput v-model="name" class="w-full" autocomplete="off" />
    </UFormField>
    <section :aria-label="t('plan.steps')">
      <ol class="grid gap-4">
        <li v-for="(row, i) in rows" :key="row.id" :data-row="row.id">
          <StepRow
            v-model="row.step"
            v-model:names="secretNames"
            :n="i + 1"
            :count="rows.length"
            :issues="byStep.get(i) ?? []"
            @move="(by) => move(i, by)"
            @remove="remove(i)"
          />
        </li>
      </ol>
      <UButton class="mt-4" color="neutral" variant="outline" icon="i-lucide-plus" @click="add">
        {{ t('plan.add') }}
      </UButton>
    </section>
    <UAlert
      v-if="failure || others.length"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="t('plan.notSaved')"
      :description="failure || others.map((i) => planIssueText(i, i18n)).join(' ')"
      role="alert"
      tabindex="-1"
      data-failure
    />
    <div
      class="sticky bottom-0 -mx-2 border-t border-default bg-default/90 px-2 py-4 backdrop-blur"
    >
      <UButton type="submit" :loading="busy" icon="i-lucide-save">{{ t('common.save') }}</UButton>
    </div>
  </form>
  <ConfirmModal
    :open="!!leaving"
    :title="t('plan.leaveTitle')"
    :description="t('plan.leaveText')"
    :cancel="t('plan.stay')"
    :confirm="t('plan.leave')"
    @answer="answer"
  />
</template>
