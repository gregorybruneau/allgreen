<script setup lang="ts">
import { useToast } from '@nuxt/ui/composables'
import ExportDialog from '../components/ExportDialog.vue'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { api } from '../api.js'
import { projectChanged } from '../app-mode.js'
import ConfirmModal from '../components/ConfirmModal.vue'
import LaunchAlert from '../components/LaunchAlert.vue'
import { errorText, focusFailure, planIssueText } from '../errors.js'
import { useFormErrors } from '../form-errors.js'
import { useLaunch } from '../lib/launch.js'
import { inspection, reloadProject } from '../project.js'

const i18n = useI18n()
const { t, locale } = i18n
const toast = useToast()
const router = useRouter()
const { errors, other, clear, show } = useFormErrors(['name'])
const { launching, failure: launchFailure, launch } = useLaunch()
/** The Run all menu's box: every way of running all plans keeps the network of passed plans too. */
const keepHar = ref(false)
const withHar = () => (keepHar.value ? { har: true as const } : {})
const newName = ref('')
const busy = ref(false)
const failure = ref('')
const doomed = ref({ slug: '', name: '' })
const asking = ref(false)
const newInput = ref<{ inputRef: HTMLInputElement | null }>()

onMounted(() => reloadProject().catch((e: unknown) => (failure.value = errorText(e, i18n))))

// each plan's last run: the most recent one that included it (a failed read leaves them unsaid)
const runs = ref<
  { id: string; startedAt: string; status: string; plans?: Record<string, boolean> }[]
>([])
const loadRuns = async () =>
  (runs.value = await api<typeof runs.value>('GET', '/api/runs').catch(() => []))
onMounted(loadRuns)
watch(projectChanged, loadRuns) // the plans themselves come with reloadProject
function lastRun(slug: string) {
  const run = runs.value.find((r) => r.status === 'done' && r.plans && slug in r.plans)
  const date = (s: string) =>
    new Date(s).toLocaleString(locale.value, { dateStyle: 'medium', timeStyle: 'short' })
  return run && { id: run.id, ok: run.plans![slug]!, date: date(run.startedAt) }
}
const plans = computed(() =>
  (inspection.value?.plans ?? []).flatMap((p) => ('leftover' in p ? [] : [p])),
)
// what a sync service left in plans/: explained, neither a plan nor deletable here
const leftovers = computed(() =>
  (inspection.value?.plans ?? []).flatMap((p) => ('leftover' in p ? [p] : [])),
)
const loginPlan = computed(() => inspection.value?.project?.loginPlan)
/** Every plan filmed, pointer drawn; a project that reduces motion is told its videos will not show animations. */
function filmAll() {
  if (inspection.value?.project?.conditions?.reducedMotion)
    toast.add({
      title: t('runOptions.reducedMotion'),
      color: 'warning',
      icon: 'i-lucide-triangle-alert',
    })
  void launch(undefined, { film: { pointer: true }, ...withHar() })
}

async function create() {
  busy.value = true
  try {
    const { slug } = await api<{ slug: string }>('POST', '/api/plans', { name: newName.value })
    clear()
    await reloadProject()
    await router.push(`/plans/${slug}`)
  } catch (e) {
    await show(e)
  } finally {
    busy.value = false
  }
}

async function remove(ok: boolean) {
  asking.value = false
  if (!ok) return
  const plan = doomed.value
  const at = plans.value.findIndex((p) => p.slug === plan.slug)
  failure.value = ''
  try {
    await api('DELETE', `/api/plans/${encodeURIComponent(plan.slug)}`)
    await reloadProject()
    toast.add({ title: t('plans.deleted'), color: 'success', icon: 'i-lucide-circle-check' })
    // the keyboard goes to the plan that took its place, else the one before, else "New plan name"
    await nextTick()
    const rows = document.querySelectorAll('main [data-plan]')
    const row = rows[at] ?? rows[at - 1]
    ;(row?.querySelector<HTMLElement>('a, button') ?? newInput.value?.inputRef)?.focus()
  } catch (e) {
    failure.value = errorText(e, i18n)
    await focusFailure()
  }
}
const exporting = ref(false)
</script>

