# MCP tools refactor report

Files: src/mcp/tools/{context,index,list-projects,list-plans,read-plan,save-plan,run-plans,get-run,list-runs,get-image}.ts,
tools/tools.test.ts (moved), tools/contract.test.ts, tools/__snapshots__/tools-list.json; src/mcp/tools.ts deleted;
server.ts import updated; .prettierignore excludes the snapshot dir. README tool list already consistent, unchanged.

Commands (all passed, exit 0): corepack pnpm typecheck && lint && format:check && test && build && test:browsers
(browsers: 8 files, 64 tests passed).

Annotation changes: none. Every tool already had readOnlyHint set; save_plan already readOnly false + destructive true;
run_plans readOnly false + destructive false.
