# Contributing

## Prerequisites

- Node 22.18 or later.
- pnpm through Corepack: run `corepack enable` once.

```sh
pnpm install
pnpm exec playwright install --with-deps chromium firefox webkit
```

## The chain

Run all of this before opening a pull request; CI runs the same on Linux, Windows and macOS.

```sh
pnpm typecheck
pnpm lint
pnpm format:check   # `pnpm format` fixes it
pnpm test
pnpm build
pnpm check:package  # packs, installs in an empty folder, smoke-tests the CLI and MCP
pnpm test:browsers
pnpm test:e2e
```

## CI

Ubuntu runs on every push and pull request. Windows and macOS (billed at 2x and 10x) run only from the "Run workflow" button (Actions tab) or on pull requests to `main`; the Desktop workflow follows the same rule.

## Commits and pull requests

- Conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `build:`, `ci:`, with an optional scope (`fix(mcp): ...`).
- One pull request, one change. It is mergeable when CI is green. Update `CHANGELOG.md` under `## [Unreleased]`.
- `@playwright/test` is pinned to an exact version on purpose (it also fixes the browsers): do not bump it with other changes.

## Adding an MCP tool

The recipe is the comment at the top of `src/mcp/tools/index.ts`: a new file exporting a tool factory, one line in `mcpTools`, then update the contract snapshot:

```sh
pnpm exec vitest run -u src/mcp/tools/contract.test.ts
```

Review the diff of `src/mcp/tools/__snapshots__/tools-list.json`: it is exactly what the assistant will see.
