import { crc32 } from 'node:zlib'
import { expect, test } from 'vitest'
import { mcpbBundle } from './mcpb.js'

/** The files of a zip whose entries are stored (not compressed), read from its central directory. */
function unzip(zip: Buffer): Record<string, string> {
  const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))
  const count = zip.readUInt16LE(end + 10)
  let at = zip.readUInt32LE(end + 16)
  const files: Record<string, string> = {}
  for (let i = 0; i < count; i++) {
    expect(zip.readUInt32LE(at)).toBe(0x02014b50)
    const method = zip.readUInt16LE(at + 10)
    const crc = zip.readUInt32LE(at + 16)
    const size = zip.readUInt32LE(at + 24)
    const nameLength = zip.readUInt16LE(at + 28)
    const extra = zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32)
    const name = zip.subarray(at + 46, at + 46 + nameLength).toString()
    const local = zip.readUInt32LE(at + 42)
    expect(zip.readUInt32LE(local)).toBe(0x04034b50)
    const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28)
    const data = zip.subarray(start, start + size)
    expect(method).toBe(0)
    expect(crc32(data)).toBe(crc)
    files[name] = data.toString('utf8')
    at += 46 + nameLength + extra
  }
  return files
}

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
