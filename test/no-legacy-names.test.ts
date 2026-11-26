import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

// Pattern is built from split strings so this file does not match itself.
const legacy = new RegExp(['mira' + 'dor', 'lumi' + 'view'].join('|'), 'i')

test('no tracked file mentions legacy project names', () => {
  const files = execSync('git ls-files', { encoding: 'utf8' }).split('\n').filter(Boolean)
  const hits = files.filter((f) => legacy.test(f + readFileSync(f, 'utf8')))
  expect(hits).toEqual([])
})
