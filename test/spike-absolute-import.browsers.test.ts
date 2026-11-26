import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { expect, test } from 'vitest'

// Architecture proof: a generated ESM folder outside the repo (no node_modules) imports
// @playwright/test by absolute file:// URL and runs with Allgreen's own Playwright CLI.
test('generated folder outside the repo can import @playwright/test by file URL', () => {
  const entry = fileURLToPath(import.meta.resolve('@playwright/test'))
  const url = pathToFileURL(entry).href
  const cli = join(dirname(entry), 'cli.js')
  const dir = mkdtempSync(join(tmpdir(), 'allgreen-spike-'))
  try {
    mkdirSync(join(dir, 'tests'))
    writeFileSync(join(dir, 'package.json'), '{"type":"module"}')
    writeFileSync(
      join(dir, 'playwright.config.ts'),
      `import { defineConfig } from ${JSON.stringify(url)}\nexport default defineConfig({ testDir: './tests' })\n`,
    )
    writeFileSync(
      join(dir, 'tests', 'a.spec.ts'),
      `import { test, expect } from ${JSON.stringify(url)}\ntest('spike', () => { expect(1).toBe(1) })\n`,
    )
    const r = spawnSync(
      process.execPath,
      [cli, 'test', '-c', join(dir, 'playwright.config.ts'), '--reporter=json'],
      { encoding: 'utf8', cwd: dir },
    )
    expect(r.status, r.stdout + r.stderr).toBe(0)
    expect(JSON.parse(r.stdout).stats.expected).toBe(1)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
