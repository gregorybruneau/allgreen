import { z } from 'zod'
import { describeFileError } from '../../core/describe.js'
import { inspectProject, secretStatus } from '../../core/project-write.js'
import { jsonResult, type Tool } from '../protocol.js'
import type { McpContext } from './context.js'

export const listPlans = ({ onProject }: McpContext): Tool =>
  onProject({
    name: 'list_plans',
    description:
      'The project (site address, browsers, devices, login plan), its plans (slug, name, step count, version, or why ' +
      'a plan file is invalid) and its secrets (name and whether a value is set; values are never shown).',
    input: z.object({}),
    annotations: { readOnlyHint: true },
    run: async ({ dir, store }) => {
      const i = await inspectProject(dir)
      return jsonResult({
        project: i.project && {
          name: i.project.name,
          baseUrl: i.project.baseUrl,
          browsers: i.project.browsers,
          devices: i.project.devices,
          loginPlan: i.project.loginPlan,
        },
        ...(i.projectError && { projectError: describeFileError(i.projectError, dir) }),
        plans: i.plans.map((p) =>
          'leftover' in p
            ? p // a copy or placeholder a sync service left, not a plan
            : 'error' in p
              ? { slug: p.slug, version: p.version, error: describeFileError(p.error, dir) }
              : { slug: p.slug, name: p.plan.name, steps: p.plan.steps.length, version: p.version },
        ),
        secrets: await secretStatus(store),
      })
    },
  })
