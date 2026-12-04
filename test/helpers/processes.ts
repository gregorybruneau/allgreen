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
            // a busy system may not give a command line: the program's name, then
            '$(if ($_.CreationDate) { $_.CreationDate.ToFileTimeUtc() } else { 0 }) ' +
            '$(if ($_.CommandLine) { $_.CommandLine } else { $_.Name })" }',
        ],
      ]
    : ['ps', ['-A', '-o', 'pid=,ppid=,args=']]
  // a process table that hangs (WMI on a busy Windows runner) fails here, with its name, not as a test timeout
  const { stdout } = await promisify(execFile)(file, args, {
    maxBuffer: 16 * 1024 * 1024,
    timeout: 30_000,
  })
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

type Proc = { pid: number; cmd: string }
const listed = (tree: Proc[]) => tree.map((p) => `  ${p.pid} ${p.cmd.slice(0, 120)}`).join('\n')

/**
 * Waits until a browser runs under `root`, and returns its process tree. Fails with what it saw, rather than as a
 * bare test timeout, if `ended()` says the run is over first or after `ms`.
 */
export async function untilBrowser(
  root: number,
  ended: () => boolean,
  ms = 60_000,
): Promise<Proc[]> {
  const deadline = Date.now() + ms
  for (;;) {
    const tree = await descendants(root)
    if (tree.some((p) => /chrom|headless_shell/i.test(p.cmd))) return tree
    if (ended())
      throw new Error(`The run ended before a browser was seen. Processes:\n${listed(tree)}`)
    if (Date.now() > deadline)
      throw new Error(`No browser after ${ms / 1000} s. Processes:\n${listed(tree)}`)
    await new Promise((r) => setTimeout(r, 100))
  }
}

/** `promise`, or a failure naming `what` and the processes of `tree` still alive, after `ms`. */
export async function within<T>(
  what: string,
  promise: Promise<T>,
  tree: Proc[],
  ms = 30_000,
): Promise<T> {
  let timer: NodeJS.Timeout | undefined
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () =>
        reject(
          new Error(
            `${what}: not done after ${ms / 1000} s. Still alive:\n${listed(tree.filter((p) => alive(p.pid)))}`,
          ),
        ),
      ms,
    )
  })
  try {
    return await Promise.race([promise, late])
  } finally {
    clearTimeout(timer)
  }
}
