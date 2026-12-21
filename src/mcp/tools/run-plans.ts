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
      film: z
        .object({
          pointer: z.boolean().describe('Draw the mouse pointer on the videos'),
        })
        .optional()
        .describe(
          'Film each plan on every browser and device, played like a person (smooth scrolling, a mouse that ' +
            'travels, typing letter by letter, a pause after each step): slower; not with everyStep',
        ),
      har: z
        .boolean()
        .optional()
        .describe(
          'A failed plan always keeps its network (every request and response) in a .har file per browser and device, ' +
            'for a bug ticket; har keeps it for passed plans too, to compare. Works with film or everyStep. The file may ' +
            'hold typed passwords: never send its content anywhere',
        ),
    }),
    annotations: { readOnlyHint: false, destructiveHint: false },
    run: async ({ runs }, { plans, everyStep, film, har }) =>
      // one way to run at a time, as the app asks
      film && everyStep
        ? jsonResult(
            {
              error: 'badRequest',
              message:
                'A run is filmed (film) or takes a screenshot at each step (everyStep), not both: ask the user which, then run again with one.',
            },
            true,
          )
        : jsonResult({
            runId: await runs.start({
              plans,
              locale: locale(),
              ...(film ? { film } : everyStep && { everyStep }),
              ...(har && { har: true as const }),
            }),
          }),
  })
