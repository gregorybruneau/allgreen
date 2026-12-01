<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/logo-dark.svg" />
    <img src="docs/media/logo.svg" alt="" width="88" height="88" />
  </picture>
</p>

<h1 align="center">Allgreen</h1>

<p align="center">No-code test plans for Playwright, run on your machine, with a clear pass/fail report.</p>

<p align="center"><a href="https://github.com/gregorybruneau/allgreen/actions/workflows/ci.yml"><img src="https://github.com/gregorybruneau/allgreen/actions/workflows/ci.yml/badge.svg" alt="CI" /></a></p>

![Open a plan, add a check, run it: all green; then a plan that fails, with the screenshot of the failure](docs/media/demo.gif)

## Try it in one minute

```sh
npx allgreen demo
```

It opens the editor on a demo project and a small demo shop, both on your machine. `Ctrl-C` stops everything.

Allgreen is not published yet: until then, build it from a clone (Node 22.18 or later, pnpm via `corepack enable`):

```sh
git clone https://github.com/gregorybruneau/allgreen.git && cd allgreen
pnpm install
pnpm build
node dist/cli/main.js install-browsers   # Chromium, Firefox, WebKit and the ffmpeg runs need
node dist/cli/main.js demo               # `node dist/cli/main.js` is the `allgreen` command used below
```

## What it does

- **Write test plans without code.** A plan is a list of steps in plain words: go to a page, click the "Shop" link, fill the "Email" field, check that "1 item" is visible. You pick each step from menus; Allgreen shows it back as a sentence.

  ![The plan editor: each step has a sentence, a "What to do" menu and the element it acts on](docs/media/editor.png)

- **Run them on several browsers and devices.** Each plan runs on Chromium, Firefox and WebKit, on a desktop and on phone sizes (emulated), as Playwright tests on your machine. Your site, your plans and your secrets stay there.
- **Read a clear report.** One line per plan, one column per browser and device, "Passed" or "Failed", in light or dark, on a desktop or a phone.

  ![An all-green report: three plans passed on Chromium and Firefox, on a computer and a Pixel 7 phone](docs/media/report.png)

  ![The same report in dark mode](docs/media/report-dark.png)

  <img src="docs/media/phone.png" alt="The same report on a 390 px wide phone screen" width="260">

- **See why a plan failed.** The detail names the step that failed in plain words, with a screenshot of the page at that moment, a video of the failed try and the Playwright trace.

  ![The detail of a failure: step 2, verify that "Free delivery" is visible, did not pass, with the screenshot of the page](docs/media/failure.png)

