import { crc32 } from 'node:zlib'

/**
 * A Claude Desktop extension (`.mcpb`, a zip holding `manifest.json`) that starts `launch`: this machine's own
 * Allgreen relay (`allgreen mcp --app`), so it only works where it was made.
 */
export function mcpbBundle(
  launch: { command: string; args: string[] },
  opts: { version: string; platform: NodeJS.Platform },
): Buffer {
  const manifest = {
    manifest_version: '0.3',
    name: 'allgreen',
    display_name: 'Allgreen',
    version: opts.version,
    description:
      'Lets Claude use the Allgreen app open on this computer: projects, plans, runs and their reports.',
    author: { name: 'Allgreen' },
    // the app's own Node and script, outside the bundle: they follow the app's updates
    server: { type: 'binary', entry_point: launch.command, mcp_config: launch },
    compatibility: { platforms: [opts.platform] },
  }
  return zipOne('manifest.json', Buffer.from(JSON.stringify(manifest, null, 2)))
}

/** A zip of one stored (uncompressed) file. */
function zipOne(name: string, data: Buffer): Buffer {
  const file = Buffer.from(name)
  const crc = crc32(data)
  // version, flags, method (stored), time, date, crc, sizes, name length, extra length
  const common = (b: Buffer, at: number) => {
    b.writeUInt16LE(20, at)
    b.writeUInt16LE(0, at + 2)
    b.writeUInt16LE(0, at + 4)
    b.writeUInt16LE(0, at + 6)
    b.writeUInt16LE(0x21, at + 8) // 1980-01-01
    b.writeUInt32LE(crc, at + 10)
    b.writeUInt32LE(data.length, at + 14)
    b.writeUInt32LE(data.length, at + 18)
    b.writeUInt16LE(file.length, at + 22)
    b.writeUInt16LE(0, at + 24)
  }
  const local = Buffer.alloc(30)
  local.writeUInt32LE(0x04034b50, 0)
  common(local, 4)
  const central = Buffer.alloc(46)
  central.writeUInt32LE(0x02014b50, 0)
  central.writeUInt16LE(20, 4) // made by
  common(central, 6)
  // comment length, disk, internal and external attributes, local header offset: all 0
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(1, 8)
  end.writeUInt16LE(1, 10)
  end.writeUInt32LE(central.length + file.length, 12)
  end.writeUInt32LE(local.length + file.length + data.length, 16)
  return Buffer.concat([local, file, data, central, file, end])
}
