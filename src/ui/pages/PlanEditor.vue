<script setup lang="ts">
import { useToast } from '@nuxt/ui/composables'
import { computed, nextTick, provide, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { LOCALES } from '../../core/locales.js'
import { stepPhrase } from '../../core/phrases.js'
import { secretRefName, stepValue } from '../../core/refs.js'
import { PlanSchema, zodIssues, type Plan, type Step } from '../../core/schema.js'
import { api, ApiError } from '../api.js'
import { projectChanged } from '../app-mode.js'
import ActionPicker from '../components/ActionPicker.vue'
import ConfirmModal from '../components/ConfirmModal.vue'
import LaunchAlert from '../components/LaunchAlert.vue'
import RecordingPanel from '../components/RecordingPanel.vue'
import ReloadBanner from '../components/ReloadBanner.vue'
import RunOptions from '../components/RunOptions.vue'
import StepRow from '../components/StepRow.vue'
import { errorText, focusFailure, planIssueText } from '../errors.js'
import {
  emptyStep,
  isShown,
  issuesByStep,
  moveStep,
  SECRETS,
  unnamedSecrets,
} from '../lib/step-form.js'
import { useLaunch, type RunHow } from '../lib/launch.js'
import { useLeaveGuard } from '../lib/leave-guard.js'
import { reloadProject } from '../project.js'

type Issue = { path: string; message: string }
const props = defineProps<{ slug: string }>()
const route = useRoute()
/** The plan whose `?step=N` is still to be shown: only when it was opened by that link. */
let stepAsked = route.query.step ? props.slug : undefined
const i18n = useI18n()
const { t } = i18n
const toast = useToast()

let nextId = 0 // rows keep their id when moved, so focus and field state move with them
const name = ref('')
const rows = ref<{ id: number; step: Step; secret: boolean }[]>([])
const version = ref('')
const saved = ref('')
const loaded = ref(false)
const loadIssues = ref<string[]>([])
const issues = ref<Issue[]>([])
const failure = ref('')
const conflict = ref(false)
const busy = ref(false)
const secretNames = ref<string[]>([])
const secretsWithValue = ref<string[]>()
const secretsFailure = ref('')
provide(SECRETS, { names: secretNames, withValue: secretsWithValue, failure: secretsFailure })
const nameInput = ref<{ inputRef: HTMLInputElement | null }>()

const plan = computed<Plan>(() => ({
  version: 1,
  name: name.value,
  steps: rows.value.map((r) => r.step),
}))
const dirty = computed(() => loaded.value && JSON.stringify(plan.value) !== saved.value)
const shown = (i: Issue) =>
  i.path === 'name' || isShown(i.path.replace(/^steps\.\d+\.?/, '') || '-')
const byStep = computed(() => issuesByStep(issues.value.filter(shown)))
const nameError = computed(() => issues.value.some((i) => i.path === 'name'))
// whole-step issues and fields the form does not show: listed in the summary
const others = computed(() => issues.value.filter((i) => !shown(i)))

async function load() {
  loaded.value = false
  loadIssues.value = []
  conflict.value = false
  issues.value = []
  failure.value = ''
  try {
    const r = await api<{ plan: Plan; version: string }>(
      'GET',
      `/api/plans/${encodeURIComponent(props.slug)}`,
    )
    name.value = r.plan.name
    rows.value = r.plan.steps.map((step) => ({
      id: nextId++,
      step,
      secret: secretRefName(stepValue(step) ?? '') !== undefined,
    }))
    version.value = r.version
    saved.value = JSON.stringify(plan.value)
    loaded.value = true
    // ?step=N&phrase=… (from a failure in a report): that step opens, ready to fix
    const asked = stepAsked === props.slug ? askedStep() : undefined
    stepAsked = undefined // a reload (after a conflict) leaves the keyboard where it goes
    if (asked) {
      openId.value = asked.id
      await focusIn(asked.id, '[data-edit]')
      document.querySelector(`[data-row="${asked.id}"]`)?.scrollIntoView({ block: 'center' })
    }
  } catch (e) {
    loadIssues.value =
      e instanceof ApiError && e.code === 'invalid'
        ? ((e.details.issues ?? []) as Issue[]).map((i) => planIssueText(i, i18n))
        : [errorText(e, i18n)]
  }
}
/**
 * The step a report's link names: number N, unless the plan changed since the run, then the step with the phrase it
 * ran as (in either language); none when the plan no longer has it, which `stepGone` says.
 */
const stepGone = ref('')
function askedStep() {
  const at = rows.value[Number(route.query.step) - 1]
  const phrase = route.query.phrase
  if (typeof phrase !== 'string') return at
  const ranAs = (r: { step: Step }) => LOCALES.some((l) => stepPhrase(r.step, l) === phrase)
  const found = at && ranAs(at) ? at : rows.value.find(ranAs)
  if (!found) stepGone.value = phrase
  return found
}
watch(() => props.slug, load, { immediate: true })
// changed elsewhere (the assistant): shown at once when nothing here is unsaved; otherwise saving tells (conflict)
watch(projectChanged, async () => {
  if (!loaded.value || dirty.value || busy.value) return
  const r = await api<{ version: string }>(
    'GET',
    `/api/plans/${encodeURIComponent(props.slug)}`,
  ).catch(() => undefined)
  if (r && r.version !== version.value && !dirty.value) await load()
})
// the secret pickers only: a failure here must not block the editor
api<{ name: string; set: boolean }[]>('GET', '/api/secrets').then(
  (s) => {
    secretNames.value = s.map((x) => x.name)
    secretsWithValue.value = s.filter((x) => x.set).map((x) => x.name)
  },
  (e: unknown) => (secretsFailure.value = errorText(e, i18n)),
)

async function reload() {
  await load()
  await nextTick()
  nameInput.value?.inputRef?.focus()
}

/** Opens the first step to fix (the others say they are), then takes the keyboard to the first problem. */
function showFailure() {
  const first = Math.min(...byStep.value.keys())
  if (Number.isFinite(first)) openId.value = rows.value[first]?.id
  return focusFailure()
}

/** Saves the plan; true once it is on disk. */
async function save(): Promise<boolean> {
  failure.value = ''
  const checked = PlanSchema.safeParse(plan.value)
  issues.value = [
    ...(checked.success ? [] : zodIssues(checked.error)),
    ...unnamedSecrets(rows.value),
  ]
  if (!checked.success || issues.value.length) return showFailure().then(() => false)
  const sent = JSON.stringify(plan.value) // edits typed during the request stay unsaved
  busy.value = true
  try {
    const r = await api<{ version: string }>(
      'PUT',
      `/api/plans/${encodeURIComponent(props.slug)}`,
      { plan: checked.data, version: version.value },
    )
    version.value = r.version
    saved.value = sent
    toast.add({ title: t('plan.saved'), color: 'success', icon: 'i-lucide-circle-check' })
    // saved already: a failed refresh of the plan list only shows on the Plans page
    reloadProject().catch(() => undefined)
    return true
  } catch (e) {
    if (e instanceof ApiError && e.code === 'conflict') {
      conflict.value = true
      await nextTick()
      document.querySelector<HTMLElement>('main [data-conflict] button')?.focus()
      return false
    } else if (e instanceof ApiError && e.code === 'invalid')
      issues.value = (e.details.issues ?? []) as Issue[]
    else failure.value = errorText(e, i18n)
    await showFailure()
    return false
  } finally {
    busy.value = false
  }
}

const { launching, failure: launchFailure, launch } = useLaunch()
// unsaved edits are saved first: never run an older version than the one on screen
async function run(how: RunHow = {}) {
  if (dirty.value) {
    if (!(await save())) return
  } else {
    // a stale "not saved" alert would take the keyboard from a launch failure
    failure.value = ''
    issues.value = []
  }
  await launch([props.slug], how)
}
const runningDifferently = ref(false)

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
  const next = rows.value[i] // the step that took its place; after the last one: "Add a step"
  if (next) return focusIn(next.id, '[data-edit]')
  return nextTick(() => document.querySelector<HTMLElement>('main [data-add]')?.focus())
}
/** The one step shown with its fields; the others read as phrases. */
const openId = ref<number>()
function toggle(id: number) {
  openId.value = openId.value === id ? undefined : id
  if (openId.value === id) return focusIn(id, 'button[role="combobox"]')
}

