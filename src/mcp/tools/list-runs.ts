import { z } from 'zod'
import { jsonResult, type Tool } from '../protocol.js'
import type { McpContext } from './context.js'

export const listRuns = ({ onProject }: McpContext): Tool =>
  onProject({
    name: 'list_runs',
    description: 'The 20 most recent runs, most recent first: id, start, status, ok and summary.',
    input: z.object({}),
    annotations: { readOnlyHint: true },
    run: async ({ runs }) => jsonResult({ runs: (await runs.list()).slice(0, 20) }),
  })
