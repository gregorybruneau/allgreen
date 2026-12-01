<script setup lang="ts">
// Write-only: the API only says whether a secret has a value, and a typed value is dropped once sent.
import { useToast } from '@nuxt/ui/composables'
import { onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { toSecretName } from '../../core/refs.js'
import { api, ApiError } from '../api.js'
import { appState } from '../app-mode.js'
import { errorText, focusFailure } from '../errors.js'

const i18n = useI18n()
const { t } = i18n
const toast = useToast()
const secrets = ref<{ name: string; set: boolean }[]>()
const drafts = reactive<Record<string, string>>({})
const failure = ref('')

const load = async () => {
  secrets.value = await api('GET', '/api/secrets')
}
onMounted(() => load().catch((e: unknown) => (failure.value = errorText(e, i18n))))

// a secret added here, before any plan uses it
const fresh = reactive({ name: '', value: '' })
const badName = ref(false)
const taken = ref(false)
async function add() {
  const name = toSecretName(fresh.name)
  badName.value = !name
  taken.value = !!name && !!secrets.value?.some((x) => x.name === name)
  if (!name || taken.value) return // its value is changed in its own row, not overwritten from here
  if (await put(name, fresh.value)) Object.assign(fresh, { name: '', value: '' })
}

async function put(name: string, value: string): Promise<boolean> {
  failure.value = ''
  try {
    await api('PUT', `/api/secrets/${encodeURIComponent(name)}`, { value })
    drafts[name] = ''
    await load()
    toast.add({ title: t(value ? 'secrets.saved' : 'secrets.cleared', { name }), color: 'success' })
    return true
  } catch (e) {
    const badValue =
      e instanceof ApiError &&
      (e.details.issues as { path: string }[] | undefined)?.some((i) => i.path === 'value')
    failure.value = badValue ? t('secrets.invalidValue') : errorText(e, i18n)
    await focusFailure()
    return false
  }
}
</script>

<template>
  <h1 class="text-2xl font-semibold tracking-tight">{{ t('secrets.title') }}</h1>
  <p class="mt-2 text-muted">{{ t(appState ? 'secrets.introApp' : 'secrets.intro') }}</p>
  <UAlert
    v-if="failure"
    class="mt-6"
    color="error"
    variant="subtle"
    :title="failure"
    role="alert"
    tabindex="-1"
    data-failure
  />
  <form
    class="mt-6 grid gap-3 rounded-lg border border-default p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start"
    :aria-label="t('secrets.addTitle')"
    novalidate
    @submit.prevent="add"
  >
    <UFormField
      :label="t('secrets.name')"
      :help="badName || taken ? undefined : t('secrets.nameHelp')"
      :error="(badName && t('secrets.badName')) || (taken && t('secrets.taken'))"
    >
      <UInput v-model="fresh.name" class="w-full" autocomplete="off" spellcheck="false" />
    </UFormField>
    <UFormField :label="t('secrets.value')">
      <UInput v-model="fresh.value" class="w-full" type="password" autocomplete="new-password" />
    </UFormField>
    <UButton
      type="submit"
      icon="i-lucide-plus"
      class="sm:mt-6"
      :disabled="!fresh.name || !fresh.value"
      >{{ t('secrets.add') }}</UButton
    >
  </form>
  <p v-if="!secrets" class="mt-8 text-muted">{{ t('common.loading') }}</p>
  <p v-else-if="!secrets.length" class="mt-8 text-muted">{{ t('secrets.empty') }}</p>
  <ul v-else class="mt-8 divide-y divide-default rounded-lg border border-default">
    <li
      v-for="s in secrets"
      :key="s.name"
      class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="flex items-center gap-3">
        <span class="font-mono text-sm font-medium">{{ s.name }}</span>
        <UBadge
          :color="s.set ? 'success' : 'neutral'"
          variant="subtle"
          :icon="s.set ? 'i-lucide-lock' : 'i-lucide-lock-open'"
          :label="t(s.set ? 'secrets.isSet' : 'secrets.unset')"
        />
      </div>
      <form class="flex gap-2" @submit.prevent="put(s.name, drafts[s.name] ?? '')">
        <UInput
          v-model="drafts[s.name]"
          type="password"
          autocomplete="new-password"
          :aria-label="t('secrets.newValue', { name: s.name })"
          :placeholder="t('secrets.placeholder')"
        />
        <UButton type="submit" :disabled="!drafts[s.name]">{{ t('secrets.set') }}</UButton>
        <UButton v-if="s.set" color="neutral" variant="ghost" @click="put(s.name, '')">{{
          t('secrets.clear')
        }}</UButton>
      </form>
    </li>
  </ul>
</template>
