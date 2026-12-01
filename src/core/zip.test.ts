import { expect, test } from 'vitest'
import { unzip } from '../../test/helpers/unzip.js'
import { zip } from './zip.js'

test('a zip of several files, names in any language, each read back whole', () => {
  const files = unzip(
    zip([
      { name: 'demo/playwright.config.ts', data: Buffer.from('export default {}') },
      { name: 'demo/tests/accueil-présente.spec.ts', data: Buffer.from('test("é")') },
      { name: 'demo/empty.txt', data: Buffer.alloc(0) },
    ]),
  )
  expect(files).toEqual({
    'demo/playwright.config.ts': 'export default {}',
    'demo/tests/accueil-présente.spec.ts': 'test("é")',
    'demo/empty.txt': '',
  })
})
