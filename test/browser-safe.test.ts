import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const core = resolve(import.meta.dirname, '../src/core')
const SAFE = ['schema', 'phrases', 'refs', 'failures']

/** Runtime imports of a source file (`import type` and `export type` are erased, so skipped). */
function runtimeImports(file: string): string[] {
  const src = readFileSync(file, 'utf8')
  return [...src.matchAll(/^(?:import|export)\s+(?!type\b)[^;]*?from\s+'([^']+)'/gm)].map(
    (m) => m[1]!,
  )
}

/** Every runtime specifier reachable from `file` through relative imports. */
function reachable(file: string, seen = new Set<string>()): string[] {
  if (seen.has(file)) return []
  seen.add(file)
  return runtimeImports(file).flatMap((spec) =>
    spec.startsWith('.')
      ? reachable(resolve(dirname(file), spec.replace(/\.js$/, '.ts')), seen)
      : [`${file}: ${spec}`],
  )
}

describe('browser-safe core modules', () => {
  it.each(SAFE)('%s only reaches zod at runtime', (name) => {
    const bad = reachable(resolve(core, `${name}.ts`)).filter((r) => !r.endsWith(': zod'))
    expect(bad).toEqual([])
  })
})
