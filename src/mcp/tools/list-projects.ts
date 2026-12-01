import { z } from 'zod'
import { inspectProject } from '../../core/project-write.js'
import { jsonResult, type Tool } from '../protocol.js'
import type { McpContext, McpProject } from './context.js'

export const listProjects = ({
  projects,
  resolveProject,
  unknownProject,
  shown,
}: McpContext): Tool => ({
  name: 'list_projects',
  description: 'The Allgreen projects this server may use: folder, project name and site address.',
  input: z.object({
    project: z.string().optional().describe('Only this project; omit to list them all'),
  }),
  annotations: { readOnlyHint: true },
  run: async ({ project: path }: { project?: string }) => {
    const chosen = path === undefined ? projects : [await resolveProject(path)]
    if (chosen.includes(undefined)) return unknownProject(path)
    return jsonResult({
      projects: await Promise.all(
        (chosen as McpProject[]).map(async ({ dir }) => {
          const i = await inspectProject(dir).catch(() => undefined)
          return {
            project: shown(dir),
            name: i?.project?.name ?? null,
            baseUrl: i?.project?.baseUrl ?? null,
          }
        }),
      ),
    })
  },
})
