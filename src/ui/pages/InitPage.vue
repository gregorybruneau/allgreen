<script setup lang="ts">
// Shown instead of every page while the folder has no project.
import { useToast } from '@nuxt/ui/composables'
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { api } from '../api.js'
import { useFormErrors } from '../form-errors.js'
import { reloadProject } from '../project.js'

const { t } = useI18n()
const router = useRouter()
const toast = useToast()
const state = reactive({ name: '', baseUrl: '' })
const { errors, other, show } = useFormErrors(['name', 'baseUrl'])
const busy = ref(false)

async function create() {
  busy.value = true
  try {
    await api('POST', '/api/project/init', state)
    await router.push('/project')
    await reloadProject()
    toast.add({ title: t('init.created'), color: 'success', icon: 'i-lucide-circle-check' })
  } catch (e) {
    await show(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <h1 class="text-2xl font-semibold tracking-tight">{{ t('init.title') }}</h1>
  <p class="mt-2 text-muted">{{ t('init.intro') }}</p>
  <form class="mt-8 grid gap-6" novalidate @submit.prevent="create">
    <UFormField :label="t('project.name')" :error="errors.name" required>
      <UInput v-model="state.name" class="w-full" autocomplete="off" />
    </UFormField>
    <UFormField
      :label="t('project.baseUrl')"
      :help="t('project.baseUrlHelp')"
      :error="errors.baseUrl"
      required
    >
      <UInput v-model="state.baseUrl" class="w-full" inputmode="url" autocomplete="url" />
    </UFormField>
    <UAlert
      v-for="m in other"
      :key="m"
      color="error"
      variant="subtle"
      :title="m"
      role="alert"
      tabindex="-1"
      data-failure
    />
    <div>
      <UButton type="submit" :loading="busy" icon="i-lucide-folder-plus">
        {{ t('init.create') }}
      </UButton>
    </div>
  </form>
</template>
