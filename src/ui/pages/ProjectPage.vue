<script setup lang="ts">
import { useToast } from '@nuxt/ui/composables'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { BrowserName, Project } from '../../core/schema.js'
import { api, ApiError } from '../api.js'
import ConfirmModal from '../components/ConfirmModal.vue'
import ReloadBanner from '../components/ReloadBanner.vue'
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
})
const conflict = ref(false)
const loadFailure = ref('')
const busy = ref(false)
const devices = ref<{ name: string; mobile: boolean }[]>([])
const secretNames = ref<string[]>([])
/** The form as last loaded or saved: anything else is unsaved. */
const saved = ref('')
const dirty = computed(() => !!saved.value && JSON.stringify(form) !== saved.value)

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
  <form v-else class="mt-8 grid gap-7" novalidate @submit.prevent="save">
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
    <UFormField :help="t('project.browsersHelp')" :error="!!errors.browsers">
      <UCheckboxGroup
        v-model="form.browsers"
        :legend="t('project.browsers')"
        :items="browserItems"
        orientation="horizontal"
      />
      <p v-if="errors.browsers" id="browsers-error" class="mt-2 text-sm text-error">
        {{ errors.browsers }}
      </p>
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
    <UFormField
      :label="t('project.loginPlan')"
      :help="t('project.loginPlanHelp')"
      :error="errors.loginPlan"
    >
      <USelect v-model="form.loginPlan" :items="planItems" class="w-full sm:w-80" />
    </UFormField>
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
    <div>
      <UButton type="submit" :loading="busy" icon="i-lucide-save">{{ t('common.save') }}</UButton>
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
