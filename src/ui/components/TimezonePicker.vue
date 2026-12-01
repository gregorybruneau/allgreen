<script setup lang="ts">
// The time zone, picked from a searchable list as the project switcher is ("Paris" finds Europe/Paris).
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const zone = defineModel<string>({ required: true })
const { t } = useI18n()
const open = ref(false)
const ZONES = ['UTC', ...Intl.supportedValuesOf('timeZone')]
const groups = computed(() => [
  {
    id: 'zones',
    items: [
      { label: t('project.timezoneDefault'), value: '' },
      ...ZONES.map((z) => ({ label: z, value: z })),
    ].map((item) => ({
      ...item,
      ...(item.value === zone.value && { icon: 'i-lucide-check' }),
      onSelect: () => {
        zone.value = item.value
        open.value = false
      },
    })),
  },
])
</script>

<template>
  <UPopover
    v-model:open="open"
    :modal="false"
    :content="{ align: 'start' }"
    :ui="{ content: 'w-(--reka-popover-trigger-width) min-w-64' }"
  >
    <UButton
      color="neutral"
      variant="outline"
      block
      class="justify-between"
      trailing-icon="i-lucide-chevrons-up-down"
      :aria-label="`${t('project.timezone')}: ${zone || t('project.timezoneDefault')}`"
    >
      <span class="truncate">{{ zone || t('project.timezoneDefault') }}</span>
    </UButton>
    <template #content>
      <!-- exact pieces of the name, not fuzzy matches; every zone shown, not the first 12 -->
      <UCommandPalette
        :groups="groups"
        :placeholder="t('project.timezoneSearch')"
        :fuse="{ resultLimit: 500, fuseOptions: { threshold: 0, ignoreLocation: true } }"
        :aria-label="t('project.timezone')"
        class="max-h-80"
      />
    </template>
  </UPopover>
</template>
