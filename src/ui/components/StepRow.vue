<script setup lang="ts">
// One plan step, read as a phrase; open, it shows its fields too (the phrase follows the edits).
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { stepPhrase, type Locale } from '../../core/phrases.js'
import { secretRefName, stepValue } from '../../core/refs.js'
import type { Step } from '../../core/schema.js'
import { changeAction, STEP_ACTIONS } from '../lib/step-form.js'
import TargetField from './TargetField.vue'
import ValueField from './ValueField.vue'

const step = defineModel<Step>({ required: true })
const secret = defineModel<boolean>('secret', { required: true })
const props = defineProps<{
  n: number
  count: number
  issues: { field: string; message: string }[]
  /** Its fields are shown (one step at a time); closed, a step with issues says it is to fix. */
  open: boolean
}>()
defineEmits<{ move: [by: -1 | 1]; remove: []; toggle: [] }>()
const { t, te, locale } = useI18n()

const CHECKS = STEP_ACTIONS.filter((a) => a.startsWith('expect'))
const actionItems = computed(() => {
  const item = (value: Step['action']) => ({ value, label: t(`actions.${value}`) })
  return [
    [
      { type: 'label' as const, label: t('plan.do') },
      ...STEP_ACTIONS.filter((a) => !CHECKS.includes(a)).map(item),
    ],
    [{ type: 'label' as const, label: t('plan.check') }, ...CHECKS.map(item)],
  ]
})
const action = computed({
  get: () => step.value.action,
  set: (a) => {
    step.value = changeAction(step.value, a)
    secret.value = secretRefName(stepValue(step.value) ?? '') !== undefined
  },
})
const phrase = computed(() => stepPhrase(step.value, locale.value as Locale))
const shown = computed(() => props.open)

// Translated message per field (the first issue wins); never the checker's own English text.
const errors = computed(() =>
  Object.fromEntries(
    [...props.issues].reverse().map(({ field }) => {
      // a step's own `name` is a screenshot's (a target's is `target.name`)
      // a page title is not a text to look for
      const leaf =
        field === 'name'
          ? 'shotName'
          : field === 'text' && step.value.action === 'expectTitle'
            ? 'title'
            : field.split('.').pop()
      const key = `plan.invalid.${leaf}`
      return [field, te(key) ? t(key) : t('errors.invalid')]
    }),
  ),
)

// one value (several come with the editor's list of values)
const value = computed({
  get: () =>
    step.value.action === 'fill' || step.value.action === 'expectValue'
      ? (step.value.value ?? '')
      : '',
  set: (v: string) =>
    (step.value.action === 'fill' || step.value.action === 'expectValue') && (step.value.value = v),
})
// one option (several come with the editor's list of options)
const option = computed({
  get: () => (step.value.action === 'select' ? (step.value.option ?? '') : ''),
  set: (v: string) => step.value.action === 'select' && (step.value.option = v),
})
const checked = computed({
  get: () => (step.value.action === 'check' && !step.value.checked ? 'off' : 'on'),
  set: (v) => step.value.action === 'check' && (step.value.checked = v === 'on'),
})
const ms = computed({
  get: () => (step.value.action === 'wait' ? String(step.value.ms) : ''),
  set: (v: string) => step.value.action === 'wait' && (step.value.ms = Number(v)),
})
function pressIn(on: boolean) {
  if (step.value.action === 'press') step.value.target = on ? { by: 'label', text: '' } : undefined
}
</script>

