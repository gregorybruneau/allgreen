<script setup lang="ts">
// How to let an AI app drive this one over MCP: per app, the steps and what to copy, with this installation's paths.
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
const text = computed(() => {
  const l = launch.value
  if (!l) return undefined
  const [main, ...rest] = l.args
  return {
    command: l.command,
    config: JSON.stringify({ mcpServers: { allgreen: l } }, null, 2),
    claudeCode: [
      'claude mcp add --transport stdio allgreen --',
      quote(l.command),
      quote(main ?? ''),
      ...rest.map((a) => (a.startsWith('-') || /^[a-z]+$/.test(a) ? a : quote(a))),
    ].join(' '),
    // one line for apps that take the arguments as text: a path with a space is quoted
    args: l.args.map((a) => (/\s/.test(a) ? quote(a) : a)).join(' '),
  }
})

const tabs = computed(() => [
  { label: 'Claude Desktop', slot: 'desktop' as const, value: 'desktop' },
  { label: 'Claude Code', slot: 'code' as const, value: 'code' },
  { label: t('assistant.other'), slot: 'other' as const, value: 'other' },
])

async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    toast.add({ title: t('assistant.copied'), color: 'success', icon: 'i-lucide-check' })
  } catch {
    toast.add({ title: t('assistant.copyFailed'), color: 'error', icon: 'i-lucide-circle-alert' })
  }
}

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
  <template v-else-if="text">
    <h2 class="mt-8 text-lg font-semibold">{{ t('assistant.which') }}</h2>
    <UTabs :items="tabs" default-value="desktop" variant="link" class="mt-3">
      <template #desktop>
        <div class="grid gap-8 pt-4">
          <section aria-labelledby="assistant-extension">
            <h3 id="assistant-extension" class="font-semibold">
              {{ t('assistant.extensionTitle') }}
            </h3>
            <ol
              class="mt-3 grid list-decimal gap-3 pl-5 text-sm"
              aria-labelledby="assistant-extension"
            >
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
                    <template v-if="saved">{{
                      t('assistant.extensionSaved', { path: saved })
                    }}</template>
                  </p>
                  <p v-if="saveFailure" role="alert" class="text-error">{{ saveFailure }}</p>
                </div>
              </li>
              <li>{{ t('assistant.extensionStep2') }}</li>
              <li>{{ t('assistant.extensionStep3') }}</li>
              <li>{{ t('assistant.ask') }}</li>
            </ol>
          </section>
          <UCollapsible>
            <UButton
              color="neutral"
              variant="ghost"
              trailing-icon="i-lucide-chevron-down"
              class="-ml-2.5"
              >{{ t('assistant.byHand') }}</UButton
            >
            <template #content>
              <ol class="mt-3 grid list-decimal gap-3 pl-5 text-sm">
                <li>{{ t('assistant.byHandStep1') }}</li>
                <li>
                  {{ t('assistant.byHandStep2') }}
                  <div class="mt-2 grid gap-2">
                    <UButton
                      class="justify-self-start"
                      color="neutral"
                      variant="outline"
                      icon="i-lucide-copy"
                      @click="copy(text.config)"
                      >{{ t('assistant.copy') }}</UButton
                    >
                    <pre
                      class="overflow-x-auto rounded-lg border border-default bg-elevated p-3"
                      tabindex="0"
                      >{{ text.config }}</pre>
                  </div>
                </li>
                <li>{{ t('assistant.byHandStep3') }}</li>
                <li>{{ t('assistant.ask') }}</li>
              </ol>
            </template>
          </UCollapsible>
        </div>
      </template>
      <template #code>
        <ol class="grid list-decimal gap-3 pt-4 pl-5 text-sm">
          <li>
            {{ t('assistant.codeStep1') }}
            <div class="mt-2 grid gap-2">
              <UButton
                class="justify-self-start"
                color="neutral"
                variant="outline"
                icon="i-lucide-copy"
                @click="copy(text.claudeCode)"
                >{{ t('assistant.copy') }}</UButton
              >
              <pre
                class="overflow-x-auto rounded-lg border border-default bg-elevated p-3"
                tabindex="0"
                >{{ text.claudeCode }}</pre>
            </div>
          </li>
          <li>{{ t('assistant.codeStep2') }}</li>
          <li>{{ t('assistant.ask') }}</li>
        </ol>
      </template>
      <template #other>
        <div class="grid gap-3 pt-4 text-sm">
          <p class="text-muted">{{ t('assistant.otherHelp') }}</p>
          <ol class="grid list-decimal gap-3 pl-5">
            <li>{{ t('assistant.otherStep1') }}</li>
            <li>
              {{ t('assistant.otherStep2') }}
              <div class="mt-2 grid gap-2">
                <UButton
                  class="justify-self-start"
                  color="neutral"
                  variant="outline"
                  icon="i-lucide-copy"
                  @click="copy(text.config)"
                  >{{ t('assistant.copy') }}</UButton
                >
                <pre
                  class="overflow-x-auto rounded-lg border border-default bg-elevated p-3"
                  tabindex="0"
                  >{{ text.config }}</pre>
                <p class="mt-2">{{ t('assistant.otherApart') }}</p>
                <UFormField :label="t('assistant.command')">
                  <UInput :model-value="text.command" readonly class="w-full">
                    <template #trailing>
                      <UButton
                        color="neutral"
                        variant="link"
                        size="sm"
                        icon="i-lucide-copy"
                        :aria-label="t('assistant.copyCommand')"
                        @click="copy(text.command)"
                      />
                    </template>
                  </UInput>
                </UFormField>
                <UFormField :label="t('assistant.arguments')">
                  <UInput :model-value="text.args" readonly class="w-full">
                    <template #trailing>
                      <UButton
                        color="neutral"
                        variant="link"
                        size="sm"
                        icon="i-lucide-copy"
                        :aria-label="t('assistant.copyArguments')"
                        @click="copy(text.args)"
                      />
                    </template>
                  </UInput>
                </UFormField>
              </div>
            </li>
            <li>{{ t('assistant.ask') }}</li>
          </ol>
        </div>
      </template>
    </UTabs>
    <UAlert
      class="mt-8"
      color="neutral"
      variant="subtle"
      icon="i-lucide-info"
      :description="t('assistant.notes')"
    />
  </template>
</template>
