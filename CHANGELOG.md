# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

First release.

- Visual editor (`allgreen ui`) to write test plans as JSON files, with no code.
- Runs on a matrix of browsers (Chromium, Firefox, WebKit) and devices, with Playwright.
- Report per run with a screenshot for each screenshot step and a video of each failed try.
- "Record in browser": create steps by clicking through your site.
- `allgreen export` writes the plans as standard Playwright `.spec.ts` tests.
- Secrets kept in a git-ignored file and referenced as `{{NAME}}`; never written to reports or terminal output.
- MCP server (`allgreen mcp`) so an AI assistant can write plans, run them and read the report.
- `allgreen demo`: one-command trial on a local demo shop.
- Interface and CLI messages in English, French, German, Spanish and Italian.
- Every run needs ffmpeg; `allgreen install-browsers` installs it with the browsers.
