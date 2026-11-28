# Allgreen

No-code test plans for Playwright, run on your machine, with a clear pass/fail report.

Work in progress: the core engine and CLI exist; the web UI comes next.

## Getting the `allgreen` command

Allgreen is not on npm yet. Build it from a clone (Node 22.18 or later, pnpm via `corepack enable`):

```sh
git clone <this repository> && cd allgreen
pnpm install
pnpm build
node dist/cli/main.js --help   # this is the `allgreen` command used below
```

## Usage (CLI)

- `npx allgreen demo [--no-open]`: the one-command trial. It copies a demo project to a temporary folder, serves a small demo shop on a free local port, and opens the editor on it. Both addresses are printed; `Ctrl-C` stops everything and deletes the copy. Run `npx allgreen` in your own project folder to open the editor on your own plans.
- `allgreen ui [--port <n>] [--no-open]` (or just `allgreen`): start the visual editor on `http://127.0.0.1:4747` (another free port if taken) and open it in the browser. The printed address carries a session token: the server only answers requests from that page, on this machine. `Ctrl-C` stops it.
- `allgreen init [--name <name>] [--url <url>]`: create `allgreen/` with a project file, an example plan and an empty secrets file. The example plan only checks that the home page shows a heading: it is meant to be edited.
- `allgreen run [plans...] [--lang en|fr]`: run all plans, or only the named ones (plan file names without `.json`, e.g. `checkout`), on the browser and device matrix. The project's login plan always runs too, first. Exit code `0` if every plan passed, `1` if a plan failed or could not run (for example after a failed login), `2` for a project, secret or browser error. Each run is kept in `.allgreen/runs/<id>/` next to `allgreen/`, with a screenshot per cell for each screenshot step and a video of each failed try: delete old run folders to free space.
- `allgreen export <outDir> [plans...] [--lang en|fr]`: write the plans as standard Playwright tests.
- `allgreen install-browsers`: download Chromium, Firefox and WebKit for Allgreen. On Linux it does not install the system libraries the browsers need: run `pnpm exec playwright install-deps` (or `pnpm exec playwright install --with-deps`), which may need sudo.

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

### Record in browser

In the plan editor, "Record in browser" (French: « Créer en cliquant ») opens a Chromium window on your site, at the page where the plan last went. Each click, typed text, choice in a list, ticked box or key press becomes a step, listed live in the editor; "Finish" (or closing the window) adds them to the open plan, unsaved, for you to review. If the project has a login plan, the window starts signed in with the session of the last run that saved one.

Limits: Chromium only, at the Desktop size. It records actions, not checks: add the checks in the editor afterwards. An action it cannot turn into a step (a double click, another tab, another site, an element with no visible name) is listed with the reason. One gap: right after a page loads, Playwright re-attaches its recorder asynchronously, so a very fast action in that moment (such as the second click of a double click on a link) may be missed without being listed. Text typed in a password field is stored as a secret (on the Secrets page) and the plan only references it as `{{NAME}}`. One recording at a time.

## Secrets

Secret values live in `allgreen/secrets.local.json`, which is git-ignored and created by `init`. Plans reference them as `{{NAME}}`. Exported tests read `ALLGREEN_<NAME>` environment variables instead.

Reports (`result.json`) and terminal output never contain secret values. Other files under `.allgreen/` (git-ignored) may hold them in clear: Playwright traces and failure screenshots, `error-context.md` files, the saved login sessions in `auth/*.json`, and Playwright's raw report if a run is interrupted. Do not share `.allgreen/`. Captures (screenshot steps) and failure videos show what the page displays, like the trace: a password field shows dots, but a secret typed into an ordinary field is readable.

## Use it from your AI assistant

`allgreen mcp` lets an AI assistant (Claude Code, Claude Desktop or any MCP client) write your plans, run them and read the report, screenshots included. Your assistant writes and runs the plans; the plans, not the assistant, decide what passed.

In Claude Code, run this in your project folder (the one that holds `allgreen/`):

```sh
claude mcp add --transport stdio allgreen -- npx -y allgreen mcp
```

On native Windows (not WSL), Claude Code needs `cmd /c` to start `npx`: `claude mcp add --transport stdio allgreen -- cmd /c npx -y allgreen mcp`.

To share it with your team, the equivalent `.mcp.json` at the project root:

```json
{ "mcpServers": { "allgreen": { "command": "npx", "args": ["-y", "allgreen", "mcp"] } } }
```

Claude Desktop does not start servers in your project folder: name it in `claude_desktop_config.json` (macOS `~/Library/Application Support/Claude/`, Windows `%APPDATA%\Claude\`, Linux `~/.config/Claude/`):

```json
{
  "mcpServers": {
    "allgreen": {
      "command": "npx",
      "args": ["-y", "allgreen", "mcp", "--project", "/absolute/path/to/your/project"]
    }
  }
}
```

`--project` can be repeated; without it, the only project is the current folder. The assistant cannot touch any other folder.

Tools: `list_projects`, `list_plans` (plans, and secret names with whether they are set), `read_plan`, `save_plan` (refused if the plan changed since the assistant read it), `run_plans` (in the background, one run at a time), `get_run`, `list_runs`, `get_image` (a screenshot of a run). The assistant never sees or sets a secret value: you set secrets in the editor. Videos and traces are given as paths for you to open.

Limit: a screenshot shows what the page displays, so the assistant sees it too. A password field shows dots, but a secret typed into an ordinary field is readable in a capture.

## Development

Requires Node 22.18 or later (`pnpm demo:site` runs the built `dist/`, so run `pnpm build` first). Enable pnpm with `corepack enable` (or prefix commands with `corepack pnpm`).

```sh
pnpm install
pnpm exec playwright install chromium firefox webkit   # on Linux, add --with-deps if needed
pnpm typecheck
pnpm lint
pnpm format:check      # or pnpm format to fix
pnpm test              # unit tests
pnpm build             # the CLI integration tests run dist/
pnpm test:browsers     # integration tests, in real browsers
```

Demo: after `pnpm build`, start the demo site with `pnpm demo:site` and leave it running. Then, in a second terminal, in `demo/`, copy `allgreen/secrets.example.json` to `allgreen/secrets.local.json` and run `node ../dist/cli/main.js run`. Delete the local secrets file afterwards.

## License

MIT
