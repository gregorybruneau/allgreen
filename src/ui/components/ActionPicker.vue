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

/** By intent: [i18n key, the action it adds, icon]; a check family adds its first check (what is checked comes next). */
const GROUPS: [string, [string, Step['action'], string][]][] = [
  [
    'go',
    [
      ['actions.goto', 'goto', 'i-lucide-globe'],
      ['actions.goBack', 'goBack', 'i-lucide-arrow-left'],
      ['actions.goForward', 'goForward', 'i-lucide-arrow-right'],
      ['actions.reload', 'reload', 'i-lucide-rotate-cw'],
      ['actions.firstTab', 'firstTab', 'i-lucide-panel-top'],
      ['actions.waitFor', 'waitFor', 'i-lucide-hourglass'],
      ['actions.wait', 'wait', 'i-lucide-timer'],
    ],
  ],
  [
    'act',
    [
      ['actions.click', 'click', 'i-lucide-mouse-pointer-click'],
      ['actions.hover', 'hover', 'i-lucide-mouse-pointer-2'],
      ['actions.fill', 'fill', 'i-lucide-text-cursor-input'],
      ['actions.select', 'select', 'i-lucide-list'],
      ['actions.check', 'check', 'i-lucide-square-check'],
      ['actions.press', 'press', 'i-lucide-keyboard'],
      ['actions.upload', 'upload', 'i-lucide-paperclip'],
      ['actions.drag', 'drag', 'i-lucide-move'],
      ['actions.scrollTo', 'scrollTo', 'i-lucide-arrow-down-to-line'],
      ['actions.scroll', 'scroll', 'i-lucide-arrow-down-up'],
      ['actions.focus', 'focus', 'i-lucide-focus'],
      ['actions.tap', 'tap', 'i-lucide-pointer'],
      ['actions.dialog', 'dialog', 'i-lucide-message-square-warning'],
    ],
  ],
  [
    'check',
    [
      ['families.element', 'expectVisible', 'i-lucide-scan-eye'],
      ['families.page', 'expectUrl', 'i-lucide-link'],
      ['families.field', 'expectValue', 'i-lucide-text-search'],
    ],
  ],
  ['keep', [['actions.screenshot', 'screenshot', 'i-lucide-camera']]],
]

/** Label, sentence and synonyms of an entry: `actions.x` reads `actionHelp.x`; a family has its own. */
const texts = (key: string) => {
  const [kind, id] = key.split('.') as [string, string]
  return kind === 'families'
    ? {
        label: t(`families.${id}.label`),
        description: t(`families.${id}.help`),
        keywords: t(`families.${id}.keywords`),
      }
    : {
        label: t(key),
        description: t(`actionHelp.${id}`),
        keywords: te(`actionKeywords.${id}`) ? t(`actionKeywords.${id}`) : '',
      }
}

const groups = computed(() =>
  GROUPS.map(([id, entries]) => ({
    id,
    label: t(`actionGroups.${id}`),
    items: entries.map(([key, action, icon]) => ({
      ...texts(key),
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
          resultLimit: 50, // every action of a group, not the first 12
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
