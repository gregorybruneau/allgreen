<script setup lang="ts">
// "How to recognize it", "which one" and "in the area" (itself a target, nested up to MAX_WITHIN_DEPTH).
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ARIA_ROLES, MAX_WITHIN_DEPTH, type AriaRole, type Target } from '../../core/schema.js'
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
const BY = ['role', 'label', 'text', 'placeholder'] as const

const target = defineModel<Target>({ required: true })
// `errors`: translated messages by field path inside the step; `prefix`: this target's path (`target.within`).
const props = defineProps<{
  depth: number
  prefix: string
  errors: Record<string, string>
  /** The fieldset's title when it is not "The element" (a drop target). */
  legend?: string
}>()
const { t } = useI18n()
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
      <UCheckbox v-model="exact" :label="t('plan.exact')" class="self-center" />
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
