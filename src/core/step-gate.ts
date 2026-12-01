/** A step waiting for the user to let it go: which plan, which step of how many, read as a phrase. */
export type WaitingStep = { plan: string; index: number; total: number; phrase: string }

const ASK_AGAIN_MS = 25_000

/**
 * A step-by-step run's gate: each step asks `next` and waits until `go`, or answers "ask again" after `waitMs` (so
 * no request is held longer than an HTTP client waits). `go` names the step it lets go, so a late or double click
 * never lets the next one through; `go({ all })` and `open()` (a stop) let every next step go.
 */
export function stepGate() {
  let all = false
  let waiting: WaitingStep | undefined
  /** A step let go while it was between two asks: its next ask goes at once. */
  let passed: { plan: string; index: number } | undefined
  const held = new Set<() => void>()
  const same = (
    a: { plan: string; index: number } | undefined,
    b: { plan: string; index: number },
  ) => !!a && a.plan === b.plan && a.index === b.index
  const letGo = () => {
    waiting = undefined
    for (const release of held) release()
  }
  return {
    waiting: () => waiting,
    async next(step: WaitingStep, waitMs = ASK_AGAIN_MS): Promise<{ go: true } | { wait: true }> {
      if (all) return { go: true }
      if (same(passed, step)) {
        passed = undefined
        waiting = undefined
        return { go: true }
      }
      waiting = step
      const released = await new Promise<boolean>((resolve) => {
        const timer = setTimeout(() => done(false), waitMs)
        const done = (go: boolean) => {
          clearTimeout(timer)
          held.delete(release)
          resolve(go)
        }
        const release = () => done(true)
        held.add(release)
      })
      return released ? { go: true } : { wait: true }
    },
    /** Lets `step` go if it is the one waiting (`all`: every next one too, whichever waits). */
    go(opts: { all?: boolean; step?: { plan: string; index: number } } = {}): void {
      if (opts.all) {
        all = true
        return letGo()
      }
      if (!opts.step || !same(waiting, opts.step)) return
      if (held.size) letGo()
      else {
        passed = opts.step
        waiting = undefined
      }
    },
    open(): void {
      all = true
      letGo()
    },
  }
}
