import { mkdtemp, readFile, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { fileKeyring } from './file-keyring.js'

it('keeps accounts in a private file and loses no concurrent write', async () => {
  const dataDir = join(await mkdtemp(join(tmpdir(), 'allgreen-')), 'data')
  const keyring = fileKeyring(dataDir)
  expect(await keyring.get('a')).toBeUndefined()
  await Promise.all(['a', 'b', 'c'].map((k) => keyring.set(k, `v-${k}`)))
  await keyring.delete('b')
  const file = join(dataDir, 'dev-keyring.json')
  expect(JSON.parse(await readFile(file, 'utf8'))).toEqual({ a: 'v-a', c: 'v-c' })
  expect(await fileKeyring(dataDir).get('c')).toBe('v-c')
  expect(await keyring.get('__proto__')).toBeUndefined()
  if (process.platform !== 'win32') expect((await stat(file)).mode & 0o777).toBe(0o600)
})