<template>
  <div class="flex flex-wrap items-start justify-between gap-4">
    <h1 class="text-2xl font-semibold tracking-tight">{{ t('plans.title') }}</h1>
    <div class="flex flex-wrap gap-2">
      <UButton
        v-if="plans.length"
        color="neutral"
        variant="outline"
        icon="i-lucide-package"
        @click="exporting = true"
        >{{ t('plans.export') }}</UButton
      >
      <UFieldGroup v-if="plans.length" data-run-all>
        <UButton icon="i-lucide-play" :loading="launching" @click="launch(undefined, withHar())">{{
          t('plans.runAll')
        }}</UButton>
        <!-- every plan in one run, so one report to send -->
        <UDropdownMenu
          :modal="false"
          :items="[
            [
              {
                label: t('runOptions.everyStep'),
                icon: 'i-lucide-camera',
                onSelect: () => launch(undefined, { everyStep: true, ...withHar() }),
              },
              {
                // the pointer drawn: a plan's own options let it be left out
                label: t('runOptions.film'),
                icon: 'i-lucide-video',
                onSelect: filmAll,
              },
            ],
            [
              {
                // ticked, it stays open: then Run all or one of the ways above
                type: 'checkbox',
                label: t('runOptions.harAll'),
                // a box that shows it can be ticked, empty or not
                icon: keepHar ? 'i-lucide-square-check' : 'i-lucide-square',
                checked: keepHar,
                onUpdateChecked: (v: boolean) => (keepHar = v),
                onSelect: (e: Event) => e.preventDefault(),
              },
            ],
          ]"
        >
          <UButton icon="i-lucide-chevron-down" :aria-label="t('plans.runAllOther')" />
        </UDropdownMenu>
      </UFieldGroup>
    </div>
  </div>
  <ExportDialog v-model:open="exporting" />
  <p class="mt-2 text-muted">{{ t('plans.intro') }}</p>
  <LaunchAlert v-if="launchFailure" class="mt-6" :failure="launchFailure" />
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
  <form
    class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-start"
    novalidate
    @submit.prevent="create"
  >
    <UFormField :label="t('plans.newName')" :error="errors.name" class="sm:w-80">
      <UInput ref="newInput" v-model="newName" class="w-full" autocomplete="off" />
    </UFormField>
    <UButton type="submit" :loading="busy" icon="i-lucide-plus" class="sm:mt-6">{{
      t('plans.create')
    }}</UButton>
  </form>
  <p v-if="other.length" class="mt-3 text-sm text-error" role="alert" tabindex="-1" data-failure>
    {{ other.join(' ') }}
  </p>
  <p v-if="!plans.length && !leftovers.length" class="mt-8 text-muted">{{ t('plans.empty') }}</p>
  <ul v-else class="mt-8 divide-y divide-default rounded-lg border border-default">
    <li
      v-for="p in plans"
      :key="p.slug"
      data-plan
      class="flex items-start justify-between gap-4 p-4"
    >
      <div v-if="'plan' in p" class="grid gap-1">
        <div class="flex flex-wrap items-center gap-2">
          <ULink :to="`/plans/${p.slug}`" class="font-medium text-highlighted hover:underline">{{
            p.plan.name
          }}</ULink>
          <UBadge
            v-if="p.slug === loginPlan"
            color="primary"
            variant="subtle"
            icon="i-lucide-log-in"
            :label="t('plans.login')"
            :title="t('plans.loginHelp')"
          />
        </div>
        <span class="flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <span>{{
            p.plan.steps.length === 1
              ? t('plans.oneStep')
              : t('plans.steps', { n: p.plan.steps.length })
          }}</span>
          <span aria-hidden="true">·</span>
          <ULink
            v-if="lastRun(p.slug)"
            :to="`/runs/${lastRun(p.slug)!.id}`"
            class="inline-flex items-center gap-1 hover:underline"
            :class="lastRun(p.slug)!.ok ? 'text-success' : 'text-error'"
          >
            <UIcon
              :name="lastRun(p.slug)!.ok ? 'i-lucide-circle-check' : 'i-lucide-circle-x'"
              class="size-4"
            />{{
              t(lastRun(p.slug)!.ok ? 'plans.lastPassed' : 'plans.lastFailed', {
                date: lastRun(p.slug)!.date,
              })
            }}
          </ULink>
          <span v-else>{{ t('plans.neverRun') }}</span>
        </span>
      </div>
      <div v-else class="grid gap-1">
        <div class="flex flex-wrap items-center gap-2">
          <span class="font-medium">{{ p.slug }}</span>
          <UBadge
            color="error"
            variant="subtle"
            icon="i-lucide-wrench"
            :label="t('plans.broken')"
          />
        </div>
        <span class="text-sm text-muted">{{ t('plans.file', { file: p.slug }) }}</span>
        <ul class="list-disc pl-5 text-sm text-error">
          <li v-for="i in p.error.issues" :key="i.path + i.message">
            {{ planIssueText(i, i18n) }}
          </li>
        </ul>
      </div>
      <div class="flex shrink-0 gap-1">
        <!-- the name opens the plan too, but a pencil says it can be changed -->
        <UButton
          v-if="'plan' in p"
          :to="`/plans/${p.slug}`"
          color="neutral"
          variant="ghost"
          icon="i-lucide-pencil"
          :aria-label="t('plans.edit', { name: p.plan.name })"
        />
        <UButton
          v-if="'plan' in p"
          color="neutral"
          variant="ghost"
          icon="i-lucide-play"
          :aria-label="t('plans.runOne', { name: p.plan.name })"
          :disabled="launching"
          @click="launch([p.slug])"
        />
        <UButton
          v-if="p.slug !== loginPlan"
          color="neutral"
          variant="ghost"
          icon="i-lucide-trash-2"
          :aria-label="t('plans.delete', { name: 'plan' in p ? p.plan.name : p.slug })"
          @click="
            ((doomed = { slug: p.slug, name: 'plan' in p ? p.plan.name : p.slug }), (asking = true))
          "
        />
      </div>
    </li>
    <li v-for="l in leftovers" :key="l.slug" class="grid gap-1 p-4">
      <span class="font-medium break-all">{{ l.leftover === 'conflictCopy' ? l.slug : l.of }}</span>
      <span class="text-sm text-muted">{{
        l.leftover === 'conflictCopy'
          ? t('plans.conflictCopy', { of: l.of })
          : t('plans.notDownloaded')
      }}</span>
    </li>
  </ul>
  <ConfirmModal
    :open="asking"
    :title="t('plans.deleteTitle')"
    :description="t('plans.deleteText', { name: doomed.name })"
    :cancel="t('plans.cancel')"
    :confirm="t('plans.confirmDelete')"
    @answer="remove"
  />
</template>
