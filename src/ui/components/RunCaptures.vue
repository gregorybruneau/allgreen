<script setup lang="ts">
// The run's screenshot steps: per plan and step, one image per browser x device (a grid), each opening whole.
import { useToast } from '@nuxt/ui/composables'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { api, fileUrl } from '../api.js'
import { appState } from '../app-mode.js'
import { errorText } from '../errors.js'
import type { groupCaptures } from '../lib/captures.js'
import { columnLabel } from '../lib/grid.js'
import ImageViewer from './ImageViewer.vue'

const props = defineProps<{
  runId: string
  groups: ReturnType<typeof groupCaptures>
  /** The words of a plan's step, as it ran. */
  phrase: (slug: string, stepIndex: number) => string | undefined
}>()
const i18n = useI18n()
const { t } = i18n
const toast = useToast()
const files = computed(() => props.groups.some((g) => g.shots.some((s) => s.file)))
// a downloaded file is never opened here: it comes from the site tested
async function reveal(file: string) {
  try {
    await api('POST', `/api/runs/${encodeURIComponent(props.runId)}/reveal`, { file })
  } catch (e) {
    toast.add({
      title: t('viewer.revealFailed'),
      description: errorText(e, i18n),
      color: 'error',
      icon: 'i-lucide-circle-alert',
    })
  }
}
/** A shot's title: its own name, or for one taken after a step, that step. */
const title = (slug: string, shot: { name: string; stepIndex: number; kind?: 'step' }) =>
  shot.kind
    ? t('report.afterStep', {
        n: shot.stepIndex + 1,
        phrase: props.phrase(slug, shot.stepIndex) ?? '',
      })
    : shot.name
const label = (name: string, column: Parameters<typeof columnLabel>[0]) =>
  `${name} (${columnLabel(column, t('devices.desktop'))})`
/** The screenshot shown whole, if any. */
const viewing = ref<{ file: string; title: string }>()
</script>

<template>
  <section aria-labelledby="run-captures" class="grid gap-6">
    <h2 id="run-captures" class="text-xl font-semibold tracking-tight">
      {{ t(files ? 'report.capturesAndFiles' : 'report.captures') }}
    </h2>
    <div v-for="group in groups" :key="group.slug" class="grid gap-4">
      <h3 class="text-lg font-medium text-highlighted">{{ group.plan }}</h3>
      <div v-for="shot in group.shots" :key="shot.stepIndex" class="grid gap-2">
        <h4 class="font-medium">{{ title(group.slug, shot) }}</h4>
        <ul v-if="shot.file" class="grid gap-2">
          <li
            v-for="image in shot.images"
            :key="image.path"
            class="flex flex-wrap items-center gap-3"
          >
            <UIcon name="i-lucide-file-down" class="size-5 text-muted" aria-hidden="true" />
            <span>{{
              t('report.downloaded', { where: columnLabel(image.column, t('devices.desktop')) })
            }}</span>
            <UButton
              v-if="appState"
              color="neutral"
              variant="outline"
              size="sm"
              icon="i-lucide-folder-open"
              :aria-label="`${t('viewer.reveal')}: ${label(title(group.slug, shot), image.column)}`"
              @click="reveal(image.path)"
              >{{ t('viewer.reveal') }}</UButton
            >
          </li>
        </ul>
        <ul v-else class="grid grid-cols-[repeat(auto-fill,minmax(min(20rem,100%),1fr))] gap-4">
          <li v-for="image in shot.images" :key="image.path">
            <figure class="grid w-full gap-1">
              <button
                type="button"
                class="block cursor-zoom-in rounded-md focus-visible:outline-2 focus-visible:outline-primary"
                :aria-label="
                  t('viewer.view', { name: label(title(group.slug, shot), image.column) })
                "
                @click="
                  viewing = {
                    file: image.path,
                    title: label(title(group.slug, shot), image.column),
                  }
                "
              >
                <img
                  :src="fileUrl(runId, image.path)"
                  :alt="label(title(group.slug, shot), image.column)"
                  class="aspect-4/3 w-full rounded-md border border-default object-cover object-left-top"
                />
              </button>
              <figcaption class="text-sm text-muted">
                {{ columnLabel(image.column, t('devices.desktop')) }}
              </figcaption>
            </figure>
          </li>
        </ul>
      </div>
    </div>
    <ImageViewer
      v-if="viewing"
      :open="!!viewing"
      :run-id="runId"
      :file="viewing.file"
      :title="viewing.title"
      @update:open="(o: boolean) => !o && (viewing = undefined)"
    />
  </section>
</template>