<template>
  <fieldset class="rounded-lg border border-default bg-default p-5 shadow-xs">
    <legend class="sr-only">{{ t('plan.step', { n }) }}</legend>
    <div class="flex items-start justify-between gap-4">
      <p class="flex items-baseline gap-3">
        <span
          aria-hidden="true"
          class="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
          >{{ n }}</span
        >
        <span class="text-base font-medium text-highlighted">{{ phrase }}</span>
        <UBadge
          v-if="issues.length && !shown"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :label="t('plan.stepToFix')"
          class="shrink-0"
        />
      </p>
      <div class="flex shrink-0 gap-1">
        <UButton
          color="neutral"
          variant="ghost"
          :icon="shown ? 'i-lucide-chevron-up' : 'i-lucide-pencil'"
          data-edit
          :aria-expanded="shown"
          :aria-label="t(shown ? 'plan.closeStep' : 'plan.editStep', { n })"
          @click="$emit('toggle')"
          >{{ t(shown ? 'plan.close' : 'plan.edit') }}</UButton
        >
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-arrow-up"
          data-move="-1"
          :aria-label="t('plan.moveUp', { n })"
          :disabled="n === 1"
          @click="$emit('move', -1)"
        />
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-arrow-down"
          data-move="1"
          :aria-label="t('plan.moveDown', { n })"
          :disabled="n === count"
          @click="$emit('move', 1)"
        />
        <UButton
          color="error"
          variant="ghost"
          icon="i-lucide-trash-2"
          :aria-label="t('plan.remove', { n })"
          @click="$emit('remove')"
        />
      </div>
    </div>
    <div v-if="shown" class="mt-5 grid gap-5">
      <UFormField :label="t('plan.action')" :error="errors.action">
        <USelect v-model="action" :items="actionItems" class="w-full sm:w-80" />
      </UFormField>
      <UFormField
        v-if="step.action === 'goto' || step.action === 'expectUrl'"
        :label="t('plan.path')"
        :help="t('plan.pathHelp')"
        :error="errors.path"
      >
        <UInput v-model="step.path" class="w-full" autocomplete="off" />
      </UFormField>
      <template v-if="step.action === 'press'">
        <UFormField :label="t('plan.key')" :help="t('plan.keyHelp')" :error="errors.key">
          <UInput v-model="step.key" class="w-full sm:w-60" autocomplete="off" />
        </UFormField>
        <USwitch
          :model-value="!!step.target"
          :label="t('plan.pressIn')"
          @update:model-value="pressIn"
        />
      </template>
      <TargetField
        v-if="'target' in step && step.target"
        v-model="step.target"
        :depth="0"
        prefix="target"
        :errors="errors"
      />
      <ValueField
        v-if="step.action === 'fill' || step.action === 'expectValue'"
        v-model="value"
        v-model:secret="secret"
        :label="t(step.action === 'fill' ? 'plan.value' : 'plan.expected')"
        :error="errors.value || errors.secret"
      />
      <ValueField
        v-if="step.action === 'select'"
        v-model="option"
        v-model:secret="secret"
        :label="t('plan.option')"
        :error="errors.option || errors.secret"
      />
      <UFormField v-if="step.action === 'check'" :label="t('plan.checked')">
        <USelect
          v-model="checked"
          :items="[
            { value: 'on', label: t('plan.tick') },
            { value: 'off', label: t('plan.untick') },
          ]"
          class="w-full sm:w-60"
        />
      </UFormField>
      <UFormField
        v-if="step.action === 'wait'"
        :label="t('plan.ms')"
        :help="t('plan.msHelp')"
        :error="errors.ms"
      >
        <UInput v-model="ms" type="number" min="1" max="30000" step="100" class="w-36" />
      </UFormField>
      <UFormField
        v-if="step.action === 'expectTitle'"
        :label="t('plan.title')"
        :error="errors.text"
      >
        <UInput v-model="step.text" class="w-full" autocomplete="off" />
      </UFormField>
      <UFormField
        v-if="step.action === 'screenshot'"
        :label="t('plan.shotName')"
        :help="t('plan.shotNameHelp')"
        :error="errors.name"
      >
        <UInput v-model="step.name" class="w-full" maxlength="80" autocomplete="off" />
      </UFormField>
    </div>
  </fieldset>
</template>
