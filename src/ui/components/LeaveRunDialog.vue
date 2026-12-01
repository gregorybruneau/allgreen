<script setup lang="ts">
// In the desktop app, going to "My projects" while a run is going asks first: stop the run, or wait (Escape).
import { onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { api } from '../api.js'
import { appState } from '../app-mode.js'
import ConfirmModal from './ConfirmModal.vue'

const { t } = useI18n()
const asking = ref(false)
const stopping = ref(false)
let answer: ((stop: boolean) => void) | undefined

const remove = useRouter().beforeEach(async (to, from) => {
  if (to.path !== '/projects' || from.path === '/projects' || !appState.value?.open) return
  const runs = await api<{ id: string; status: string }[]>('GET', '/api/runs').catch(() => [])
  const id = runs[0]?.status === 'running' ? runs[0].id : undefined
  if (!id) return
  asking.value = true
  const stop = await new Promise<boolean>((r) => (answer = r))
  if (!stop) {
    asking.value = false
    return false
  }
  // answered once the run has ended: another project can then be opened
  stopping.value = true
  try {
    await api('POST', `/api/runs/${encodeURIComponent(id)}/stop`)
  } finally {
    asking.value = stopping.value = false
  }
})
onUnmounted(remove)
</script>

<template>
  <ConfirmModal
    :open="asking"
    :title="t('leave.title')"
    :description="t('leave.text')"
    :cancel="t('leave.wait')"
    :confirm="t('leave.stop')"
    :busy="stopping"
    tone="primary"
    @answer="(stop) => answer?.(stop)"
  >
    <template v-if="stopping" #default>
      <p role="status">{{ t('leave.stopping') }}</p>
    </template>
  </ConfirmModal>
</template>
