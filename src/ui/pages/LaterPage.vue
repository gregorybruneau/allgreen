<script setup lang="ts">
// Placeholder for the plans and runs pages (built by later tasks).
defineProps<{ page: 'plans' | 'runs' }>()
</script>

<template>
  <h1 class="text-2xl font-semibold">{{ $t(`nav.${page}`) }}</h1>
  <p class="mt-2 text-muted">{{ $t(`later.${page}`) }}</p>
</template>
