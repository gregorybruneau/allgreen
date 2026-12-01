import { expect, test } from 'vitest'
import { mcpbBundle } from './mcpb.js'
import { unzip } from '../../test/helpers/unzip.js'

test('a bundle holds only a manifest that launches the app relay as given', () => {
  const launch = {
    command: 'C:\\Program Files\\Allgreen\\node\\node.exe',
    args: [
      'C:\\Program Files\\Allgreen\\app\\cli\\main.js',
      'mcp',
      '--app',
      '--data-dir',
      'C:\\Data',
    ],
  }
  const files = unzip(mcpbBundle(launch, { version: '1.2.3', platform: 'win32' }))
  expect(Object.keys(files)).toEqual(['manifest.json'])
  expect(JSON.parse(files['manifest.json'] ?? '')).toEqual({
    manifest_version: '0.3',
    name: 'allgreen',
    display_name: 'Allgreen',
    version: '1.2.3',
    description: expect.any(String),
    author: { name: 'Allgreen' },
    server: { type: 'binary', entry_point: launch.command, mcp_config: launch },
    compatibility: { platforms: ['win32'] },
  })
})
