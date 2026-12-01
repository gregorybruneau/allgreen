import { onUnmounted, ref, type Ref } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'

/**
 * While `dirty`, leaving the page waits for an in-page answer (`asking` is set; call `answer`), and closing or
 * reloading the tab gets the browser's own prompt (the only way to stop that loss).
 */
export function useLeaveGuard(dirty: Ref<boolean>) {
  const pending = ref<(ok: boolean) => void>()
  const guard = () => !dirty.value || new Promise<boolean>((r) => (pending.value = r))
  onBeforeRouteLeave(guard)
  onBeforeRouteUpdate(guard)
  const unload = (e: BeforeUnloadEvent) => dirty.value && e.preventDefault()
  window.addEventListener('beforeunload', unload)
  onUnmounted(() => window.removeEventListener('beforeunload', unload))
  return {
    asking: () => !!pending.value,
    answer(ok: boolean) {
      pending.value?.(ok)
      pending.value = undefined
    },
  }
}
