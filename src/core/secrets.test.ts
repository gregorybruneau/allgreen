import { spawnSync } from 'node:child_process'
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Plan, Project } from './schema.js'
import {
  loadSecrets,
  missingSecrets,
  redactSecrets,
  SecretsFileError,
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

const tmp = async (secrets?: string) => {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-'))
  if (secrets !== undefined) {
    await mkdir(join(dir, 'allgreen'))
    await writeFile(join(dir, 'allgreen/secrets.local.json'), secrets)
  }
  return dir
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
  it('loadSecrets returns {} when the file is missing', async () => {
    expect(await loadSecrets(await tmp())).toEqual({})
  })
  it('loadSecrets reads string values', async () => {
    expect(await loadSecrets(await tmp('{"A":"1"}'))).toEqual({ A: '1' })
  })
  it('loadSecrets rejects invalid JSON and non-string values, naming the file', async () => {
    await expect(loadSecrets(await tmp('{nope'))).rejects.toThrow(/secrets\.local\.json/)
    await expect(loadSecrets(await tmp('{"A":1}'))).rejects.toThrow(/secrets\.local\.json/)
    await expect(loadSecrets(await tmp('[]'))).rejects.toThrow(/secrets\.local\.json/)
  })
  it('loadSecrets rejects a hand-written value with a control character, as a typed error', async () => {
    for (const value of ['hun\u0000ter2', 'two\nlines', 'a\tb']) {
      const e = await loadSecrets(await tmp(JSON.stringify({ A: value }))).catch((x: unknown) => x)
      expect(e).toBeInstanceOf(SecretsFileError)
      expect(String((e as Error).message)).not.toContain(value.slice(0, 3))
    }
    await expect(loadSecrets(await tmp('{nope'))).rejects.toBeInstanceOf(SecretsFileError)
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
