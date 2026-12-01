import { describe, expect, it } from 'vitest'
import { stepGate } from './step-gate.js'

const step = (index: number) => ({ plan: 'p', index, total: 3, phrase: `Step ${index}` })

describe('step by step', () => {
  it('holds each step until the user lets it go, and says which one waits', async () => {
    const gate = stepGate()
    const first = gate.next(step(0))
    expect(gate.waiting()).toEqual(step(0))
    gate.go()
    expect(await first).toEqual({ go: true })
    expect(gate.waiting()).toBeUndefined()
  })
  it('“play all” lets this step and every next one go', async () => {
    const gate = stepGate()
    const first = gate.next(step(0))
    gate.go({ all: true })
    expect(await first).toEqual({ go: true })
    expect(await gate.next(step(1))).toEqual({ go: true })
  })
  it('a long wait answers “ask again”, and the step still waits', async () => {
    const gate = stepGate()
    expect(await gate.next(step(0), 20)).toEqual({ wait: true })
    expect(gate.waiting()).toEqual(step(0))
  })
  it('opening the gate for good (a stop) lets every step go', async () => {
    const gate = stepGate()
    const first = gate.next(step(0))
    gate.open()
    expect(await first).toEqual({ go: true })
    expect(await gate.next(step(1))).toEqual({ go: true })
  })
})
