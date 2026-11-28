import { z } from 'zod'
import { stepPhrase } from '../../core/phrases.js'
import { inspectProject, PlanNotFoundError } from '../../core/project-write.js'
import { jsonResult, type Tool } from '../protocol.js'
import type { McpContext } from './context.js'

export const readPlan = ({ onProject }: McpContext): Tool =>
  onProject({
    name: 'read_plan',
    description:
      'A plan, its version (pass it to save_plan to change the plan) and the English phrase of each step.',
    input: z.object({ slug: z.string().describe('The plan slug, from list_plans') }),
    annotations: { readOnlyHint: true },
    run: async ({ dir }, { slug }) => {
      const entry = (await inspectProject(dir)).plans.find((p) => p.slug === slug)
      if (!entry || 'leftover' in entry) throw new PlanNotFoundError([slug])
      if ('error' in entry) throw entry.error
      return jsonResult({
        plan: entry.plan,
        version: entry.version,
        phrases: entry.plan.steps.map((s) => stepPhrase(s, 'en')),
      })
    },
  })