/** "Add a step" opens the actions window; the step is added once an action is chosen. */
const picking = ref(false)
function add(action: Step['action']) {
  const id = nextId++
  rows.value.push({ id, step: emptyStep(action), secret: false })
  openId.value = id
  // the first field to fill, not the action just chosen
  return focusIn(id, 'input:not([type="checkbox"]):not([role="combobox"])')
}

/** Steps from a recording, appended unsaved; their new secrets join the pickers. */
function addRecorded(steps: Step[], newSecrets: string[]) {
  rows.value.push(
    ...steps.map((step) => ({
      id: nextId++,
      step,
      secret: secretRefName(stepValue(step) ?? '') !== undefined,
    })),
  )
  issues.value = []
  secretNames.value = [...new Set([...secretNames.value, ...newSecrets])].sort()
  // the recording saved their values already
  if (secretsWithValue.value) secretsWithValue.value = [...secretsWithValue.value, ...newSecrets]
}

/** The page step `i` acts on: the address of the last "Go to" before it, or the home page. */
function pageOf(i: number): string {
  const go = rows.value.slice(0, i).findLast((r) => r.step.action === 'goto')?.step
  return go?.action === 'goto' && go.path ? go.path : '/' // a path still being typed: the home page
}
const { asking, answer } = useLeaveGuard(dirty)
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
  <UAlert
    v-if="stepGone"
    class="mt-6"
    color="warning"
    variant="subtle"
    icon="i-lucide-search-x"
    :description="t('plan.stepGone', { phrase: stepGone })"
    role="status"
  />
  <!-- only once the plan is loaded: a recording finished meanwhile would be appended to an empty plan, then lost -->
  <form
    v-else-if="loaded && !loadIssues.length"
    class="mt-8 grid gap-8"
    novalidate
    @submit.prevent="save"
  >
    <ReloadBanner v-if="conflict" data-conflict @reload="reload" />
    <UFormField :label="t('plan.name')" :error="nameError && t('plan.invalid.name')" required>
      <UInput ref="nameInput" v-model="name" class="w-full" autocomplete="off" />
    </UFormField>
    <section :aria-label="t('plan.steps')">
      <ol class="grid gap-4">
        <li v-for="(row, i) in rows" :key="row.id" :data-row="row.id">
          <StepRow
            v-model="row.step"
            v-model:secret="row.secret"
            :n="i + 1"
            :count="rows.length"
            :issues="byStep.get(i) ?? []"
            :open="openId === row.id"
            :pick-from="pageOf(i)"
            @move="(by) => move(i, by)"
            @remove="remove(i)"
            @toggle="toggle(row.id)"
          />
        </li>
      </ol>
      <UButton
        class="mt-4"
        color="neutral"
        variant="outline"
        icon="i-lucide-plus"
        data-add
        @click="picking = true"
      >
        {{ t('plan.add') }}
      </UButton>
      <ActionPicker v-model:open="picking" @pick="add" />
      <RecordingPanel
        :key="slug"
        class="mt-4"
        :slug="slug"
        :steps="plan.steps"
        @add="addRecorded"
      />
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
      <LaunchAlert v-if="launchFailure" class="mb-4" :failure="launchFailure" />
      <div class="flex flex-wrap gap-3">
        <UButton type="submit" :loading="busy" icon="i-lucide-save">{{ t('common.save') }}</UButton>
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-play"
          :loading="launching"
          :disabled="busy"
          @click="run()"
          >{{ t('plan.run') }}</UButton
        >
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-sliders-horizontal"
          data-run-options
          :disabled="busy || launching"
          @click="runningDifferently = true"
          >{{ t('runOptions.open') }}</UButton
        >
        <RunOptions v-model:open="runningDifferently" @run="run" />
      </div>
    </div>
  </form>
  <ConfirmModal
    :open="asking()"
    :title="t('plan.leaveTitle')"
    :description="t('plan.leaveText')"
    :cancel="t('plan.stay')"
    :confirm="t('plan.leave')"
    @answer="answer"
  />
</template>
