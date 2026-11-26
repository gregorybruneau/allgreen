# Allgreen

No-code test plans for Playwright, run on your machine, with a clear pass/fail report.

Work in progress: the core engine and CLI exist; the web UI comes next.

## Usage (CLI)

- `allgreen init`: create `allgreen/` with an example plan and an empty secrets file.
- `allgreen run [plans...] [--lang en|fr]`: run all plans, or the named ones, on the browser and device matrix. Exit code `0` if all passed, `1` if a plan failed, `2` for a project, secret or browser error.
- `allgreen export <outDir> [plans...]`: write the plans as standard Playwright tests.
- `allgreen install-browsers`: download Chromium, Firefox and WebKit for Allgreen.

A plan is a JSON file in `allgreen/plans/`, for example:

```json
{
  "version": 1,
  "name": "Sign in",
  "steps": [
    { "action": "goto", "path": "/login.html" },
    { "action": "fill", "target": { "by": "label", "text": "Password" }, "value": "{{PASSWORD}}" },
    { "action": "click", "target": { "by": "role", "role": "button", "name": "Sign in" } },
    { "action": "expectUrl", "path": "/shop.html" }
  ]
}
```

## Secrets

Secret values live in `allgreen/secrets.local.json`, which is git-ignored and created by `init`. Plans reference them as `{{NAME}}`. Exported tests read `ALLGREEN_<NAME>` environment variables instead.

Playwright traces are kept for failed runs, under `.allgreen/` (git-ignored). They record typed values, secrets included. Reports and terminal output never contain secret values.

## Development

Requires Node 22.18 or later (`pnpm demo:site` runs a `.ts` file directly). Enable pnpm with `corepack enable` (or prefix commands with `corepack pnpm`).

```sh
pnpm install
pnpm exec playwright install chromium firefox webkit   # on Linux, add --with-deps if needed
pnpm typecheck
pnpm lint
pnpm test              # unit tests
pnpm test:browsers     # integration tests, in real browsers
pnpm build
```

Demo: start the demo site with `pnpm demo:site`. Then, in `demo/`, copy `allgreen/secrets.example.json` to `allgreen/secrets.local.json` and run `node ../dist/cli/main.js run`. Delete the local secrets file afterwards.

## License

MIT
