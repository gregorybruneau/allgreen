# Security policy

## Reporting a vulnerability

Please do not open a public issue. Use GitHub's "Report a vulnerability" button on the repository's Security tab to send a private report.

## Supported versions

The latest release only: fixes come in a new version. Each npm version is published from the project's GitHub workflow with npm's provenance; the installers are attached to the GitHub release of the same version.

## Scope

- The local editor server (`allgreen ui`): it must only answer the page it opened, on this machine.
- Secrets: values in `secrets.local.json` must never reach reports, terminal output or exported tests.
- The MCP server (`allgreen mcp`): it must not read or write outside the projects it was given.
