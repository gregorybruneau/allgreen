<script setup lang="ts">
// "Run differently": repeat a plan to see if it is flaky, or watch it in a browser window, maybe step by step.
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../api.js'
import type { BrowserName } from '../../core/schema.js'
import type { RunHow } from '../lib/launch.js'
import { inspection } from '../project.js'

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ run: [how: RunHow] }>()
const { t } = useI18n()

const mode = ref<'repeat' | 'watch' | 'everyStep' | 'film'>('repeat')
const times = ref('5')
const browser = ref<BrowserName>()
const device = ref<string>()
const stepByStep = ref(false)
const pointer = ref(true)
const har = ref(false)
const project = computed(() => inspection.value?.project)
// which devices are mobiles: Firefox does not emulate them
const mobiles = ref<string[]>([])
onMounted(async () => {
  const devices = await api<{ name: string; mobile: boolean }[]>('GET', '/api/devices').catch(
    () => [],
  )
  mobiles.value = devices.filter((d) => d.mobile).map((d) => d.name)
})
const BROWSERS: Record<string, string> = {
  chromium: 'Chromium',
  firefox: 'Firefox',
  webkit: 'WebKit',
}
const browserItems = computed(() =>
  (project.value?.browsers ?? []).map((b) => ({ value: b, label: BROWSERS[b] ?? b })),
)
// a device the chosen browser can run (Firefox does not emulate mobiles)
const deviceItems = computed(() =>
  (project.value?.devices ?? [])
    .filter((d) => browser.value !== 'firefox' || !mobiles.value.includes(d))
    .map((d) => ({ value: d, label: d === 'Desktop' ? t('devices.desktop') : d })),
)
watch(
  [open, project],
  () => {
    browser.value ??= project.value?.browsers[0]
    device.value ??= project.value?.devices[0]
  },
  { immediate: true },
)
watch(deviceItems, (items) => {
  if (!items.some((i) => i.value === device.value)) device.value = items[0]?.value
})

const valid = computed(() =>
  mode.value === 'repeat'
    ? Number.isInteger(Number(times.value)) && Number(times.value) >= 2 && Number(times.value) <= 10
    : mode.value === 'everyStep' || mode.value === 'film' || (!!browser.value && !!device.value),
)
function run() {
  if (!valid.value) return
  open.value = false
  const how: RunHow =
    mode.value === 'repeat'
      ? { repeat: Number(times.value) }
      : mode.value === 'everyStep'
        ? { everyStep: true as const }
        : mode.value === 'film'
          ? { film: { pointer: pointer.value } }
          : {
              watch: {
                browser: browser.value!,
                device: device.value!,
                ...(stepByStep.value && { stepByStep: true as const }),
              },
            }
  emit('run', { ...how, ...(har.value && { har: true as const }) })
}
</script>

<template>
  <UModal v-model:open="open" :title="t('runOptions.title')" :description="t('runOptions.intro')">
    <template #body>
      <form id="run-options" class="grid gap-5" @submit.prevent="run">
        <URadioGroup
          v-model="mode"
          :items="[
            {
              value: 'repeat',
              label: t('runOptions.repeat'),
              description: t('runOptions.repeatHelp'),
            },
            {
              value: 'watch',
              label: t('runOptions.watch'),
              description: t('runOptions.watchHelp'),
            },
            {
              value: 'everyStep',
              label: t('runOptions.everyStep'),
              description: t('runOptions.everyStepHelp'),
            },
            {
              value: 'film',
              label: t('runOptions.filmOne'),
              description: t('runOptions.filmHelp'),
            },
          ]"
          :legend="t('runOptions.how')"
        />
        <UFormField
          v-if="mode === 'repeat'"
          :label="t('runOptions.times')"
          :error="valid ? undefined : t('runOptions.timesError')"
        >
          <UInput v-model="times" type="number" min="2" max="10" inputmode="numeric" class="w-28" />
        </UFormField>
        <template v-else-if="mode === 'watch'">
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField :label="t('runOptions.browser')">
              <USelect v-model="browser" :items="browserItems" class="w-full" />
            </UFormField>
            <UFormField :label="t('runOptions.device')">
              <USelect v-model="device" :items="deviceItems" class="w-full" />
            </UFormField>
          </div>
          <UCheckbox
            v-model="stepByStep"
            :label="t('runOptions.stepByStep')"
            :description="t('runOptions.stepByStepHelp')"
          />
        </template>
        <template v-else-if="mode === 'film'">
          <UCheckbox
            v-model="pointer"
            :label="t('runOptions.pointer')"
            :description="t('runOptions.pointerHelp')"
          />
          <UAlert
            v-if="project?.conditions?.reducedMotion"
            color="warning"
            variant="subtle"
            icon="i-lucide-triangle-alert"
            :description="t('runOptions.reducedMotion')"
          />
        </template>
        <UCheckbox
          v-model="har"
          :label="t('runOptions.har')"
          :description="t('runOptions.harHelp')"
        />
      </form>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="outline" @click="open = false">{{
          t('runOptions.cancel')
        }}</UButton>
        <UButton type="submit" form="run-options" icon="i-lucide-play" :disabled="!valid">{{
          t('runOptions.run')
        }}</UButton>
      </div>
    </template>
  </UModal>
</template>
