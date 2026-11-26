import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ApiError, fieldErrors } from './api.js'

/**
 * Errors of a form saved through the API: an `invalid` answer puts a translated message (`project.invalid.<last
 * part of the field>`) on each named field; anything else is listed in `other`.
 */
export function useFormErrors(fields: string[]) {
  const { t } = useI18n()
  const errors = ref<Record<string, string>>({})
  const other = ref<string[]>([])
  return {
    errors,
    other,
    clear() {
      errors.value = {}
      other.value = []
    },
    show(e: unknown) {
      if (!(e instanceof ApiError) || e.code !== 'invalid') {
        errors.value = {}
        other.value = [t('common.failed', { message: e instanceof Error ? e.message : String(e) })]
        return
      }
      const r = fieldErrors(e, fields)
      errors.value = Object.fromEntries(
        Object.keys(r.fields).map((f) => [f, t(`project.invalid.${f.split('.').pop()}`)]),
      )
      other.value = r.other
    },
  }
}
