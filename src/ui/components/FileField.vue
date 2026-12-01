<script setup lang="ts">
// The files an upload step sends: picked among the project's files, or chosen on this computer (then kept in the
// project, so the plan finds them wherever it runs).
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { api, uploadFile } from '../api.js'
import { errorText } from '../errors.js'

const files = defineModel<string[]>({ required: true })
defineProps<{ error?: string | undefined }>()
const i18n = useI18n()
const { t } = i18n
const known = ref<string[]>([])
const failure = ref('')
const sending = ref(false)
onMounted(async () => {
  known.value = await api<string[]>('GET', '/api/files').catch(() => [])
})

async function choose(event: Event) {
  const input = event.target as HTMLInputElement
  const chosen = [...(input.files ?? [])]
  input.value = '' // the same file chosen again still counts
  failure.value = ''
  sending.value = true
  try {
    for (const file of chosen) {
      const name = await uploadFile(file)
      if (!known.value.includes(name)) known.value = [...known.value, name].sort()
      if (!files.value.includes(name)) files.value = [...files.value, name]
    }
  } catch (e) {
    failure.value = errorText(e, i18n)
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <UFormField
    :label="t('plan.files')"
    :help="t('plan.filesHelp')"
    :error="failure || error || undefined"
  >
    <div class="grid gap-2">
      <USelectMenu
        v-model="files"
        :items="known"
        multiple
        :placeholder="t('plan.filesNone')"
        class="w-full sm:w-80"
      />
      <label
        class="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium ring ring-accented ring-inset hover:bg-elevated focus-within:outline-2 focus-within:outline-primary"
      >
        <UIcon :name="sending ? 'i-lucide-loader-circle' : 'i-lucide-upload'" class="size-4" />
        {{ t('plan.chooseFile') }}
        <input
          type="file"
          multiple
          class="sr-only"
          :aria-label="t('plan.chooseFile')"
          @change="choose"
        />
      </label>
    </div>
  </UFormField>
</template>
