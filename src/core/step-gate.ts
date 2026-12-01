/** A step waiting for the user to let it go: which plan, which step of how many, read as a phrase. */
export type WaitingStep = { plan: string; index: number; total: number; phrase: string }

const ASK_AGAIN_MS = 25_000

/**
 * A step-by-step run's gate: each step asks `next` and waits until `go`, or answers "ask again" after `waitMs` (so
 * no request is held longer than an HTTP client waits). `go({ all })` and `open()` (a stop) let every next step go.
 */
export function stepGate() {
  let all = false
  let waiting: WaitingStep | undefined
  const held = new Set<() => void>()
  const letGo = () => {
    waiting = undefined
    for (const release of held) release()
  }
  return {
    waiting: () => waiting,
    async next(step: WaitingStep, waitMs = ASK_AGAIN_MS): Promise<{ go: true } | { wait: true }> {
      if (all) return { go: true }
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
    go(opts: { all?: boolean } = {}): void {
      if (opts.all) all = true
      letGo()
    },
    open(): void {
      all = true
      letGo()
    },
  }
}
