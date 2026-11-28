import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { verifySha256 } from './prepare-sidecar.mjs'

test('an archive whose SHA-256 differs from the pin is refused', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'sidecar-test-')), 'node.zip')
  writeFileSync(file, 'node')
  const good = '545ea538461003efdc8c81c244531b003f6f26cfccf6c0073b3239fdedf49446'
  verifySha256(file, good)
  writeFileSync(file, 'node, altered')
  assert.throws(() => verifySha256(file, good), /SHA-256 mismatch/)
})
