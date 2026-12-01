import { closeSync, openSync, readSync } from 'node:fs'

/** A PNG's width and height, read from its header; undefined when the file is missing or not a PNG. */
export function pngSize(path: string): { width: number; height: number } | undefined {
  let fd: number | undefined
  try {
    fd = openSync(path, 'r')
    const head = Buffer.alloc(24)
    if (readSync(fd, head, 0, 24, 0) < 24 || head.readUInt32BE(0) !== 0x89504e47) return undefined
    return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) }
  } catch {
    return undefined
  } finally {
    if (fd !== undefined) closeSync(fd)
  }
}
