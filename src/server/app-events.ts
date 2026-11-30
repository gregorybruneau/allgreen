/** What the desktop app's window is told: show a page, the project list changed, a project's plans or runs changed. */
export type AppEvent =
  | { type: 'show'; dir: string; path: string }
  | { type: 'projects' }
  | { type: 'changed'; dir: string }

const KEPT = 100
const WAIT_MS = 25_000

/** The app's events, numbered from 1; a window asks for those after the last number it saw (long polling). */
export function appEvents() {
  let seq = 0
  const kept: AppEvent[] = []
  const waiting = new Set<() => void>()
  const since = (n: number) => kept.slice(Math.max(0, kept.length - (seq - n)))
  return {
    seq: () => seq,
    emit(e: AppEvent): void {
      seq++
      kept.push(e)
      if (kept.length > KEPT) kept.shift()
      for (const wake of waiting) wake()
    },
    /** The events after `n`, waiting up to `waitMs` for one when there is none yet (empty once it is aborted). */
    async after(
      n: number,
      signal: AbortSignal,
      waitMs = WAIT_MS,
    ): Promise<{ seq: number; events: AppEvent[] }> {
      if (seq <= n && !signal.aborted)
        await new Promise<void>((resolve) => {
          const done = () => {
            clearTimeout(timer)
            waiting.delete(done)
            signal.removeEventListener('abort', done)
            resolve()
          }
          const timer = setTimeout(done, waitMs)
          waiting.add(done)
          signal.addEventListener('abort', done)
        })
      return { seq, events: signal.aborted ? [] : since(n) }
    },
  }
}
