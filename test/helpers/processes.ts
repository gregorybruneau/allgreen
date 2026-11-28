import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

/** The descendants (pid and command line) of process `root` (default: this one), from the system's process table. */
export async function descendants(root = process.pid): Promise<{ pid: number; cmd: string }[]> {
  const [file, args] =
    process.platform === 'win32'
      ? [
          'powershell',
          [
            '-NoProfile',
            '-Command',
            'Get-CimInstance Win32_Process | ForEach-Object { "$($_.ProcessId) $($_.ParentProcessId) $($_.CommandLine)" }',
          ],
        ]
      : ['ps', ['-A', '-o', 'pid=,ppid=,args=']]
  const { stdout } = await promisify(execFile)(file, args, { maxBuffer: 16 * 1024 * 1024 })
  const all = stdout.split(/\r?\n/).flatMap((line) => {
    const m = /^\s*(\d+)\s+(\d+)\s?(.*)$/.exec(line)
    return m ? [{ pid: Number(m[1]), ppid: Number(m[2]), cmd: m[3] ?? '' }] : []
  })
  const found: { pid: number; cmd: string }[] = []
  for (let parents = [root]; parents.length;) {
    const children = all.filter((p) => parents.includes(p.ppid) && p.pid !== root)
    found.push(...children)
    parents = children.map((c) => c.pid)
  }
  return found
}

/** Whether process `pid` still exists. */
export const alive = (pid: number) => {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}
