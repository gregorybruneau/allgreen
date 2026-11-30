<script setup lang="ts">
// How to let Claude drive this app: the configuration to copy, with this installation's own paths.
import { useToast } from '@nuxt/ui/composables'
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../api.js'
import { errorText } from '../errors.js'

const i18n = useI18n()
const { t } = i18n
const toast = useToast()
const launch = ref<{ command: string; args: string[] }>()
const failure = ref('')
onMounted(() =>
  api<{ command: string; args: string[] }>('GET', '/api/app/assistant').then(
    (r) => (launch.value = r),
    (e: unknown) => (failure.value = errorText(e, i18n)),
  ),
)

// Windows paths keep their backslashes (PowerShell and cmd take them as they are); no folder name holds a quote
const quote = (s: string) => `"${s}"`
const blocks = computed(() => {
  const l = launch.value
  if (!l) return []
  const [main, ...rest] = l.args
  return [
    {
      name: 'Claude Desktop',
      help: t('assistant.desktopHelp'),
      text: JSON.stringify({ mcpServers: { allgreen: l } }, null, 2),
    },
    {
      name: 'Claude Code',
      help: t('assistant.codeHelp'),
      text: [
        'claude mcp add --transport stdio allgreen --',
        quote(l.command),
        quote(main ?? ''),
        ...rest.map((a) => (a.startsWith('-') || /^[a-z]+$/.test(a) ? a : quote(a))),
      ].join(' '),
    },
  ]
})

// a Claude Desktop extension made for this machine, saved where downloads go
const saving = ref(false)
const saved = ref('')
const saveFailure = ref('')
async function saveExtension() {
  saving.value = true
  saveFailure.value = ''
  try {
    saved.value = (await api<{ path: string }>('POST', '/api/app/assistant/mcpb', {})).path
  } catch (e) {
    saveFailure.value = errorText(e, i18n)
  } finally {
    saving.value = false
  }
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.add({ title: t('assistant.copied'), color: 'success', icon: 'i-lucide-check' })
  } catch {
    toast.add({ title: t('assistant.copyFailed'), color: 'error', icon: 'i-lucide-circle-alert' })
  }
}
</script>

<template>
  <h1 class="text-2xl font-semibold tracking-tight">{{ t('assistant.title') }}</h1>
  <p class="mt-2 text-muted">{{ t('assistant.intro') }}</p>
  <UAlert
    v-if="failure"
    class="mt-6"
    color="error"
    variant="subtle"
    icon="i-lucide-circle-alert"
    :title="t('common.loadFailed')"
    :description="failure"
    role="alert"
  />
  <section
    v-for="b in blocks"
    :key="b.name"
    class="mt-8"
    :aria-labelledby="`assistant-${b.name.replace(' ', '-')}`"
  >
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 :id="`assistant-${b.name.replace(' ', '-')}`" class="text-lg font-semibold">
        {{ b.name }}
      </h2>
      <UButton color="neutral" variant="outline" icon="i-lucide-copy" @click="copy(b.text)">
        {{ t('assistant.copy') }}
      </UButton>
    </div>
    <p class="mt-1 text-sm text-muted">{{ b.help }}</p>
    <pre
      class="mt-3 overflow-x-auto rounded-lg border border-default bg-elevated p-3 text-sm"
      tabindex="0"
      >{{ b.text }}</pre>
    <template v-if="b.name === 'Claude Desktop'">
      <h3 id="assistant-extension" class="mt-6 font-semibold">
        {{ t('assistant.extensionTitle') }}
      </h3>
      <p class="mt-1 text-sm text-muted">{{ t('assistant.extensionHelp') }}</p>
      <ol class="mt-3 grid list-decimal gap-3 pl-5 text-sm" aria-labelledby="assistant-extension">
        <li>
          {{ t('assistant.extensionStep1') }}
          <div class="mt-2 grid gap-2">
            <UButton
              class="justify-self-start"
              color="neutral"
              variant="outline"
              icon="i-lucide-download"
              :loading="saving"
              @click="saveExtension"
              >{{ t('assistant.extension') }}</UButton
            >
            <p role="status">
              <template v-if="saved">{{ t('assistant.extensionSaved', { path: saved }) }}</template>
            </p>
            <p v-if="saveFailure" role="alert" class="text-error">{{ saveFailure }}</p>
          </div>
        </li>
        <li>{{ t('assistant.extensionStep2') }}</li>
        <li>{{ t('assistant.extensionStep3') }}</li>
        <li>{{ t('assistant.extensionStep4') }}</li>
      </ol>
    </template>
  </section>
  <p v-if="blocks.length" class="mt-8 text-sm text-muted">{{ t('assistant.notes') }}</p>
</template>
