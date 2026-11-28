<script setup lang="ts">
// An in-page question with two answers (the browser's own confirm box is never used); the slot adds to it.
defineProps<{
  open: boolean
  title: string
  description: string
  cancel: string
  confirm: string
}>()
const emit = defineEmits<{ answer: [ok: boolean] }>()
</script>

<template>
  <UModal
    :open="open"
    :title="title"
    :description="description"
    @update:open="(o: boolean) => !o && emit('answer', false)"
  >
    <template v-if="$slots.default" #body><slot /></template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="outline" @click="emit('answer', false)">{{
          cancel
        }}</UButton>
        <UButton color="error" @click="emit('answer', true)">{{ confirm }}</UButton>
      </div>
    </template>
  </UModal>
</template>
