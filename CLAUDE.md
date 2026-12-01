# Allgreen

A Playwright GUI for people who do not write code: plans written as steps in plain words, run in real browsers, readable reports. One core (`src/core`), four faces: CLI (`src/cli`), local web UI (`src/server` + `src/ui`, Vue 3 + Nuxt UI), desktop app (`desktop/`, Tauri), MCP server (`src/mcp`). Docs site in `site/` (Starlight, its own pnpm workspace).

Goal: cover all of Playwright. The measure is `docs/playwright-coverage.md`; its score is repeated in the README and the site, and `src/core/coverage.test.ts` keeps them in sync.

Setup, the full check chain, CI and commit rules: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Rules

- **Never push, merge, or open/close a pull request without Greg's explicit go**, even when CI is green.
- **Commits:** a [gitmoji](https://gitmoji.dev/), then the conventional type: `✨ feat: …`, `🐛 fix(mcp): …`. Full list in CONTRIBUTING.md.
- **Audience is non-developers.** No jargon in anything a user reads (selector, locator, CSS, JSON, Basic Auth…): `src/ui/i18n/messages.test.ts` rejects some of it. Say what happens and what to do, never only that something failed.
- **No long dashes (— or –)** in anything a user reads, page titles included: a simple hyphen (-) in a title, a comma, a colon or a new sentence elsewhere. `messages.test.ts` checks the app's texts.
- **Five languages: en, fr, de, es, it**, everywhere a user reads: UI (`src/ui/i18n/<l>.ts`), step phrases (`src/core/phrases/<l>.ts`), failure texts (`src/core/failure-texts/<l>.ts`), docs (`site/src/content/docs/` + `fr/ de/ es/ it/`), coverage notes (`site/src/data/coverage/<l>.json`). A change in one language is a change in all five; tests check key parity. French with every accent.
- **A user-visible change updates:** the docs pages that mention it (5 languages), `CHANGELOG.md` under `## [Unreleased]`, the coverage doc if Playwright coverage moves, and the screenshots if a page shown in them changed (`pnpm docs:screens`, `pnpm readme:media`).
- **Accessibility:** every e2e test of a page ends with `checkA11y(page)`; real headings and labels, no colour-only meaning.
- **Security:** the local server listens on 127.0.0.1 behind a token (`isAllowed`); the AI has its own token for its route only. Secrets live in the keychain, never in project files, reports or AI answers.
- `@playwright/test` is pinned on purpose: never bump it with other changes.

## Checks

`pnpm typecheck && pnpm lint && pnpm format:check && pnpm test`, then `pnpm build && pnpm test:e2e` for UI changes, `pnpm test:browsers` for anything that runs plans. Docs: `cd site && pnpm build` (fails on any broken link or missing coverage translation).
