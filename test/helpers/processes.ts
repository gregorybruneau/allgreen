import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

/** The descendants (pid and command line) of process `root` (default: this one), from the system's process table. */
export async function descendants(root = process.pid): Promise<{ pid: number; cmd: string }[]> {
  const win = process.platform === 'win32'
  const [file, args] = win
    ? [
        'powershell',
        [
          '-NoProfile',
          '-Command',
          'Get-CimInstance Win32_Process | ForEach-Object { "$($_.ProcessId) $($_.ParentProcessId) ' +
            '$(if ($_.CreationDate) { $_.CreationDate.ToFileTimeUtc() } else { 0 }) $($_.CommandLine)" }',
        ],
      ]
    : ['ps', ['-A', '-o', 'pid=,ppid=,args=']]
  const { stdout } = await promisify(execFile)(file, args, { maxBuffer: 16 * 1024 * 1024 })
  const all = stdout.split(/\r?\n/).flatMap((line) => {
    const m = (win ? /^\s*(\d+)\s+(\d+)\s+(\d+)\s?(.*)$/ : /^\s*(\d+)\s+(\d+)()\s?(.*)$/).exec(line)
    return m
      ? [{ pid: Number(m[1]), ppid: Number(m[2]), created: Number(m[3]), cmd: m[4] ?? '' }]
      : []
  })
  // Windows keeps a dead parent's pid as ParentProcessId and reuses it: a child must not predate its parent.
  // POSIX reparents orphans, so `created` is 0 there.
  const found: typeof all = []
  for (let parents = all.filter((p) => p.pid === root); parents.length;) {
    const children = all.filter(
      (c) => c.pid !== root && parents.some((p) => p.pid === c.ppid && c.created >= p.created),
    )
    found.push(...children)
    parents = children
  }
  return found.map(({ pid, cmd }) => ({ pid, cmd }))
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
