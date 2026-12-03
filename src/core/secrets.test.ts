import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import type { Plan, Project, Step } from './schema.js'
import {
  missingSecrets,
  redactSecrets,
  redactStep,
  secretEnv,
  secretRefName,
  secretRefs,
} from './secrets.js'

const project: Project = {
  version: 1,
  name: 'P',
  baseUrl: 'https://e.com',
  browsers: ['chromium'],
  devices: ['Desktop'],
  basicAuth: { username: 'u', passwordSecret: 'BASIC' },
}
const box = { by: 'label', text: 'Box' } as const
const plan: Plan = {
  version: 1,
  name: 'p',
  steps: [
    { action: 'fill', target: box, value: '{{TOKEN}}' },
    { action: 'select', target: box, option: '{{TOKEN}}' },
    { action: 'expectValue', target: box, value: '{{ABC}}' },
    { action: 'fill', target: box, value: 'a {{LITERAL}} b' },
    { action: 'fill', target: box, value: '{{lower}}' },
  ],
}

describe('secrets', () => {
  it('secretRefName only matches a value that is exactly {{NAME}}', () => {
    expect(secretRefName('{{PASSWORD}}')).toBe('PASSWORD')
    expect(secretRefName('x {{PASSWORD}}')).toBeUndefined()
    expect(secretRefName('{{lower}}')).toBeUndefined()
    expect(secretRefName('plain')).toBeUndefined()
  })
  it('secretRefs returns sorted unique names including basic auth', () => {
    expect(secretRefs(project, [plan])).toEqual(['ABC', 'BASIC', 'TOKEN'])
  })
  it('missing secrets are listed before any run', () => {
    expect(missingSecrets(['PASSWORD', 'TOKEN'], { PASSWORD: 'x' })).toEqual(['TOKEN'])
  })
  it('secretEnv prefixes keys with ALLGREEN_', () => {
    expect(secretEnv({ A: '1' })).toEqual({ ALLGREEN_A: '1' })
  })
})

describe('redactSecrets', () => {
  it('masks raw and JSON-escaped values, ignores empty ones', () => {
    expect(redactSecrets('fill("p\\"w") then p"w', { A: 'p"w', B: '' })).toBe(
      'fill("••••") then ••••',
    )
  })

  it('masks URL-encoded values', () => {
    expect(redactSecrets('GET /login?pw=a%20b%26c', { A: 'a b&c' })).toBe('GET /login?pw=••••')
  })

  it("masks the escaped form Node prints when it refuses a value (spawn's env check)", () => {
    const value = "it's\u0000hunter2"
    let message = ''
    try {
      spawnSync(process.execPath, ['-e', ''], { env: { A: value } })
    } catch (e) {
      message = (e as Error).message
    }
    expect(message).toContain('hunter2') // Node's own echo of the value
    expect(redactSecrets(message, { A: value })).not.toContain('hunter2')
  })

  it('masks a value containing another value whole', () => {
    expect(redactSecrets('xabcx and abc', { A: 'abc', B: 'xabcx' })).toBe('•••• and ••••')
  })
})

describe('redactStep', () => {
  const fill = (value: string): Step => ({
    action: 'fill',
    target: { by: 'label', text: 'Password' },
    value,
  })

  it('hides a secret typed in clear', () => {
    expect(JSON.stringify(redactStep(fill('hunter2'), { PASS: 'hunter2' }))).not.toContain(
      'hunter2',
    )
  })

  it('hides a value next to a reference', () => {
    const out = JSON.stringify(redactStep(fill('x hunter2 {{PASS}}'), { PASS: 'hunter2' }))
    expect(out).not.toContain('hunter2')
    expect(out).toContain('{{PASS}}')
  })

  it('never masks a fixed word of the step, only its texts', () => {
    const step: Step = {
      action: 'click',
      target: { by: 'role', role: 'link', name: 'Back ck' },
    }
    expect(redactStep(step, { S: 'ck' })).toEqual({
      action: 'click',
      target: { by: 'role', role: 'link', name: 'Ba•••• ••••' },
    })
  })

  it('masks a secret in a nested target text', () => {
    const step: Step = {
      action: 'click',
      target: { by: 'text', text: 'Go', within: { by: 'text', text: 'Row hunter2' } },
    }
    expect(JSON.stringify(redactStep(step, { PASS: 'hunter2' }))).not.toContain('hunter2')
  })

  it('leaves a step without secrets unchanged', () => {
    const step = fill('hello')
    expect(redactStep(step, { PASS: 'hunter2' })).toEqual(step)
  })
})
