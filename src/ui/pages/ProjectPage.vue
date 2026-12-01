<script setup lang="ts">
import { useToast } from '@nuxt/ui/composables'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { BrowserName, Project, Target } from '../../core/schema.js'
import { api, ApiError } from '../api.js'
import ConfirmModal from '../components/ConfirmModal.vue'
import ReloadBanner from '../components/ReloadBanner.vue'
import TargetField from '../components/TargetField.vue'
import TimezonePicker from '../components/TimezonePicker.vue'
import { errorText, issueText } from '../errors.js'
import { useFormErrors } from '../form-errors.js'
import { useLeaveGuard } from '../lib/leave-guard.js'
import { inspection, reloadProject } from '../project.js'

const NONE = '_none' // no plan slug has an underscore
const BROWSERS = [
  { label: 'Chromium', value: 'chromium', description: 'Chrome, Edge' },
  { label: 'Firefox', value: 'firefox' },
  { label: 'WebKit', value: 'webkit', description: 'Safari' },
]

// a banner's fields, the specific ones first (the first that a path starts with takes its error)
const BANNER_FIELDS = Array.from({ length: 10 }, (_, i) =>
  ['shows', 'close'].flatMap((side) =>
    ['role', 'name', 'text', 'nth', 'hasText', 'frame.title', 'frame.nth', ''].map(
      (f) => `banners.${i}.${side}${f && `.${f}`}`,
    ),
  ),
).flat()

const i18n = useI18n()
const { t } = i18n
const toast = useToast()
const { errors, other, clear, show } = useFormErrors([
  'name',
  'baseUrl',
  'browsers',
  'devices',
  'basicAuth.username',
  'basicAuth.passwordSecret',
  'loginPlan',
  'run.retries',
  'run.patience',
  'run.maxFailures',
  'conditions.locale',
  'conditions.timezone',
  'conditions.desktopSize.width',
  'conditions.desktopSize.height',
  ...BANNER_FIELDS,
])
const form = reactive({
  name: '',
  baseUrl: '',
  browsers: [] as BrowserName[],
  devices: [] as string[],
  auth: false,
  username: '',
  passwordSecret: '',
  loginPlan: NONE,
  // as typed: empty means the default
  retries: '1',
  patience: '',
  maxFailures: '',
  banners: [] as { shows: Target; close: Target }[],
  pageErrors: false,
  // simulated conditions, as typed: empty means the browser's default
  locale: '',
  timezone: '',
  colorScheme: 'default',
  reducedMotion: false,
  width: '',
  height: '',
  chromium: 'chromium',
  badCertificates: false,
})
/** The conditions as the project file keeps them: only what differs from the browser's defaults. */
function conditions(): Project['conditions'] {
  const c = {
    ...(form.locale.trim() && { locale: form.locale.trim() }),
    ...(form.timezone.trim() && { timezone: form.timezone.trim() }),
    ...(form.colorScheme !== 'default' && { colorScheme: form.colorScheme as 'light' | 'dark' }),
    ...(form.reducedMotion && { reducedMotion: true as const }),
    ...((form.width || form.height) && {
      desktopSize: { width: Number(form.width), height: Number(form.height) },
    }),
    ...(form.chromium !== 'chromium' && { chromium: form.chromium as 'chrome' | 'msedge' }),
    ...(form.badCertificates && { badCertificates: true as const }),
  }
  return Object.keys(c).length ? c : undefined
}
// a banner's key stays when one above it goes: a pick in progress fills the right one
let nextKey = 0
const keys = ref<number[]>([])
watch(
  () => form.banners.length,
  (n) => {
    while (keys.value.length < n) keys.value.push(nextKey++)
    keys.value.length = n
  },
  { immediate: true },
)
function removeBanner(i: number) {
  form.banners.splice(i, 1)
  keys.value.splice(i, 1)
}
const addBanner = () =>
  form.banners.push({
    shows: { by: 'text', text: '' },
    close: { by: 'role', role: 'button', name: '' },
  })
