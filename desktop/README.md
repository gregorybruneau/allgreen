# Allgreen desktop app

A [Tauri 2](https://v2.tauri.app/) shell that runs the Allgreen server (`allgreen app`) in Node and shows it in a window.

- `src-tauri/`: the shell (Rust). `src/sidecar.rs` holds the parts that talk to Node, tested by `cargo test` without Tauri.
- `loading/`: the local page shown while the server starts, and when it fails, with a Restart button.
- `src-tauri/resources/`: Node and the Allgreen package for the built app; filled by `scripts/prepare-sidecar.mjs`, empty in development.
- `payload/package.json`: the private root of the npm install in `resources/app/`.

The app keeps its data in `~/Library/Application Support/Allgreen` (macOS) or `%LOCALAPPDATA%\Allgreen\data` (Windows; the installer puts the app itself in `%LOCALAPPDATA%\Allgreen`): projects list, runs, `browsers/` and `logs/allgreen.log` (the server's stderr, rewritten at each launch).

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

## Build the app

```sh
corepack pnpm install
node desktop/scripts/prepare-sidecar.mjs --target darwin-arm64   # or win-x64
cd desktop/src-tauri
corepack pnpm exec tauri build --bundles app                     # or nsis on Windows
```

`prepare-sidecar.mjs` downloads Node v24.22.2 for the target and checks it against the SHA-256 pinned in the script (a mismatch stops it with exit code 1), copies only the `node` binary to `resources/node/`, then runs `pnpm pack` and installs the tarball and `@napi-rs/keyring@2.1.2` with `npm install --omit=dev` in `resources/app/`: a flat `node_modules`, without symlinks. On macOS the bundle is signed ad hoc (`signingIdentity: "-"`), so it is neither notarized nor fit for distribution.

## Tests

```sh
cd desktop/src-tauri && cargo test
```

```sh
node --test desktop/scripts/prepare-sidecar.test.mjs
```

The `Desktop` workflow (`.github/workflows/desktop.yml`) runs `cargo test`, builds the shell and runs it once on Windows and macOS with `ALLGREEN_SMOKE=1`: the shell exits 0 once the app's page has loaded and `window.allgreenShell` answers, 1 otherwise (after 60 s at most). It then builds the real bundle (NSIS on Windows, `.app` on macOS) and runs the same smoke on the **built** app with its own Node, writes the bundle size and the time to the smoke verdict in the job summary, and keeps the Windows installer as a workflow artifact for 14 days. Nothing is published.
