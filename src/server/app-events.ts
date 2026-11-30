/** What the desktop app's window is told: show a page, the project list changed, a project's plans or runs changed. */
export type AppEvent =
  | { type: 'show'; id: number; dir: string; path: string }
  | { type: 'projects' }
  | { type: 'changed'; dir: string }

const KEPT = 100
const WAIT_MS = 25_000
/** How long an assistant waits for the window to say whether it showed a page. */
const SHOW_WAIT_MS = 10_000

/** What became of a page the assistant asked to show. */
export type Shown = 'shown' | 'declined' | 'noWindow'

/** The app's events, numbered from 1; a window asks for those after the last number it saw (long polling). */
export function appEvents() {
  let seq = 0
  const kept: AppEvent[] = []
  const waiting = new Set<() => void>()
  const asked = new Map<number, (shown: boolean) => void>()
  const since = (n: number) => kept.slice(Math.max(0, kept.length - (seq - n)))
  const emit = (e: AppEvent): void => {
    seq++
    kept.push(e)
    if (kept.length > KEPT) kept.shift()
    for (const wake of waiting) wake()
  }
  return {
    seq: () => seq,
    emit,
    /** Asks the window to show `path` of `dir`'s project; resolves once it says whether it did, or after `waitMs`. */
    show(dir: string, path: string, waitMs = SHOW_WAIT_MS): Promise<Shown> {
      const id = seq + 1
      const answer = new Promise<Shown>((resolve) => {
        const timer = setTimeout(() => done(undefined), waitMs)
        const done = (shown: boolean | undefined) => {
          clearTimeout(timer)
          asked.delete(id)
          resolve(shown === undefined ? 'noWindow' : shown ? 'shown' : 'declined')
        }
        asked.set(id, done)
      })
      emit({ type: 'show', id, dir, path })
      return answer
    },
    /** The window's answer to show `id` (an unknown or late one is ignored). */
    answer(id: number, shown: boolean): void {
      asked.get(id)?.(shown)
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