const conflict = ref(false)
const loadFailure = ref('')
const busy = ref(false)
const devices = ref<{ name: string; mobile: boolean }[]>([])
const secretNames = ref<string[]>([])
/** The form as last loaded or saved: anything else is unsaved. */
const saved = ref('')
const dirty = computed(() => !!saved.value && JSON.stringify(form) !== saved.value)
/** Every change since the last save undone. */
function cancel() {
  Object.assign(form, JSON.parse(saved.value))
  clear()
}

watch(
  inspection,
  (i) => {
    const p = i?.project
    if (!p) return
    Object.assign(form, {
      ...p,
      auth: !!p.basicAuth,
      username: p.basicAuth?.username ?? '',
      passwordSecret: p.basicAuth?.passwordSecret ?? '',
      loginPlan: p.loginPlan ?? NONE,
      retries: String(p.run?.retries ?? 1),
      patience: p.run?.patience?.toString() ?? '',
      maxFailures: p.run?.maxFailures?.toString() ?? '',
      // a plain copy to edit (structuredClone cannot copy Vue's reactive objects)
      banners: JSON.parse(JSON.stringify(p.banners ?? [])) as typeof form.banners,
      pageErrors: !!p.pageErrors,
      locale: p.conditions?.locale ?? '',
      timezone: p.conditions?.timezone ?? '',
      colorScheme: p.conditions?.colorScheme ?? 'default',
      reducedMotion: !!p.conditions?.reducedMotion,
      width: p.conditions?.desktopSize?.width.toString() ?? '',
      height: p.conditions?.desktopSize?.height.toString() ?? '',
      chromium: p.conditions?.chromium ?? 'chromium',
      badCertificates: !!p.conditions?.badCertificates,
    })
    saved.value = JSON.stringify(form)
    // valid file, cross-file problems (unknown device, missing sign-in plan): shown on the fields to fix here
    if (i.projectError) void show(new ApiError(422, 'invalid', '', i.projectError), false)
  },
  { immediate: true },
)
onMounted(() =>
  Promise.all([
    api<typeof devices.value>('GET', '/api/devices'),
    api<{ name: string }[]>('GET', '/api/secrets'),
  ]).then(
    ([d, s]) => {
      devices.value = d
      secretNames.value = s.map((x) => x.name)
    },
    (e: unknown) => (loadFailure.value = errorText(e, i18n)),
  ),
)

// A checkbox group's boxes carry the error themselves, so focus on the first one announces it.
const browserItems = computed(() =>
  BROWSERS.map((b) =>
    errors.value.browsers
      ? { ...b, 'aria-invalid': true, 'aria-describedby': 'browsers-error' }
      : b,
  ),
)
const deviceItems = computed(() => [
  ...devices.value.map((d) => ({
    label: d.name === 'Desktop' ? t('devices.desktop') : d.name,
    value: d.name,
    icon: d.mobile ? 'i-lucide-smartphone' : 'i-lucide-monitor',
  })),
  // an unknown device from the file stays listed, so it can be seen and unchecked
  ...form.devices
    .filter((n) => !devices.value.some((d) => d.name === n))
    .map((n) => ({ label: n, value: n, icon: 'i-lucide-circle-help' })),
])
const planItems = computed(() => [
  { label: t('project.none'), value: NONE },
  ...(inspection.value?.plans ?? []).flatMap((p) =>
    'leftover' in p ? [] : [{ label: 'plan' in p ? p.plan.name : p.slug, value: p.slug }],
  ),
])

/** How a run goes, as the project file keeps it: only what differs from the defaults. */
function runSettings(): Project['run'] {
  const run = {
    ...(form.retries !== '1' && { retries: Number(form.retries) as 0 | 1 | 2 }),
    ...(form.patience !== '' && { patience: Number(form.patience) }),
    ...(form.maxFailures !== '' && { maxFailures: Number(form.maxFailures) }),
  }
  return Object.keys(run).length ? run : undefined
}

