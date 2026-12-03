import type { Grid } from './grid.js'

/** One screenshot step of a plan, with the image each grid column took. */
export type Shot = {
  stepIndex: number
  name: string
  images: { column: Grid['columns'][number]; path: string }[]
  /** A file a click downloaded, not a screenshot. */
  file?: true
  /** Taken after the step by a run that asked for one per step: it has no name of its own. */
  kind?: 'step'
}

/**
 * A run's captures for the report, from its grid (so they follow it): plans in row order, then by step, images in
 * column order.
 * A column without the image (N/A, not run, failed before it) is left out; a plan without captures too.
 */
export function groupCaptures(grid: Grid): { slug: string; plan: string; shots: Shot[] }[] {
  return grid.rows.flatMap(({ slug, name, cells }) => {
    // by step, never by name: two captures may share one
    const shots = new Map<number, Shot>()
    cells.forEach((cell, i) => {
      const column = grid.columns[i]
      for (const { stepIndex, name, path, file, kind } of cell?.captures ?? []) {
        if (!column) continue
        const shot = shots.get(stepIndex) ?? {
          stepIndex,
          name,
          images: [],
          ...(file && { file }),
          ...(kind && { kind }),
        }
        shots.set(stepIndex, shot)
        shot.images.push({ column, path })
      }
    })
    const sorted = [...shots.values()].sort((a, b) => a.stepIndex - b.stepIndex)
    return sorted.length ? [{ slug, plan: name, shots: sorted }] : []
  })
}
