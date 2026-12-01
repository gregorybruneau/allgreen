import { crc32 } from 'node:zlib'

/** A zip of `entries`, stored (not compressed): readable everywhere, small code; names in UTF-8. */
export function zip(entries: { name: string; data: Buffer }[]): Buffer {
  const locals: Buffer[] = []
  const centrals: Buffer[] = []
  let offset = 0
  for (const { name, data } of entries) {
    const file = Buffer.from(name, 'utf8')
    const crc = crc32(data)
    // version, flags (UTF-8 names), method (stored), time, date, crc, sizes, name length, extra length
    const common = (b: Buffer, at: number) => {
      b.writeUInt16LE(20, at)
      b.writeUInt16LE(0x0800, at + 2)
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
    central.writeUInt32LE(offset, 42) // where its local header starts
    locals.push(local, file, data)
    centrals.push(central, file)
    offset += local.length + file.length + data.length
  }
  const directory = Buffer.concat(centrals)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(entries.length, 8)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(directory.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...locals, directory, end])
}
