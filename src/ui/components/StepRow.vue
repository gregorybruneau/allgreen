<script setup lang="ts">
// One plan step, read as a phrase; open, it shows its fields too (the phrase follows the edits).
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { stepPhrase, type Locale } from '../../core/phrases.js'
import { secretRefName, stepValue } from '../../core/refs.js'
import type { Step, Target } from '../../core/schema.js'
import {
  changeAction,
  CHECK_FAMILIES,
  familyOf,
  NEGATABLE,
  STEP_ACTIONS,
  type CheckFamily,
} from '../lib/step-form.js'
import FileField from './FileField.vue'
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
  /** The page the step acts on (the last "Go to" before it): where its element is chosen by clicking. */
  pickFrom: string
}>()
defineEmits<{ move: [by: -1 | 1]; remove: []; toggle: [] }>()
const { t, te, locale } = useI18n()

// "What to do": the actions, then the checks in three families (what is checked comes next)
const FAMILIES = Object.keys(CHECK_FAMILIES) as CheckFamily[]
const actionItems = computed(() => [
  [
    { type: 'label' as const, label: t('plan.do') },
    ...STEP_ACTIONS.filter((a) => !familyOf(a)).map((value) => ({
      value: value as string,
      label: t(`actions.${value}`),
    })),
  ],
  [
    { type: 'label' as const, label: t('plan.check') },
    ...FAMILIES.map((f) => ({ value: `family:${f}`, label: t(`families.${f}.label`) })),
  ],
])
const family = computed(() => familyOf(step.value.action))
const action = computed({
  get: (): string => (family.value ? `family:${family.value}` : step.value.action),
  set: (a: string) => {
    const f = a.startsWith('family:') ? (a.slice(7) as CheckFamily) : undefined
    if (f && f === family.value) return
    step.value = changeAction(step.value, f ? CHECK_FAMILIES[f][0] : (a as Step['action']))
    secret.value = secretRefName(stepValue(step.value) ?? '') !== undefined
  },
})
// "What is checked", within the family
const checkItems = computed(() =>
  family.value
    ? CHECK_FAMILIES[family.value].map((value) => ({
        value: value as string,
        label: t(`checks.${value}`),
      }))
    : [],
)
const check = computed({
  get: (): string => step.value.action,
  set: (a: string) => {
    step.value = changeAction(step.value, a as Step['action'])
    secret.value = secretRefName(stepValue(step.value) ?? '') !== undefined
  },
})
const opposite = computed({
  get: () => 'not' in step.value && !!step.value.not,
  set: (v: boolean) => {
    if (NEGATABLE.includes(step.value.action)) (step.value as { not?: true }).not = v || undefined
  },
})
const exactly = computed({
  get: () => 'exact' in step.value && !!step.value.exact,
  set: (v: boolean) => {
    const s = step.value
    if (s.action === 'expectText' || s.action === 'expectUrl' || s.action === 'expectTitle')
      s.exact = v || undefined
  },
})
// what the click does besides: open a tab, download a file (one or the other)
const clickThen = computed({
  get: () =>
    step.value.action !== 'click'
      ? 'nothing'
      : step.value.opensTab
        ? 'tab'
        : step.value.download
          ? 'download'
          : 'nothing',
  set: (k: string) => {
    if (step.value.action !== 'click') return
    step.value.opensTab = k === 'tab' || undefined
    step.value.download = k === 'download' ? (step.value.download ?? {}) : undefined
  },
})
const downloadName = computed({
  get: () => (step.value.action === 'click' ? (step.value.download?.name ?? '') : ''),
  set: (v: string) => {
    if (step.value.action === 'click' && step.value.download)
      step.value.download = v ? { name: v } : {}
  },
})
// a dismissed dialog takes no answer
const dialogAccept = computed({
  get: () => step.value.action === 'dialog' && step.value.accept,
  set: (v: boolean) => {
    if (step.value.action !== 'dialog') return
    step.value.accept = v
    if (!v) delete step.value.answer
  },
})
const dialogAnswer = computed({
  get: () => (step.value.action === 'dialog' ? (step.value.answer ?? '') : ''),
  set: (v: string) => step.value.action === 'dialog' && (step.value.answer = v || undefined),
})
const clickKind = computed({
  get: () =>
    step.value.action === 'click'
      ? step.value.double
        ? 'double'
        : step.value.button === 'right'
          ? 'right'
          : 'single'
      : 'single',
  set: (k: string) => {
    if (step.value.action !== 'click') return
    step.value.double = k === 'double' || undefined
    step.value.button = k === 'right' ? 'right' : undefined
  },
})
const sequentially = computed({
  get: () => step.value.action === 'fill' && !!step.value.sequentially,
  set: (v: boolean) => step.value.action === 'fill' && (step.value.sequentially = v || undefined),
})
/** Several options (a list that allows several) or values; one by default. */
const several = computed({
  get: () =>
    (step.value.action === 'select' && !!step.value.options) ||
    (step.value.action === 'expectValue' && !!step.value.values),
  set: (on: boolean) => {
    const s = step.value
    if (s.action === 'select') {
      if (on) Object.assign(s, { options: [s.option ?? '', ''], option: undefined })
      else Object.assign(s, { option: s.options?.[0] ?? '', options: undefined })
    } else if (s.action === 'expectValue') {
      if (on) Object.assign(s, { values: [s.value ?? '', ''], value: undefined })
      else Object.assign(s, { value: s.values?.[0] ?? '', values: undefined })
    }
  },
})
const list = computed<string[]>({
  get: () =>
    step.value.action === 'select'
      ? (step.value.options ?? [])
      : step.value.action === 'expectValue'
        ? (step.value.values ?? [])
        : [],
  set: (v) => {
    if (step.value.action === 'select') step.value.options = v
    else if (step.value.action === 'expectValue') step.value.values = v
  },
})
// a look check: the whole page, areas to ignore, how strict
const isLook = computed(
  () => step.value.action === 'expectLook' || step.value.action === 'expectPageLook',
)
const wholePage = computed({
  get: () =>
    (step.value.action === 'expectPageLook' || step.value.action === 'screenshot') &&
    !!step.value.full,
  set: (v: boolean) => {
    if (step.value.action === 'expectPageLook') step.value.full = v || undefined
  },
})
const masks = computed<Target[]>({
  get: () =>
    step.value.action === 'expectLook' || step.value.action === 'expectPageLook'
      ? (step.value.mask ?? [])
      : [],
  set: (v) => {
    if (step.value.action === 'expectLook' || step.value.action === 'expectPageLook')
      step.value.mask = v.length ? v : undefined
  },
})
const tolerance = computed({
  get: () =>
    (step.value.action === 'expectLook' || step.value.action === 'expectPageLook'
      ? step.value.tolerance
      : undefined) ?? 'normal',
  set: (v: string) => {
    if (step.value.action === 'expectLook' || step.value.action === 'expectPageLook')
      step.value.tolerance = v === 'normal' ? undefined : (v as 'strict' | 'loose')
  },
})
// a screenshot: what it captures
const shotOf = computed({
  get: () =>
    step.value.action !== 'screenshot'
      ? 'visible'
      : step.value.target
        ? 'element'
        : step.value.full
          ? 'page'
          : 'visible',
  set: (v: string) => {
    if (step.value.action !== 'screenshot') return
    step.value.full = v === 'page' || undefined
    step.value.target =
      v === 'element' ? (step.value.target ?? { by: 'text', text: '' }) : undefined
  },
})
const howMany = computed({
  get: () => (step.value.action === 'expectCount' ? String(step.value.count) : ''),
  set: (v: string) => step.value.action === 'expectCount' && (step.value.count = Number(v)),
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
const hasValue = (s: Step) =>
  s.action === 'fill' || s.action === 'expectValue' || s.action === 'expectAttribute'
const value = computed({
  get: () => (hasValue(step.value) && 'value' in step.value ? (step.value.value ?? '') : ''),
  set: (v: string) => {
    if (hasValue(step.value)) (step.value as { value?: string }).value = v
  },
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
const screens = computed({
  get: () => (step.value.action === 'scroll' ? String(step.value.screens) : ''),
  set: (v: string) => step.value.action === 'scroll' && (step.value.screens = Number(v)),
})
const seconds = computed({
  get: () => (step.value.action === 'waitFor' ? String(step.value.seconds) : ''),
  set: (v: string) => step.value.action === 'waitFor' && (step.value.seconds = Number(v)),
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
      <template v-if="family">
        <UFormField :label="t('plan.checkWhat')">
          <USelect v-model="check" :items="checkItems" class="w-full sm:w-80" />
        </UFormField>
        <USwitch
          v-if="NEGATABLE.includes(step.action)"
          v-model="opposite"
          :label="t('plan.opposite')"
          size="sm"
        />
      </template>
      <UFormField v-if="step.action === 'click'" :label="t('plan.clickKind')">
        <USelect
          v-model="clickKind"
          :items="[
            { value: 'single', label: t('plan.clickSingle') },
            { value: 'double', label: t('plan.clickDouble') },
            { value: 'right', label: t('plan.clickRight') },
          ]"
          class="w-full sm:w-60"
        />
      </UFormField>
      <template v-if="step.action === 'click'">
        <UFormField :label="t('plan.clickThen')">
          <USelect
            v-model="clickThen"
            :items="[
              { value: 'nothing', label: t('plan.clickNothing') },
              { value: 'tab', label: t('plan.clickTab') },
              { value: 'download', label: t('plan.clickDownload') },
            ]"
            class="w-full sm:w-72"
          />
        </UFormField>
        <UFormField
          v-if="step.download"
          :label="t('plan.downloadName')"
          :help="t('plan.downloadNameHelp')"
          :error="errors['download.name']"
        >
          <UInput v-model="downloadName" class="w-full" autocomplete="off" />
        </UFormField>
      </template>
      <template v-if="step.action === 'dialog'">
        <UFormField :label="t('plan.dialogHow')">
          <USelect
            v-model="dialogAccept"
            :items="[
              { value: true, label: t('plan.dialogAccept') },
              { value: false, label: t('plan.dialogDismiss') },
            ]"
            class="w-full sm:w-60"
          />
        </UFormField>
        <UFormField
          v-if="step.accept"
          :label="t('plan.dialogAnswer')"
          :help="t('plan.dialogAnswerHelp')"
          :error="errors.answer"
        >
          <UInput v-model="dialogAnswer" class="w-full" autocomplete="off" />
        </UFormField>
      </template>
      <UFormField
        v-if="step.action === 'expectDialog'"
        :label="t('plan.dialogText')"
        :error="errors.text"
      >
        <UInput v-model="step.text" class="w-full" autocomplete="off" />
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
        :legend="step.action === 'drag' ? t('plan.dragWhat') : undefined"
        :pick-from="pickFrom"
      />
      <TargetField
        v-if="step.action === 'drag'"
        v-model="step.to"
        :depth="0"
        prefix="to"
        :errors="errors"
        :legend="t('plan.dropOn')"
        :pick-from="pickFrom"
      />
      <FileField v-if="step.action === 'upload'" v-model="step.files" :error="errors.files" />
      <USwitch
        v-if="step.action === 'fill'"
        v-model="sequentially"
        :label="t('plan.sequentially')"
        size="sm"
      />
      <USwitch
        v-if="step.action === 'select' || step.action === 'expectValue'"
        v-model="several"
        :label="t(step.action === 'select' ? 'plan.severalOptions' : 'plan.severalValues')"
        size="sm"
      />
      <UFormField
        v-if="several"
        :label="t(step.action === 'select' ? 'plan.options' : 'plan.values')"
        :error="errors.options || errors.values"
      >
        <ul class="grid gap-2">
          <li v-for="(_, k) in list" :key="k" class="flex items-center gap-2">
            <UInput
              v-model="list[k]"
              class="w-full sm:w-72"
              autocomplete="off"
              :aria-label="t('plan.item', { n: k + 1 })"
            />
            <UButton
              color="neutral"
              variant="ghost"
              icon="i-lucide-x"
              :aria-label="t('plan.removeItem', { n: k + 1 })"
              :disabled="list.length <= 2 && step.action === 'select'"
              @click="list = list.filter((__, i) => i !== k)"
            />
          </li>
        </ul>
        <UButton
          class="mt-2"
          color="neutral"
          variant="outline"
          size="sm"
          icon="i-lucide-plus"
          @click="list = [...list, '']"
          >{{ t('plan.addItem') }}</UButton
        >
      </UFormField>
      <template v-if="step.action === 'expectText'">
        <UFormField :label="t('plan.textExpected')" :error="errors.text">
          <UInput v-model="step.text" class="w-full" autocomplete="off" />
        </UFormField>
        <UCheckbox v-model="exactly" :label="t('plan.exactText')" />
      </template>
      <UFormField
        v-if="step.action === 'expectCount'"
        :label="t('plan.count')"
        :error="errors.count"
      >
        <UInput v-model="howMany" type="number" min="0" step="1" inputmode="numeric" class="w-28" />
      </UFormField>
      <UFormField
        v-if="step.action === 'expectAttribute'"
        :label="t('plan.attribute')"
        :help="t('plan.attributeHelp')"
        :error="errors.name"
      >
        <UInput v-model="step.name" class="w-full sm:w-60" autocomplete="off" />
      </UFormField>
      <ValueField
        v-if="
          (step.action === 'fill' ||
            step.action === 'expectValue' ||
            step.action === 'expectAttribute') &&
          !several
        "
        v-model="value"
        v-model:secret="secret"
        :label="
          t(
            step.action === 'fill'
              ? 'plan.value'
              : step.action === 'expectAttribute'
                ? 'plan.attributeValue'
                : 'plan.expected',
          )
        "
        :error="errors.value || errors.secret"
      />
      <ValueField
        v-if="step.action === 'select' && !several"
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
      <template v-if="step.action === 'scroll'">
        <UFormField :label="t('plan.direction')">
          <USelect
            v-model="step.direction"
            :items="[
              { value: 'down', label: t('plan.down') },
              { value: 'up', label: t('plan.up') },
            ]"
            class="w-full sm:w-60"
          />
        </UFormField>
        <UFormField
          :label="t('plan.screens')"
          :help="t('plan.screensHelp')"
          :error="errors.screens"
        >
          <UInput v-model="screens" type="number" min="1" max="20" step="1" class="w-28" />
        </UFormField>
      </template>
      <template v-if="step.action === 'waitFor'">
        <UFormField :label="t('plan.waitUntil')">
          <USelect
            v-model="step.state"
            :items="[
              { value: 'visible', label: t('plan.appears') },
              { value: 'hidden', label: t('plan.disappears') },
            ]"
            class="w-full sm:w-60"
          />
        </UFormField>
        <UFormField
          :label="t('plan.seconds')"
          :help="t('plan.secondsHelp')"
          :error="errors.seconds"
        >
          <UInput v-model="seconds" type="number" min="1" max="120" step="1" class="w-28" />
        </UFormField>
      </template>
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
      <UCheckbox
        v-if="step.action === 'expectUrl' || step.action === 'expectTitle'"
        v-model="exactly"
        :label="t(step.action === 'expectUrl' ? 'plan.exactUrl' : 'plan.exactTitle')"
      />
      <UFormField v-if="step.action === 'screenshot'" :label="t('plan.shotOf')">
        <USelect
          v-model="shotOf"
          :items="[
            { value: 'visible', label: t('plan.shotVisible') },
            { value: 'page', label: t('plan.shotPage') },
            { value: 'element', label: t('plan.shotElement') },
          ]"
          class="w-full sm:w-60"
        />
      </UFormField>
      <template v-if="isLook && (step.action === 'expectLook' || step.action === 'expectPageLook')">
        <UFormField :label="t('plan.lookName')" :help="t('plan.lookNameHelp')" :error="errors.name">
          <UInput v-model="step.name" class="w-full sm:w-72" maxlength="56" autocomplete="off" />
        </UFormField>
        <UCheckbox
          v-if="step.action === 'expectPageLook'"
          v-model="wholePage"
          :label="t('plan.wholePage')"
        />
        <div class="grid gap-3">
          <div v-for="(_, k) in masks" :key="k" class="grid gap-2">
            <TargetField
              v-model="masks[k]!"
              :depth="0"
              :prefix="`mask.${k}`"
              :errors="errors"
              :legend="t('plan.maskN', { n: k + 1 })"
            />
            <UButton
              class="justify-self-start"
              color="neutral"
              variant="ghost"
              size="sm"
              icon="i-lucide-x"
              @click="masks = masks.filter((__, i) => i !== k)"
              >{{ t('plan.removeMask', { n: k + 1 }) }}</UButton
            >
          </div>
          <UButton
            class="justify-self-start"
            color="neutral"
            variant="outline"
            size="sm"
            icon="i-lucide-eye-off"
            @click="masks = [...masks, { by: 'text', text: '' }]"
            >{{ t('plan.addMask') }}</UButton
          >
        </div>
        <UFormField :label="t('plan.tolerance')" :help="t('plan.toleranceHelp')">
          <USelect
            v-model="tolerance"
            :items="[
              { value: 'strict', label: t('plan.toleranceStrict') },
              { value: 'normal', label: t('plan.toleranceNormal') },
              { value: 'loose', label: t('plan.toleranceLoose') },
            ]"
            class="w-full sm:w-60"
          />
        </UFormField>
      </template>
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
