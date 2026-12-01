# Contributing

## Prerequisites

- Node 22.18 or later.
- pnpm through Corepack: run `corepack enable` once.

```sh
git clone https://github.com/gregorybruneau/allgreen.git && cd allgreen
pnpm install
pnpm exec playwright install --with-deps chromium firefox webkit
pnpm build
node dist/cli/main.js demo   # `node dist/cli/main.js` is the `allgreen` command of the docs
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

Ubuntu runs on every push and pull request. Windows and macOS (billed at 2x and 10x) run only from the "Run workflow" button (Actions tab, once the workflow is on `main`), on pull requests to `main`, or on a pull request labelled `full-ci`; the Desktop workflow follows the same rule. Add the label once a branch is ready rather than for every push.

To keep runs short: a change that only touches documentation (site pages, Markdown files, screenshots) does not run the tests; the coverage test's own files (README, `docs/playwright-coverage.md`, the site's score pages) still do. Type checks, lint, formatting, the audit and the package check run once, on Linux. Dependencies and Playwright's browsers are cached until `pnpm-lock.yaml` changes. The Desktop workflow runs only when something that goes into the app changed, and adding a label other than `full-ci` starts nothing.

## Commits and pull requests

- [Gitmoji](https://gitmoji.dev/) then a conventional type: the emoji says the intention, the type keeps the history easy to filter.
  `✨ feat: …`, `🐛 fix: …`, `📝 docs: …`, `♻️ refactor: …`, `✅ test: …`, `🎨 style: …`, `💄 feat(ui): …` (look), `🌐 feat(i18n): …` (translations), `🔒️ fix: …` (security), `⚡️ perf: …`, `📦️ build: …`, `👷 ci: …`, `⬆️ build: …` (dependency upgrade), `🔧 chore: …` (configuration). An optional scope goes after the type (`🐛 fix(mcp): …`).
- One pull request, one change. It is mergeable when CI is green. Update `CHANGELOG.md` under `## [Unreleased]`.
- `@playwright/test` is pinned to an exact version on purpose (it also fixes the browsers): do not bump it with other changes.

## Releasing

1. Bump `version` in `package.json` (and `desktop/src-tauri/Cargo.toml`), date the `CHANGELOG.md` section, and bring it to `main` through `develop`.
2. Push the tag `v<version>` on `main`. The Release workflow runs every check again, then:
   - submits the package to npm through trusted publishing (no token): approve it with 2FA in npmjs.com's **Staged Packages** (or `npm stage approve`), and only then it is public;
   - builds the installers and drafts a GitHub release with them: read it, then **Publish release**.

## Adding an MCP tool

The recipe is the comment at the top of `src/mcp/tools/index.ts`: a new file exporting a tool factory, one line in `mcpTools`, then update the contract snapshot:

```sh
pnpm exec vitest run -u src/mcp/tools/contract.test.ts
```

Review the diff of `src/mcp/tools/__snapshots__/tools-list.json`: it is exactly what the assistant will see.
