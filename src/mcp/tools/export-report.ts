import { join, relative, sep } from 'node:path'
import { z } from 'zod'
import { RUN_ID } from '../../core/run.js'
import { exportReport } from '../../core/report.js'
import { jsonResult, type Tool } from '../protocol.js'
import { notFound, runIdArg, type McpContext } from './context.js'

export const exportReportTool = ({ onProject, locale }: McpContext): Tool =>
  onProject({
    name: 'export_report',
    description:
      "Writes the report of a finished run as a web page (html) or a PDF into the run's own folder and returns " +
      'its path, relative to the project folder. The content is not returned: the user opens the file. ' +
      'A PDF needs the browsers installed. failuresOnly: detail only the plans that failed, the others stay in the summary.',
    input: z.object({
      runId: runIdArg,
      format: z.enum(['html', 'pdf']),
      failuresOnly: z.boolean().optional(),
    }),
    annotations: { readOnlyHint: false, destructiveHint: false },
    run: async ({ dir, store }, { runId, format, failuresOnly }) => {
      if (!RUN_ID.test(runId))
        return notFound('No such run: use a runId from run_plans or list_runs')
      const { file } = await exportReport(store, runId, {
        format,
        locale: locale(),
        to: join(store.runsDir, runId), // never chosen by the AI
        failuresOnly,
      })
      return jsonResult({ file: relative(dir, file).split(sep).join('/') })
    },
  })
