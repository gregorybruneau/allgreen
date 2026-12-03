import { z } from 'zod'
import { jsonResult, type Tool } from '../protocol.js'
import type { McpContext } from './context.js'

export const runPlans = ({ onProject, locale }: McpContext): Tool =>
  onProject({
    name: 'run_plans',
    description:
      'Starts a run of the plans (all, or the named slugs plus the login plan) on every browser and device of ' +
      'the project, in the background, and returns its runId at once: poll get_run. One run at a time per project.',
    input: z.object({
      plans: z.array(z.string()).optional().describe('Plan slugs to run; omit to run them all'),
      everyStep: z
        .boolean()
        .optional()
        .describe('Also take a screenshot after each step, kept in the run (and its report)'),
    }),
    annotations: { readOnlyHint: false, destructiveHint: false },
    run: async ({ runs }, { plans, everyStep }) =>
      jsonResult({
        runId: await runs.start({ plans, locale: locale(), ...(everyStep && { everyStep }) }),
      }),
  })
