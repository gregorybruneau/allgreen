<script setup lang="ts">
// "How to recognize it", "which one" and "in the area" (itself a target, nested up to MAX_WITHIN_DEPTH).
import { computed, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ARIA_ROLES, MAX_WITHIN_DEPTH, type AriaRole, type Target } from '../../core/schema.js'
import { api } from '../api.js'
import { errorText } from '../errors.js'
import { changeBy } from '../lib/step-form.js'

const COMMON: AriaRole[] = [
  'button',
  'link',
  'textbox',
  'checkbox',
  'radio',
  'combobox',
  'heading',
  'region',
  'dialog',
  'navigation',
  'img',
  'listitem',
]
const HIDDEN: AriaRole[] = ['none', 'presentation', 'generic']
// the code in the page last: for what nothing else names
const BY = ['role', 'label', 'text', 'placeholder', 'alt', 'title', 'testId', 'css'] as const

const target = defineModel<Target>({ required: true })
// `errors`: translated messages by field path inside the step; `prefix`: this target's path (`target.within`).
const props = defineProps<{
  depth: number
  prefix: string
  errors: Record<string, string>
  /** The fieldset's title when it is not "The element" (a drop target). */
  legend?: string
  /** The page the element is on (the step's): "Choose in the page" opens it. */
  pickFrom?: string
}>()
const i18n = useI18n()
const { t } = i18n

// "Choose in the page": a window opens on the step's page, a click there fills the fields
const picking = ref(false)
const pickFailure = ref('')
async function pick() {
  picking.value = true
  pickFailure.value = ''
  try {
    const r = await api<{ target?: Target }>('POST', '/api/pick', { path: props.pickFrom })
    if (r.target) target.value = r.target
  } catch (e) {
    pickFailure.value = errorText(e, i18n)
  } finally {
    picking.value = false
  }
}
const cancelPick = () => api('POST', '/api/pick/cancel', {}).catch(() => undefined)
// the step closed while its window waits: that window goes too
onUnmounted(() => {
  if (picking.value) void cancelPick()
})
const err = (field?: string) => props.errors[field ? `${props.prefix}.${field}` : props.prefix]

const byItems = computed(() => BY.map((value) => ({ value, label: t(`by.${value}`) })))
const roleItems = computed(() => {
  const item = (value: AriaRole) => ({ value, label: t(`roles.${value}`) })
  // roles with no meaning to a reader, kept only when a plan already uses one
  const rest = ARIA_ROLES.filter(
    (r) =>
      !COMMON.includes(r) &&
      (!HIDDEN.includes(r) || (target.value.by === 'role' && r === target.value.role)),
  )
    .map(item)
    .sort((a, b) => a.label.localeCompare(b.label))
  return [COMMON.map(item), [{ type: 'label' as const, label: t('plan.moreKinds') }, ...rest]]
})

// in an embedded frame (the element and its areas): by its title, or its position in the page
const where = computed({
  get: () => (!target.value.frame ? 'page' : 'title' in target.value.frame ? 'title' : 'nth'),
  set: (w: string) => {
    target.value.frame = w === 'title' ? { title: '' } : w === 'nth' ? { nth: 1 } : undefined
  },
})
const frameTitle = computed({
  get: () => (target.value.frame && 'title' in target.value.frame ? target.value.frame.title : ''),
  set: (v: string) => (target.value.frame = { title: v }),
})
const frameNth = computed({
  get: () =>
    target.value.frame && 'nth' in target.value.frame ? String(target.value.frame.nth) : '',
  set: (v: string) => (target.value.frame = { nth: Number(v) }),
})
const by = computed({
  get: () => target.value.by,
  set: (v) => (target.value = changeBy(target.value, v)),
})
const name = computed({
  get: () => (target.value.by === 'role' ? (target.value.name ?? '') : ''),
  set: (v: string) => target.value.by === 'role' && (target.value.name = v || undefined),
})
const nth = computed({
  get: () => target.value.nth?.toString() ?? '',
  set: (v: string) => (target.value.nth = v === '' ? undefined : Number(v)),
})
const last = computed({
  get: () => !!target.value.last,
  set: (v: boolean) => {
    target.value.last = v || undefined
    if (v) target.value.nth = undefined // the last one, not a position
  },
})
const hasText = computed({
  get: () => target.value.hasText ?? '',
  set: (v: string) => (target.value.hasText = v || undefined),
})
const exact = computed({
  get: () => !!target.value.exact,
  set: (v: boolean) => (target.value.exact = v || undefined),
})
</script>

