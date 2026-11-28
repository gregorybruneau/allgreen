import { z } from 'zod'
import { inspectProject, savePlan, VersionConflictError } from '../../core/project-write.js'
import { PlanSchema } from '../../core/schema.js'
import { jsonResult, type Tool } from '../protocol.js'
import { errorBody, type McpContext } from './context.js'

const currentVersion = async (dir: string, slug: string) => {
  const p = (await inspectProject(dir)).plans.find((p) => p.slug === slug)
  return p && 'version' in p ? p.version : undefined
}

export const savePlanTool = ({ onProject }: McpContext): Tool =>
  onProject({
    name: 'save_plan',
    description:
      'Creates a plan (no version: refused if the slug exists) or replaces one (version: the string read_plan, ' +
      'list_plans or save_plan returned, not plan.version; refused if the plan changed since). A secret is referenced as "{{NAME}}" in a step value, ' +
      'never written in clear. Returns the new version.',
    input: z.object({
      slug: z.string().describe('File name of the plan: lowercase letters, digits and dashes'),
      plan: PlanSchema,
      version: z
        .string()
        .optional()
        .describe('The version string you read (not plan.version); omit to create a new plan'),
    }),
    annotations: { readOnlyHint: false, destructiveHint: true },
    run: async ({ dir, store }, { slug, plan, version }) => {
      try {
        return jsonResult({ slug, ...(await savePlan(dir, slug, plan, version ?? null)) })
      } catch (e) {
        if (!(e instanceof VersionConflictError)) throw e
        const current = await currentVersion(dir, slug)
        const body = await errorBody(store, e)
        return jsonResult(
          {
            ...body,
            message:
              version === undefined
                ? `Plan ${slug} already exists (version ${current}): read it with read_plan, then save with its version to replace it`
                : `Plan ${slug} changed since you read it: its current version is ${current}. Read it again, reapply your change and save with that version`,
            currentVersion: current,
          },
          true,
        )
      }
    },
  })
