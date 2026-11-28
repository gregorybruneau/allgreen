# Security policy

## Reporting a vulnerability

Please do not open a public issue. Use GitHub's "Report a vulnerability" button on the repository's Security tab to send a private report.

## Scope

- The local editor server (`allgreen ui`): it must only answer the page it opened, on this machine.
- Secrets: values in `secrets.local.json` must never reach reports, terminal output or exported tests.
- The MCP server (`allgreen mcp`): it must not read or write outside the projects it was given.
