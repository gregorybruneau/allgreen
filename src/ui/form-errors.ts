import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ApiError, fieldErrors } from './api.js'
import { errorText, focusFailure, issueText } from './errors.js'

/**
 * Errors of a form saved through the API: an `invalid` answer puts a translated message (`project.invalid.<last
 * part of the field>`) on each named field; anything else is listed, translated, in `other`. Each failure then moves
 * the keyboard to the first wrong field or to the alert.
 */
export function useFormErrors(fields: string[]) {
  const i18n = useI18n()
  const errors = ref<Record<string, string>>({})
  const other = ref<string[]>([])
  return {
    errors,
    other,
    clear() {
      errors.value = {}
      other.value = []
    },
    /** Shows `e`'s errors, then moves the keyboard to them unless `focus` is false (a page just opened). */
    show(e: unknown, focus = true) {
      if (e instanceof ApiError && e.code === 'invalid') {
        const r = fieldErrors(e, fields)
        errors.value = Object.fromEntries(
          Object.keys(r.fields).map((f) => [f, i18n.t(`project.invalid.${f.split('.').pop()}`)]),
        )
        other.value = r.other.map((i) => issueText(i, i18n))
      } else {
        errors.value = {}
        other.value = [errorText(e, i18n)]
      }
      return focus ? focusFailure() : Promise.resolve()
    },
  }
}
