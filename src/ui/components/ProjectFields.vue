<script setup lang="ts">
// A new project's name and site address, as the server checks them (its errors by field in `errors`).
import { useI18n } from 'vue-i18n'

defineProps<{ errors: Record<string, string> }>()
const name = defineModel<string>('name', { required: true })
const baseUrl = defineModel<string>('baseUrl', { required: true })
const { t } = useI18n()
</script>

<template>
  <UFormField :label="t('project.name')" :error="errors.name" required>
    <UInput v-model="name" class="w-full" autocomplete="off" />
  </UFormField>
  <UFormField
    :label="t('project.baseUrl')"
    :help="t('project.baseUrlHelp')"
    :error="errors.baseUrl"
    required
  >
    <UInput v-model="baseUrl" class="w-full" inputmode="url" autocomplete="url" />
  </UFormField>
</template>