- **Create a plan by clicking.** "Record in browser" opens your site; your clicks and typing become steps (see [Record in browser](#record-in-browser)).
- **Test in other conditions.** The browser's language, time zone, light or dark look, reduced motion, the computer's screen size, or the real Chrome or Edge, set once in the project settings.
- **Handle the unexpected.** Cookie banners closed whenever they show, dialogs answered, new tabs followed, downloaded files checked, embedded payment forms reached.
- **Export to Playwright.** "Export to Playwright" saves your plans as a zip of a standard Playwright project (or `allgreen export` on the command line), if you later want code.
- **Let an AI assistant use it.** In the desktop app, "Connect an AI" links Claude Desktop, Claude Code or any MCP app; on the command line, `allgreen mcp` lets an assistant write plans, run them and read the report (see [Use it from your AI assistant](#use-it-from-your-ai-assistant)).
- **English, French, German, Spanish and Italian** interface, step phrases and reports (German, Spanish and Italian are machine-written and await a native review: corrections welcome).

## Honest limits

- "Safari" means WebKit driven by Playwright, not the real Safari.
- "iPhone" means emulation in a desktop browser (screen size, touch, user agent), not a real phone.
- A screenshot shows what is on the screen. A password field shows dots, but a value typed into an ordinary field (a secret included) is readable in screenshots, videos and traces.
- The recorder (Record in browser) works in Chromium at the Desktop size, records actions but not checks, and can miss a very fast action right after a page loads (such as the second click of a double click on a link), without listing it.
- Runs need ffmpeg (for the videos of failed tries): `allgreen install-browsers` installs it with the browsers.

## How it compares

Allgreen is a layer over Playwright, not a rival to it: every plan runs as a Playwright test and exports as Playwright code. Here it is next to the other no-code tools built on Playwright.

| Project    | No code                                                    | Local, no account                                                                             | Browsers / devices                                                                                         | Report for a non-developer                                              | Playwright export                                   | Drivable by an AI (MCP)                                           | License                                                     |
| ---------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------- |
| WrightTest | Yes                                                        | Self-hosted (Docker Compose); has user accounts                                               | Chromium named as the runner; device presets (iPhone 15, Pixel 7, iPad, …)                                 | ? (step results, screenshots, traces, a dashboard)                      | Yes (`.spec.ts` or a Playwright project `.zip`)     | Yes (local stdio MCP server)                                      | Source-available (WrightTest Source-Available License v1.0) |
| Assuremind | Yes (plain-English steps, turned into code by an AI model) | Yes ("No accounts, no cloud setup"); an AI provider is needed (cloud API key or local Ollama) | Chromium, Firefox, WebKit; device emulation (iPhone, Pixel, iPad, Galaxy)                                  | ? (reports in its Studio; Allure HTML reports)                          | ? (it generates Playwright code; export not stated) | ? (it uses Playwright MCP to generate code; no MCP server stated) | Apache-2.0                                                  |
| INGenious  | "No Code/Low Code" (an IDE)                                | ?                                                                                             | Chrome and Edge channels named; others not stated; emulation options (viewport, touch, mobile, user agent) | ? (built-in HTML and Extent reports)                                    | ?                                                   | Yes (MCP server)                                                  | MIT                                                         |
| Allgreen   | Yes                                                        | Yes                                                                                           | Chromium, Firefox, WebKit; Desktop and Playwright's emulated devices (Firefox has no mobile emulation)     | Yes (pass/fail per browser and device, steps as sentences, screenshots) | Yes (`allgreen export`)                             | Yes (`allgreen mcp`)                                              | MIT                                                         |

"?" means the project's own pages did not say. Sources, checked on 2026-11-28:

- WrightTest: [README](https://github.com/AlexFilippov-it/wrighttest) and [LICENSE](https://github.com/AlexFilippov-it/wrighttest/blob/main/LICENSE).
- Assuremind: [npm package README](https://www.npmjs.com/package/assuremind) and [website](https://assuremind.in/).
- INGenious: [README](https://github.com/ing-bank/INGenious), [browser configuration](https://ing-bank.github.io/ingenious-doc/browsertesting/config/), [reporting](https://ing-bank.github.io/ingenious-doc/hiddengems/playwrightreporting/), [MCP server](https://ing-bank.github.io/ingenious-doc/ai/mcpserver/).

## Roadmap

- **All of Playwright, without code.** Allgreen covers 73 % of what Playwright lets a test do today; [docs/playwright-coverage.md](docs/playwright-coverage.md) lists every capability, what is covered and what comes next.
- A desktop app, with nothing to install (no Node).
- Several projects in the app.
- Publication on npm.

## Usage (CLI)

- `npx allgreen demo [--no-open]`: the one-command trial. It copies a demo project to a temporary folder, serves a small demo shop on a free local port, and opens the editor on it. Both addresses are printed; `Ctrl-C` stops everything and deletes the copy. Run `npx allgreen` in your own project folder to open the editor on your own plans.
- `allgreen ui [--port <n>] [--no-open]` (or just `allgreen`): start the visual editor on `http://127.0.0.1:4747` (another free port if taken) and open it in the browser. The printed address carries a session token: the server only answers requests from that page, on this machine. `Ctrl-C` stops it.
- `allgreen init [--name <name>] [--url <url>]`: create `allgreen/` with a project file, an example plan and an empty secrets file. The example plan only checks that the home page shows a heading: it is meant to be edited.
- `allgreen run [plans...] [--lang en|fr|de|es|it]`: run all plans, or only the named ones (plan file names without `.json`, e.g. `checkout`), on the browser and device matrix. The project's login plan always runs too, first. Exit code `0` if every plan passed, `1` if a plan failed or could not run (for example after a failed login), `2` for a project, secret or browser error. Each run is kept in `.allgreen/runs/<id>/` next to `allgreen/`, with a screenshot per cell for each screenshot step and a video of each failed try: delete old run folders to free space.
- `allgreen export <outDir> [plans...] [--lang en|fr|de|es|it]`: write the plans as standard Playwright tests.
- `allgreen install-browsers`: download Chromium, Firefox and WebKit for Allgreen, and the ffmpeg build Playwright uses to record videos. On Linux it does not install the system libraries the browsers need: run `pnpm exec playwright install-deps` (or `pnpm exec playwright install --with-deps`), which may need sudo.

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

### Drive the desktop app

With the Allgreen desktop app, an AI app that supports MCP (Claude Desktop, Claude Code or any other) can work on the app's own projects, with the secrets and run history you see in the app: list and create projects, write plans, run them, read the reports, and show you a project, a plan or a report in the app window. Open **Connect an AI** in the app's sidebar and follow the steps for your app. For Claude Desktop, the page saves `Allgreen.mcpb` in your Downloads folder: an extension made for this computer, installed by double-clicking it. For the others, it gives the configuration to copy; it runs `allgreen mcp --app --data-dir <the app's data folder>` with the app's own Node. Keep the app open while the AI uses it. As with `allgreen mcp`, the AI never reads or writes secret values.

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
pnpm test:e2e          # the interface, driven in Chromium
pnpm readme:media      # regenerate docs/media/ (the README's GIF and screenshots), needs ffmpeg on the PATH
```

Demo: after `pnpm build`, start the demo site with `pnpm demo:site` and leave it running. Then, in a second terminal, in `demo/`, copy `allgreen/secrets.example.json` to `allgreen/secrets.local.json` and run `node ../dist/cli/main.js run`. Delete the local secrets file afterwards.

## License

MIT
