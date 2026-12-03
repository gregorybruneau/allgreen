// The single list of the tools the assistant sees. To add one: a new file here exporting a factory
// `(ctx: McpContext) => Tool`, one line in `mcpTools` below, then `pnpm test -u` to update
// `__snapshots__/tools-list.json` (the contract test) and review that diff: it is what the AI will see.
import type { Tool } from '../protocol.js'
import { mcpContext, type McpProject } from './context.js'
import { exportReportTool } from './export-report.js'
import { getImage } from './get-image.js'
import { getRun } from './get-run.js'
import { listPlans } from './list-plans.js'
import { listProjects } from './list-projects.js'
import { listRuns } from './list-runs.js'
import { readPlan } from './read-plan.js'
import { runPlans } from './run-plans.js'
import { savePlanTool } from './save-plan.js'

export { mcpProject, toolContext, type McpContext, type McpProject } from './context.js'
export { exportReportTool, getImage, getRun, listPlans, listRuns, readPlan, runPlans, savePlanTool }

/** The tools over `projects` (real paths): nothing outside them is read or written. */
export function mcpTools(projects: McpProject[]): Tool[] {
  const ctx = mcpContext(projects)
  return [
    listProjects,
    listPlans,
    readPlan,
    savePlanTool,
    runPlans,
    getRun,
    listRuns,
    getImage,
    exportReportTool,
  ].map((tool) => tool(ctx))
}
