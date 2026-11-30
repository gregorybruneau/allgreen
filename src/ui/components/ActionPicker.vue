<script setup lang="ts">
// "Add a step": every action, grouped by intent, each with a sentence saying what it does; searched by its
// label, sentence and a few synonyms. Choosing one closes the window; closing it chooses nothing.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Step } from '../../core/schema.js'

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ pick: [action: Step['action']] }>()
const { t, te } = useI18n()
/** An action was chosen: the new step's field takes the keyboard, not the button that opened the window. */
let chosen = false
const keepFocus = (e: Event) => {
  if (chosen) e.preventDefault()
  chosen = false
}

const GROUPS: [string, [Step['action'], string][]][] = [
  [
    'go',
    [
      ['goto', 'i-lucide-globe'],
      ['wait', 'i-lucide-timer'],
    ],
  ],
  [
    'act',
    [
      ['click', 'i-lucide-mouse-pointer-click'],
      ['fill', 'i-lucide-text-cursor-input'],
      ['select', 'i-lucide-list'],
      ['check', 'i-lucide-square-check'],
      ['press', 'i-lucide-keyboard'],
    ],
  ],
  [
    'check',
    [
      ['expectVisible', 'i-lucide-eye'],
      ['expectHidden', 'i-lucide-eye-off'],
      ['expectUrl', 'i-lucide-link'],
      ['expectTitle', 'i-lucide-heading'],
      ['expectValue', 'i-lucide-text-search'],
    ],
  ],
  ['keep', [['screenshot', 'i-lucide-camera']]],
]

const groups = computed(() =>
  GROUPS.map(([id, actions]) => ({
    id,
    label: t(`actionGroups.${id}`),
    items: actions.map(([action, icon]) => ({
      label: t(`actions.${action}`),
      description: t(`actionHelp.${action}`),
      keywords: te(`actionKeywords.${action}`) ? t(`actionKeywords.${action}`) : '',
      icon,
      onSelect: () => {
        chosen = true
        open.value = false
        emit('pick', action)
      },
    })),
  })),
)
/** Enter with no action highlighted (the list dropped it): the first one shown, as when nothing moved the pointer. */
function pickFirstIfNone(event: KeyboardEvent) {
  const list = event.currentTarget as HTMLElement
  if (list.querySelector('[role="option"][data-highlighted]')) return
  const first = list.querySelector<HTMLElement>('[role="option"]')
  if (!first) return
  event.preventDefault()
  event.stopPropagation()
  first.click()
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="t('plan.add')"
    :content="{ onCloseAutoFocus: keepFocus }"
    :ui="{ body: 'p-0 sm:p-0' }"
  >
    <template #body>
      <!-- the list drops its highlight when it shrinks away from a resting pointer: Enter then takes the first action -->
      <UCommandPalette
        :groups="groups"
        :placeholder="t('plan.searchAction')"
        :fuse="{
          fuseOptions: {
            keys: ['label', 'description', 'keywords'],
            threshold: 0.3,
            ignoreLocation: true,
          },
        }"
        :ui="{ itemDescription: 'text-muted whitespace-normal' }"
        class="max-h-[70vh]"
        @keydown.enter.capture="pickFirstIfNone"
      >
        <template #empty>
          <p class="p-4 text-sm text-muted">{{ t('plan.noAction') }}</p>
        </template>
      </UCommandPalette>
    </template>
  </UModal>
</template>