async function save() {
  const project: Project = {
    version: 1,
    name: form.name,
    baseUrl: form.baseUrl,
    browsers: form.browsers,
    devices: form.devices,
    ...(form.auth && {
      basicAuth: { username: form.username, passwordSecret: form.passwordSecret },
    }),
    ...(form.loginPlan !== NONE && { loginPlan: form.loginPlan }),
    ...(runSettings() && { run: runSettings() }),
    ...(form.banners.length && { banners: form.banners }),
    ...(form.pageErrors && { pageErrors: true as const }),
    ...(conditions() && { conditions: conditions() }),
  }
  busy.value = true
  const sent = JSON.stringify(form)
  try {
    await api('PUT', '/api/project', { project, version: inspection.value?.projectVersion })
    saved.value = sent
    clear()
    await reloadProject()
    toast.add({ title: t('project.saved'), color: 'success', icon: 'i-lucide-circle-check' })
  } catch (e) {
    if (e instanceof ApiError && e.code === 'conflict') conflict.value = true
    else await show(e)
  } finally {
    busy.value = false
  }
}

async function reload() {
  conflict.value = false
  clear()
  await reloadProject()
}

const { asking, answer } = useLeaveGuard(dirty)
</script>

<template>
  <h1 class="text-2xl font-semibold tracking-tight">{{ t('project.title') }}</h1>
  <p class="mt-2 text-muted">{{ t('project.intro') }}</p>
  <ReloadBanner v-if="conflict" class="mt-6" @reload="reload" />
  <UAlert
    v-if="loadFailure"
    class="mt-6"
    color="error"
    variant="subtle"
    icon="i-lucide-circle-alert"
    :title="t('common.loadFailed')"
    :description="loadFailure"
    role="alert"
  />
  <UAlert
    v-if="inspection?.projectError && !inspection.project"
    class="mt-6"
    color="error"
    variant="subtle"
    icon="i-lucide-file-warning"
    :title="t('project.broken')"
    role="alert"
  >
    <template #description>
      <ul class="list-disc pl-5">
        <li v-for="i in inspection.projectError.issues" :key="i.path + i.message">
          {{ issueText(i, i18n) }}
        </li>
      </ul>
    </template>
  </UAlert>
  <form v-else class="mt-8 grid gap-6" novalidate @submit.prevent="save">
    <!-- by subject, the most used first; each card says what it is for -->
    <section
      aria-labelledby="settings-site"
      class="grid gap-5 rounded-lg border border-default p-5"
    >
      <header>
        <h2 id="settings-site" class="text-lg font-semibold">{{ t('project.sectionSite') }}</h2>
        <p class="mt-1 text-sm text-muted">{{ t('project.sectionSiteIntro') }}</p>
      </header>
      <UFormField :label="t('project.name')" :error="errors.name" required>
        <UInput v-model="form.name" class="w-full" autocomplete="off" />
      </UFormField>
      <UFormField
        :label="t('project.baseUrl')"
        :help="t('project.baseUrlHelp')"
        :error="errors.baseUrl"
        required
      >
        <UInput v-model="form.baseUrl" class="w-full" inputmode="url" autocomplete="off" />
      </UFormField>
      <UFormField
        :label="t('project.loginPlan')"
        :help="t('project.loginPlanHelp')"
        :error="errors.loginPlan"
      >
        <USelect v-model="form.loginPlan" :items="planItems" class="w-full sm:w-80" />
      </UFormField>
      <fieldset class="grid gap-4">
        <legend class="mb-1 text-sm font-semibold">{{ t('project.access') }}</legend>
        <USwitch
          v-model="form.auth"
          :label="t('project.basicAuth')"
          :description="t('project.basicAuthHelp')"
        />
        <div v-if="form.auth" class="grid gap-5 border-l-2 border-default pl-5 sm:grid-cols-2">
          <UFormField :label="t('project.username')" :error="errors['basicAuth.username']">
            <UInput v-model="form.username" class="w-full" autocomplete="off" />
          </UFormField>
          <UFormField
            :label="t('project.passwordSecret')"
            :help="t('project.passwordSecretHelp')"
            :error="errors['basicAuth.passwordSecret']"
          >
            <USelectMenu
              v-model="form.passwordSecret"
              :items="secretNames"
              create-item
              :placeholder="t('project.passwordSecretPlaceholder')"
              class="w-full"
              @create="(n: string) => (secretNames.push(n), (form.passwordSecret = n))"
            />
          </UFormField>
        </div>
        <USwitch
          v-model="form.badCertificates"
          :label="t('project.badCertificates')"
          :description="t('project.badCertificatesHelp')"
        />
      </fieldset>
    </section>

    <section
      aria-labelledby="settings-browsers"
      class="grid gap-5 rounded-lg border border-default p-5"
    >
      <header>
        <h2 id="settings-browsers" class="text-lg font-semibold">
          {{ t('project.sectionBrowsers') }}
        </h2>
        <p class="mt-1 text-sm text-muted">{{ t('project.sectionBrowsersIntro') }}</p>
      </header>
      <UFormField :error="!!errors.browsers">
        <UCheckboxGroup
          v-model="form.browsers"
          :legend="t('project.browsers')"
          :items="browserItems"
          orientation="horizontal"
          :ui="{ fieldset: 'gap-x-10 gap-y-3 flex-wrap' }"
        />
        <p v-if="errors.browsers" id="browsers-error" class="mt-2 text-sm text-error">
          {{ errors.browsers }}
        </p>
      </UFormField>
      <UFormField
        v-if="form.browsers.includes('chromium')"
        :label="t('project.chromium')"
        :help="t('project.chromiumHelp')"
      >
        <USelect
          v-model="form.chromium"
          :items="[
            { value: 'chromium', label: t('project.chromiumDownloaded') },
            { value: 'chrome', label: t('project.chromiumChrome') },
            { value: 'msedge', label: t('project.chromiumEdge') },
          ]"
          class="w-full sm:w-96"
        />
      </UFormField>
      <UFormField
        :label="t('project.devices')"
        :help="t('project.devicesHelp')"
        :error="errors.devices"
      >
        <USelectMenu
          v-model="form.devices"
          :items="deviceItems"
          value-key="value"
          multiple
          :placeholder="t('project.devicesPlaceholder')"
          class="w-full"
        />
      </UFormField>
      <fieldset class="grid gap-2">
        <legend class="mb-1 text-sm font-semibold">{{ t('project.screen') }}</legend>
        <p class="text-sm text-muted">{{ t('project.screenHelp') }}</p>
        <div class="flex flex-wrap items-start gap-4">
          <UFormField :label="t('project.width')" :error="errors['conditions.desktopSize.width']">
            <UInput v-model="form.width" type="number" min="320" max="3840" class="w-32" />
          </UFormField>
          <UFormField :label="t('project.height')" :error="errors['conditions.desktopSize.height']">
            <UInput v-model="form.height" type="number" min="320" max="2400" class="w-32" />
          </UFormField>
        </div>
      </fieldset>
    </section>

    <section
      aria-labelledby="settings-visitor"
      class="grid gap-5 rounded-lg border border-default p-5"
    >
      <header>
        <h2 id="settings-visitor" class="text-lg font-semibold">
          {{ t('project.sectionVisitor') }}
        </h2>
        <p class="mt-1 text-sm text-muted">{{ t('project.sectionVisitorIntro') }}</p>
      </header>
      <div class="grid gap-5 sm:grid-cols-2">
        <UFormField
          :label="t('project.locale')"
          :help="t('project.localeHelp')"
          :error="errors['conditions.locale']"
        >
          <UInput v-model="form.locale" autocomplete="off" class="w-full" />
        </UFormField>
        <UFormField
          :label="t('project.timezone')"
          :help="t('project.timezoneHelp')"
          :error="errors['conditions.timezone']"
        >
          <TimezonePicker v-model="form.timezone" />
        </UFormField>
        <UFormField :label="t('project.colorScheme')" :help="t('project.colorSchemeHelp')">
          <USelect
            v-model="form.colorScheme"
            :items="[
              { value: 'default', label: t('project.colorDefault') },
              { value: 'light', label: t('project.colorLight') },
              { value: 'dark', label: t('project.colorDark') },
            ]"
            class="w-full"
          />
        </UFormField>
      </div>
      <USwitch
        v-model="form.reducedMotion"
        :label="t('project.reducedMotion')"
        :description="t('project.reducedMotionHelp')"
      />
    </section>

    <section
      aria-labelledby="settings-surprises"
      class="grid gap-5 rounded-lg border border-default p-5"
    >
      <header>
        <h2 id="settings-surprises" class="text-lg font-semibold">
          {{ t('project.sectionSurprises') }}
        </h2>
        <p class="mt-1 text-sm text-muted">{{ t('project.surprisesIntro') }}</p>
      </header>
      <article
        v-for="(b, i) in form.banners"
        :key="keys[i]"
        :aria-labelledby="`banner-${keys[i]}`"
        class="grid gap-4 rounded-md border border-accented p-4"
      >
        <div class="flex items-center justify-between gap-3">
          <h3 :id="`banner-${keys[i]}`" class="font-semibold">
            {{ t('project.bannerTitle', { n: i + 1 }) }}
          </h3>
          <UButton
            color="error"
            variant="ghost"
            icon="i-lucide-trash-2"
            :aria-label="t('project.bannerRemove', { n: i + 1 })"
            @click="removeBanner(i)"
          />
        </div>
        <TargetField
          v-model="b.shows"
          :depth="0"
          :prefix="`banners.${i}.shows`"
          :errors="errors"
          :legend="t('project.bannerShows')"
          pick-from="/"
        />
        <TargetField
          v-model="b.close"
          :depth="0"
          :prefix="`banners.${i}.close`"
          :errors="errors"
          :legend="t('project.bannerClose')"
          pick-from="/"
        />
      </article>
      <div>
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-plus"
          :disabled="form.banners.length >= 10"
          class="max-w-full whitespace-normal text-left"
          @click="addBanner"
          >{{ t('project.bannerAdd') }}</UButton
        >
      </div>
      <USwitch
        v-model="form.pageErrors"
        :label="t('project.pageErrors')"
        :description="t('project.pageErrorsHelp')"
      />
    </section>

    <section
      aria-labelledby="settings-running"
      class="grid gap-5 rounded-lg border border-default p-5"
    >
      <header>
        <h2 id="settings-running" class="text-lg font-semibold">{{ t('project.running') }}</h2>
        <p class="mt-1 text-sm text-muted">{{ t('project.sectionRunningIntro') }}</p>
      </header>
      <UFormField
        :label="t('project.retries')"
        :help="t('project.retriesHelp')"
        :error="errors['run.retries']"
      >
        <USelect v-model="form.retries" :items="['0', '1', '2']" class="w-full sm:w-28" />
      </UFormField>
      <UFormField
        :label="t('project.patience')"
        :help="t('project.patienceHelp')"
        :error="errors['run.patience']"
      >
        <UInput
          v-model="form.patience"
          type="number"
          min="1"
          max="60"
          inputmode="numeric"
          class="w-28"
        />
      </UFormField>
      <UFormField
        :label="t('project.maxFailures')"
        :help="t('project.maxFailuresHelp')"
        :error="errors['run.maxFailures']"
      >
        <UInput v-model="form.maxFailures" type="number" min="1" inputmode="numeric" class="w-28" />
      </UFormField>
    </section>

    <UAlert
      v-if="other.length"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="t('project.notSaved')"
      :description="other.join(' ')"
      role="alert"
      tabindex="-1"
      data-failure
    />
    <!-- always at hand, as in the plan editor: the page is long -->
    <div
      class="sticky bottom-0 -mx-2 flex flex-wrap items-center gap-3 border-t border-default bg-default/90 px-2 py-4 backdrop-blur"
    >
      <UButton type="submit" :loading="busy" icon="i-lucide-save">{{ t('common.save') }}</UButton>
      <UButton v-if="dirty" color="neutral" variant="ghost" :disabled="busy" @click="cancel">{{
        t('project.cancelChanges')
      }}</UButton>
      <p role="status" class="text-sm text-muted">
        <template v-if="dirty">{{ t('project.unsaved') }}</template>
      </p>
    </div>
  </form>
  <ConfirmModal
    :open="asking()"
    :title="t('plan.leaveTitle')"
    :description="t('project.leaveText')"
    :cancel="t('plan.stay')"
    :confirm="t('plan.leave')"
    @answer="answer"
  />
</template>
