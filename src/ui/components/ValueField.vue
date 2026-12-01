<script setup lang="ts">
// A typed value, or a secret: then the plan holds only `{{NAME}}` and the value stays in the secrets file.
import { computed, inject, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { secretRefName, toSecretName } from '../../core/refs.js'
import { api } from '../api.js'
import { errorText } from '../errors.js'
import { SECRETS } from '../lib/step-form.js'

const value = defineModel<string>({ required: true })
// owned by the editor, which refuses to save a secret left without a name
const secret = defineModel<boolean>('secret', { required: true })
defineProps<{ label: string; error?: string | undefined }>()
const i18n = useI18n()
const { t } = i18n
const secrets = inject(SECRETS)
const badName = ref(false)

// a secret chosen without a value gets one here, saved at once (the plan itself is saved with its own button)
const missing = computed(() => {
  const known = secrets?.withValue.value
  return secret.value && !!name.value && !!known && !known.includes(name.value)
})
const typed = ref('')
const savingValue = ref(false)
const valueFailure = ref('')
const justSaved = ref('')
async function saveValue() {
  const n = name.value
  if (!n || !typed.value || !secrets) return
  savingValue.value = true
  valueFailure.value = ''
  try {
    await api('PUT', `/api/secrets/${encodeURIComponent(n)}`, { value: typed.value })
    secrets.withValue.value = [...(secrets.withValue.value ?? []), n]
    typed.value = ''
    justSaved.value = n
  } catch (e) {
    valueFailure.value = errorText(e, i18n)
  } finally {
    savingValue.value = false
  }
}

const name = computed({
  get: () => secretRefName(value.value),
  set: (n: string | undefined) => (value.value = n ? `{{${n}}}` : ''),
})
function toggle(on: boolean) {
  secret.value = on
  value.value = ''
}
function create(typed: string) {
  const n = toSecretName(typed)
  badName.value = !n
  if (!n || !secrets) return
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
    <div v-if="missing" class="flex flex-wrap items-end gap-2">
      <UFormField
        :label="t('plan.secretValue', { name })"
        :help="t('plan.secretValueHelp')"
        :error="valueFailure || undefined"
      >
        <UInput
          v-model="typed"
          type="password"
          autocomplete="new-password"
          class="w-full sm:w-72"
          @keydown.enter.prevent="saveValue"
        />
      </UFormField>
      <UButton
        color="neutral"
        variant="outline"
        :loading="savingValue"
        :disabled="!typed"
        @click="saveValue"
        >{{ t('plan.saveValue') }}</UButton
      >
    </div>
    <p
      v-else-if="secret && name && justSaved === name"
      class="flex items-center gap-1 text-sm text-success"
      role="status"
    >
      <UIcon name="i-lucide-lock" class="size-4" />{{ t('secrets.isSet') }}
    </p>
    <USwitch
      :model-value="secret"
      :label="t('plan.useSecret')"
      size="sm"
      @update:model-value="toggle"
    />
  </div>
</template>