<template>
  <fieldset
    class="grid gap-4"
    :class="depth > 0 && 'mt-1 rounded-md border-l-2 border-primary/50 bg-muted/40 py-3 pr-3 pl-4'"
  >
    <legend class="mb-1 text-sm font-medium text-toned">
      {{ legend ?? t(depth ? 'plan.area' : 'plan.element') }}
    </legend>
    <div v-if="pickFrom !== undefined && depth === 0" class="grid gap-2">
      <div class="flex flex-wrap items-center gap-2">
        <UButton
          color="neutral"
          variant="outline"
          size="sm"
          icon="i-lucide-mouse-pointer-click"
          :loading="picking"
          :disabled="picking"
          @click="pick"
          >{{ t('plan.pick') }}</UButton
        >
        <UButton v-if="picking" color="neutral" variant="ghost" size="sm" @click="cancelPick">{{
          t('plan.pickCancel')
        }}</UButton>
      </div>
      <p role="status" class="text-sm text-muted">
        <template v-if="picking">{{ t('plan.picking') }}</template>
      </p>
      <p v-if="pickFailure" role="alert" class="text-sm text-error">{{ pickFailure }}</p>
    </div>
    <div class="grid gap-4 sm:grid-cols-2">
      <UFormField :label="t('plan.by')" :error="err()">
        <USelect v-model="by" :items="byItems" class="w-full" />
      </UFormField>
      <template v-if="target.by === 'role'">
        <UFormField :label="t('plan.kind')" :error="err('role')">
          <USelect v-model="target.role" :items="roleItems" class="w-full" />
        </UFormField>
        <UFormField
          :label="t('plan.nameShown')"
          :help="t('plan.nameShownHelp')"
          class="sm:col-span-2"
          :error="err('name')"
        >
          <UInput v-model="name" class="w-full" autocomplete="off" />
        </UFormField>
      </template>
      <UFormField v-else :label="t('plan.text')" :error="err('text')">
        <UInput v-model="target.text" class="w-full" autocomplete="off" />
      </UFormField>
      <UFormField :label="t('plan.nth')" :help="t('plan.nthHelp')" :error="err('nth')">
        <UInput
          v-model="nth"
          type="number"
          min="1"
          step="1"
          inputmode="numeric"
          class="w-28"
          :disabled="last"
        />
      </UFormField>
      <UCheckbox v-model="last" :label="t('plan.last')" class="self-center" />
      <UCheckbox
        v-if="target.by !== 'testId' && target.by !== 'css'"
        v-model="exact"
        :label="t('plan.exact')"
        class="self-center"
      />
      <template v-if="depth === 0">
        <UFormField :label="t('plan.where')">
          <USelect
            v-model="where"
            :items="[
              { value: 'page', label: t('plan.wherePage') },
              { value: 'title', label: t('plan.whereFrameTitle') },
              { value: 'nth', label: t('plan.whereFrameNth') },
            ]"
            class="w-full"
          />
        </UFormField>
        <UFormField
          v-if="where === 'title'"
          :label="t('plan.frameTitle')"
          :error="err('frame.title')"
        >
          <UInput v-model="frameTitle" class="w-full" autocomplete="off" />
        </UFormField>
        <UFormField v-if="where === 'nth'" :label="t('plan.frameNth')" :error="err('frame.nth')">
          <UInput v-model="frameNth" type="number" min="1" max="20" step="1" class="w-28" />
        </UFormField>
      </template>
      <UFormField
        :label="t('plan.hasText')"
        :help="t('plan.hasTextHelp')"
        class="sm:col-span-2"
        :error="err('hasText')"
      >
        <UInput v-model="hasText" class="w-full" autocomplete="off" />
      </UFormField>
    </div>
    <template v-if="target.within">
      <TargetField
        v-model="target.within"
        :depth="depth + 1"
        :prefix="`${prefix}.within`"
        :errors="errors"
      />
      <div>
        <UButton
          color="neutral"
          variant="ghost"
          size="sm"
          icon="i-lucide-x"
          @click="target.within = undefined"
          >{{ t('plan.removeArea') }}</UButton
        >
      </div>
    </template>
    <div v-else-if="depth < MAX_WITHIN_DEPTH">
      <UButton
        color="neutral"
        variant="outline"
        size="sm"
        icon="i-lucide-square-dashed"
        @click="target.within = { by: 'role', role: 'region' }"
        >{{ t('plan.addArea') }}</UButton
      >
    </div>
  </fieldset>
</template>
