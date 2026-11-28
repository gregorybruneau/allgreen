import { readFile } from 'node:fs/promises'
import { join, resolve, sep } from 'node:path'
import { z } from 'zod'
import { RUN_ID } from '../../core/run.js'
import { readRun, runFiles } from '../../core/runs-history.js'
import type { Tool } from '../protocol.js'
import { notFound, runIdArg, type McpContext } from './context.js'

export const getImage = ({ onProject }: McpContext): Tool =>
  onProject({
    name: 'get_image',
    description:
      "One PNG of a finished run's report: a capture or a failure screenshot path from get_run.",
    input: z.object({ runId: runIdArg, path: z.string().describe('A .png path from get_run') }),
    annotations: { readOnlyHint: true },
    run: async ({ dir }, { runId: id, path }) => {
      const refused = notFound("Not an image of this run's report: pass a .png path from get_run")
      if (!RUN_ID.test(id) || !path.endsWith('.png')) return refused
      // only a file the report names, by exact path: the run folder also holds signed-in sessions
      const files = await readRun(dir, id).then(runFiles, (): string[] => [])
      const runDir = join(dir, '.allgreen', 'runs', id)
      const file = resolve(runDir, path)
      if (!files.includes(path) || !file.startsWith(runDir + sep)) return refused
      const data = await readFile(file)
      return {
        content: [{ type: 'image', data: data.toString('base64'), mimeType: 'image/png' }],
      }
    },
  })
