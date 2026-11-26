<script setup lang="ts">
// A typed value, or a secret: then the plan holds only `{{NAME}}` and the value stays in the secrets file.
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { secretRefName } from '../../core/refs.js'

const value = defineModel<string>({ required: true })
defineProps<{ label: string; error?: string | undefined }>()
const names = defineModel<string[]>('names', { required: true })
const { t } = useI18n()
const secret = ref(secretRefName(value.value) !== undefined)
const badName = ref(false)
// a plan reloaded from disk decides again; an empty value keeps the switch as the user left it
watch(value, (v) => (secret.value = secretRefName(v) !== undefined || (secret.value && !v)))

const name = computed({
  get: () => secretRefName(value.value),
  set: (n: string | undefined) => (value.value = n ? `{{${n}}}` : ''),
})
function toggle(on: boolean) {
  secret.value = on
  value.value = ''
}
function create(typed: string) {
  const n = typed
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_')
  badName.value = !secretRefName(`{{${n}}}`)
  if (badName.value) return
  if (!names.value.includes(n)) names.value = [...names.value, n]
  name.value = n
}
</script>

<template>
  <div class="grid gap-3">
    <UFormField
      v-if="secret"
      :label="t('plan.secret')"
      :error="badName ? t('plan.invalid.secret') : error"
    >
      <USelectMenu
        v-model="name"
        :items="names"
        create-item
        :placeholder="t('plan.secretPlaceholder')"
        class="w-full sm:w-72"
        @create="create"
      />
    </UFormField>
    <UFormField v-else :label="label" :error="error">
      <UInput v-model="value" class="w-full" autocomplete="off" />
    </UFormField>
    <USwitch
      :model-value="secret"
      :label="t('plan.useSecret')"
      size="sm"
      @update:model-value="toggle"
    />
  </div>
</template>
