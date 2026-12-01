<script setup lang="ts">
// Why a run did not start; the link (if any) leads to the fix.
import type { LaunchFailure } from '../lib/launch.js'
defineProps<{ failure: LaunchFailure }>()
</script>

<template>
  <UAlert
    color="error"
    variant="subtle"
    icon="i-lucide-circle-alert"
    :title="failure.text"
    :actions="
      failure.link
        ? [{ label: failure.link.label, to: failure.link.to, color: 'error', variant: 'outline' }]
        : []
    "
    role="alert"
    tabindex="-1"
    data-failure
  />
</template>
