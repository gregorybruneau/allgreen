<script setup lang="ts">
// "Record in browser": starts a recording session, lists its steps live (polled every second) and hands the
// finished steps to the editor. A session already open when the editor loads is picked up again.
import { computed, nextTick, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { stepPhrase, type Locale } from '../../core/phrases.js'
import type { RecordingView } from '../../core/recorder.js'
import type { Step } from '../../core/schema.js'
import { api, ApiError } from '../api.js'
import { errorText } from '../errors.js'
import { appendRecorded } from '../lib/step-form.js'
import { inspection } from '../project.js'

type Finished = RecordingView & { newSecrets: string[]; plan: string }
/** `GET /api/recording`: the session (or its waiting result) with the plan that owns it, or nothing. */
type Polled =
  (RecordingView & { plan: string }) | { status: 'finished'; plan: string } | { status: 'idle' }
const props = defineProps<{ slug: string; steps: Step[] }>()
const emit = defineEmits<{ add: [steps: Step[], newSecrets: string[]] }>()
const i18n = useI18n()
const { t, locale } = i18n

const view = ref<RecordingView | null>(null)
const done = ref<{ count: number; newSecrets: string[]; skipped: RecordingView['skipped'] }>()
const failure = ref('')
const other = ref<string>() // slug of the plan whose recording is open, when not this one
const said = ref('')
const starting = ref(false)
const finishing = ref(false)
const root = ref<HTMLElement>()
let known: number | undefined // steps already announced; unknown until a session is started here
let timer: ReturnType<typeof setTimeout> | undefined
let alive = true

const phrase = (s: Step) => stepPhrase(s, locale.value as Locale)
const otherName = computed(() => {
  const p = inspection.value?.plans.find((x) => x.slug === other.value)
  return p && 'plan' in p ? p.plan.name : other.value
})
const skipped = computed(() => view.value?.skipped ?? done.value?.skipped ?? [])
const signedIn = computed(() => {
  const id = view.value?.signedInFrom
  if (id) {
    // a run id is its start instant, with dashes for the time separators
    const date = new Date(id.replace(/T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/, 'T$1:$2:$3.$4Z'))
    const when = date.toLocaleString(locale.value, { dateStyle: 'long', timeStyle: 'short' })
    return t('recording.signedIn', { date: when })
  }
  return inspection.value?.project?.loginPlan ? t('recording.noSession') : ''
})
// the session starts where the plan last went, so its first step is usually already in the plan
const startPath = computed(() => props.steps.findLast((s) => s.action === 'goto')?.path ?? '/')

const focus = (sel: string) => nextTick(() => root.value?.querySelector<HTMLElement>(sel)?.focus())

function show(v: Polled) {
  other.value = v.status !== 'idle' && v.plan !== props.slug ? v.plan : undefined
  if (v.status === 'idle' || other.value) {
    view.value = null
    // another plan's session: never finished from here, followed until it ends
    if (other.value) timer = setTimeout(poll, 1000)
    return
  }
  if (v.status === 'finished') {
    // the window was closed, or a result is waiting for this plan; shown, a failed finish keeps "Finish" to retry
    if ('steps' in v) view.value = v
    return finish()
  }
  const added = known === undefined ? [] : v.steps.slice(known)
  if (added.length)
    said.value = added.map((s) => t('recording.added', { phrase: phrase(s) })).join(' ')
  known = v.steps.length // a fill grows letter by letter in place: announced once
  view.value = v
  timer = setTimeout(poll, 1000)
}

async function poll() {
  try {
    const v = await api<Polled>('GET', '/api/recording')
    if (!alive || finishing.value) return
    failure.value = ''
    await show(v)
  } catch (e) {
    if (!alive) return
    failure.value = errorText(e, i18n)
    if (view.value || other.value) timer = setTimeout(poll, 1000) // keep trying while a session is shown
  }
}

async function start() {
  failure.value = ''
  done.value = undefined
  starting.value = true
  try {
    const v = await api<Polled & { status: 'recording' }>('POST', '/api/recording', {
      path: startPath.value,
      plan: props.slug,
    })
    if (!alive) return
    known = v.steps.length
    said.value = t('recording.started')
    show(v)
    await focus('[data-finish]')
  } catch (e) {
    failure.value = errorText(e, i18n)
  } finally {
    starting.value = false
  }
}

async function finish() {
  if (finishing.value) return // one call at a time: a second one would find no session
  clearTimeout(timer)
  finishing.value = true
  failure.value = ''
  try {
    const r = await api<Finished>('POST', '/api/recording/finish')
    // left meanwhile: the server keeps the result until this plan's editor comes back for it
    if (!alive || r.plan !== props.slug) return
    const added = appendRecorded(props.steps, r.steps).slice(props.steps.length)
    emit('add', added, r.newSecrets)
    // appended: the server may drop it (if this fails, a reload appends it again to the reloaded plan)
    api('POST', '/api/recording/ack', { plan: props.slug }).catch(() => undefined)
    view.value = null
    done.value = { count: added.length, newSecrets: r.newSecrets, skipped: r.skipped }
    said.value = t('recording.done', added.length)
    await focus('[data-close]')
  } catch (e) {
    if (e instanceof ApiError && e.code === 'noRecording') view.value = null
    // otherwise the session is kept: "Finish" tries again
    failure.value = errorText(e, i18n)
  } finally {
    finishing.value = false
  }
}

function close() {
  done.value = undefined
  return focus('[data-record]')
}

void poll()
onUnmounted(() => {
  alive = false
  clearTimeout(timer)
})
</script>

<template>
  <div ref="root" class="grid gap-4">
    <p class="sr-only" aria-live="polite">{{ said }}</p>
    <div>
      <UButton
        color="neutral"
        variant="outline"
        icon="i-lucide-mouse-pointer-click"
        data-record
        :loading="starting"
        :disabled="!!view || !!other"
        @click="start"
        >{{ t('recording.start') }}</UButton
      >
    </div>
    <UAlert
      v-if="failure"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :description="failure"
      role="alert"
    />
    <p v-if="other">
      {{ t('recording.otherPlan', { name: otherName }) }}
      <ULink
        :to="`/plans/${encodeURIComponent(other)}`"
        class="font-medium text-primary underline"
        >{{ t('recording.openPlan', { name: otherName }) }}</ULink
      >
    </p>
    <section
      v-if="view || done"
      :aria-label="t('recording.title')"
      class="grid gap-3 rounded-lg border border-default p-4"
    >
      <template v-if="view">
        <h2 class="flex items-center gap-2 text-lg font-semibold">
          <UIcon name="i-lucide-circle-dot" class="size-5 text-error" />{{ t('recording.title') }}
        </h2>
        <p>{{ t('recording.intro') }}</p>
        <p v-if="signedIn" class="text-sm text-muted">{{ signedIn }}</p>
        <h3 class="font-medium">{{ t('recording.steps') }}</h3>
        <ol v-if="view.steps.length" class="list-decimal pl-6">
          <li v-for="(s, i) in view.steps" :key="i">{{ phrase(s) }}</li>
        </ol>
        <p v-else class="text-muted">{{ t('recording.none') }}</p>
      </template>
      <template v-else-if="done">
        <h2 class="flex items-center gap-2 text-lg font-semibold">
          <UIcon name="i-lucide-circle-check" class="size-5 text-success" />{{
            t('recording.finished')
          }}
        </h2>
        <p>
          {{ t('recording.done', done.count) }}
          <template v-if="done.count">{{ t('recording.review') }}</template>
        </p>
        <p v-if="done.newSecrets.length">
          {{ t('recording.newSecrets', { names: done.newSecrets.join(', ') }) }}
          <ULink to="/secrets" class="font-medium text-primary underline">{{
            t('errors.secretsLink')
          }}</ULink>
        </p>
      </template>
      <template v-if="skipped.length">
        <h3 class="font-medium">{{ t('recording.skipped') }}</h3>
        <ul :aria-label="t('recording.skipped')" class="list-disc pl-6">
          <li v-for="(s, i) in skipped" :key="i">
            {{ t(`recording.skip.${s.reason}`) }}
            <template v-if="s.hint">{{ t('recording.element', { name: s.hint }) }}</template>
          </li>
        </ul>
      </template>
      <div>
        <UButton
          v-if="view"
          icon="i-lucide-square"
          data-finish
          :loading="finishing"
          @click="finish"
        >
          {{ t('recording.finish') }}
        </UButton>
        <UButton v-else color="neutral" variant="outline" data-close @click="close">
          {{ t('recording.close') }}
        </UButton>
      </div>
    </section>
  </div>
</template>
