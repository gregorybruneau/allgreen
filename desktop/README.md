# Allgreen desktop app

A [Tauri 2](https://v2.tauri.app/) shell that runs the Allgreen server (`allgreen app`) in Node and shows it in a window.

- `src-tauri/`: the shell (Rust). `src/sidecar.rs` holds the parts that talk to Node, tested by `cargo test` without Tauri.
- `loading/`: the local page shown while the server starts, and when it fails, with a Restart button.
- `src-tauri/resources/`: Node and the Allgreen package for the built app; filled by the packaging step, empty in development.

The app keeps its data in `~/Library/Application Support/Allgreen` (macOS) or `%LOCALAPPDATA%\Allgreen` (Windows): projects list, runs, `browsers/` and `logs/allgreen.log` (the server's stderr, rewritten at each launch).

## Run in development

Needs Rust (stable) and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for your system.

In a debug build, the shell takes Node and the server from two variables instead of its resources:

```sh
corepack pnpm install
corepack pnpm build
# macOS / Linux
ALLGREEN_NODE="$(command -v node)" ALLGREEN_MAIN="$PWD/dist/cli/main.js" corepack pnpm desktop:dev
```

```powershell
# Windows (PowerShell)
$env:ALLGREEN_NODE = (Get-Command node).Source
$env:ALLGREEN_MAIN = "$PWD\dist\cli\main.js"
corepack pnpm desktop:dev
```

Rebuild with `corepack pnpm build` after changing the server or the interface.

## Tests

```sh
cd desktop/src-tauri && cargo test
```

The `Desktop` workflow (`.github/workflows/desktop.yml`) runs `cargo test`, builds the shell and runs it once on Windows and macOS with `ALLGREEN_SMOKE=1`: the shell exits 0 once the app's page has loaded and `window.allgreenShell` answers, 1 otherwise (after 60 s at most).
