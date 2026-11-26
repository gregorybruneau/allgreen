<script setup lang="ts">
// Shown after a `409 conflict`: the file changed on disk since this page read it.
defineEmits<{ reload: [] }>()
</script>

<template>
  <UAlert
    color="warning"
    variant="subtle"
    icon="i-lucide-refresh-cw"
    :title="$t('conflict.title')"
    :description="$t('conflict.text')"
    :actions="[{ label: $t('conflict.reload'), color: 'warning', onClick: () => $emit('reload') }]"
    role="alert"
  />
</template>
