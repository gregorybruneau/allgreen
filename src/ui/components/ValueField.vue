<script setup lang="ts">
// A typed value, or a secret: then the plan holds only `{{NAME}}` and the value stays in the secrets file.
import { computed, inject, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { secretRefName } from '../../core/refs.js'
import { SECRETS } from '../lib/step-form.js'

const value = defineModel<string>({ required: true })
// owned by the editor, which refuses to save a secret left without a name
const secret = defineModel<boolean>('secret', { required: true })
defineProps<{ label: string; error?: string | undefined }>()
const { t } = useI18n()
const secrets = inject(SECRETS)
const badName = ref(false)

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
  if (badName.value || !secrets) return
  if (!secrets.names.value.includes(n)) secrets.names.value = [...secrets.names.value, n]
  name.value = n
}
</script>

<template>
  <div class="grid gap-3">
    <UFormField
      v-if="secret"
      :label="t('plan.secret')"
      :help="secrets?.failure.value || undefined"
      :error="badName ? t('plan.invalid.badSecret') : error"
    >
      <USelectMenu
        v-model="name"
        :items="secrets?.names.value ?? []"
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
