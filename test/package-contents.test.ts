import { execSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, expect, test } from 'vitest'

let dir: string
afterAll(() => rm(dir, { recursive: true, force: true }))

test('the package never ships run results or local secrets, even when they exist', async () => {
  dir = await mkdtemp(join(tmpdir(), 'allgreen-pack-'))
  await cp('package.json', join(dir, 'package.json'))
  await cp('demo', join(dir, 'demo'), {
    recursive: true,
    filter: (src) => !/(\.allgreen|secrets\.local\.json)$/.test(src),
  })
  // what a demo run leaves behind locally
  await mkdir(join(dir, 'demo/.allgreen/runs/r/auth'), { recursive: true })
  await writeFile(join(dir, 'demo/.allgreen/runs/r/auth/chromium__desktop.json'), '{}')
  await writeFile(join(dir, 'demo/allgreen/secrets.local.json'), '{"PASSWORD":"x"}')
  const out = execSync('corepack pnpm pack --dry-run --json --ignore-scripts', {
    cwd: dir,
    encoding: 'utf8',
  }) // no prepack (no sources here); a shell: corepack is a .cmd on Windows
  const paths = (JSON.parse(out) as { files: { path: string }[] }).files.map((f) => f.path)
  expect(paths.filter((p) => /\.allgreen[\\/]|secrets\.local\.json/.test(p))).toEqual([])
  expect(paths).toEqual(
    expect.arrayContaining([
      'demo/site/index.html',
      'demo/allgreen/project.json',
      'demo/allgreen/plans/login.json',
      'demo/allgreen/secrets.example.json',
    ]),
  )
}, 60_000)
