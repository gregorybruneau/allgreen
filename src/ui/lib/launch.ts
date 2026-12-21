import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { api, ApiError } from '../api.js'
import { appState } from '../app-mode.js'
import { errorText, focusFailure } from '../errors.js'

/** Why a run did not start, with a link to where it can be fixed (secrets) or seen (the run in progress). */
export type LaunchFailure = { text: string; link?: { to: string; label: string } }

/** How a run goes when it is not a plain one: repeated, watched (on one browser and device, maybe step by step), or with a screenshot at each step. */
export type RunHow = {
  repeat?: number
  watch?: { browser: string; device: string; stepByStep?: true }
  /** A screenshot after each step, for a report to send. */
  everyStep?: true
  /** Each plan filmed, played like a person, the pointer drawn or not. */
  film?: { pointer: boolean }
  /** Each plan's network recorded to a `.har` file; works with any of the above. */
  har?: true
}

/** Starts a run (all plans, or the given ones) in the interface language and opens its report. */
export function useLaunch() {
  const i18n = useI18n()
  const router = useRouter()
  const launching = ref(false)
  const failure = ref<LaunchFailure>()
  async function launch(plans?: string[], how: RunHow = {}): Promise<void> {
    failure.value = undefined
    launching.value = true
    try {
      const { id } = await api<{ id: string }>('POST', '/api/runs', {
        plans,
        locale: i18n.locale.value,
        ...how,
      })
      await router.push(`/runs/${id}`)
    } catch (e) {
      const code = e instanceof ApiError ? e.code : ''
      const link =
        code === 'missingSecrets'
          ? { to: '/secrets', label: i18n.t('errors.secretsLink') }
          : code === 'browsersMissing' && appState.value
            ? { to: '/browsers', label: i18n.t('nav.browsers') }
            : code === 'runInProgress' && e instanceof ApiError
              ? { to: `/runs/${String(e.details.runId)}`, label: i18n.t('errors.runLink') }
              : undefined
      failure.value = { text: errorText(e, i18n), link }
      await focusFailure()
    } finally {
      launching.value = false
    }
  }
  return { launching, failure, launch }
}
