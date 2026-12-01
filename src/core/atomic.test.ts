import { mkdtemp, readdir, readFile, rename } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { writeFileAtomic } from './atomic.js'

const eperm = () => Object.assign(new Error('EPERM'), { code: 'EPERM' })

describe('writeFileAtomic', () => {
  it('retries a rename that fails twice with EPERM', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'atomic-'))
    const target = join(dir, 'a.json')
    let calls = 0
    const flaky: typeof rename = async (from, to) => {
      if (++calls <= 2) throw eperm()
      return rename(from, to)
    }
    await writeFileAtomic(target, 'ok', undefined, flaky)
    expect(calls).toBe(3)
    expect(await readFile(target, 'utf8')).toBe('ok')
    expect(await readdir(dir)).toEqual(['a.json'])
  })

  it('rethrows the last error and removes the temp file when every rename fails', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'atomic-'))
    let calls = 0
    const failing: typeof rename = async () => {
      calls++
      throw eperm()
    }
    await expect(writeFileAtomic(join(dir, 'a.json'), 'x', undefined, failing)).rejects.toThrow(
      'EPERM',
    )
    expect(calls).toBe(10)
    expect(await readdir(dir)).toEqual([])
  })
})
