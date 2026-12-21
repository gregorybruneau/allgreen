# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.5.0] - 2026-12-21

### Added

- A plan that fails keeps its network: every request and answer of the page, in a `.har` file to attach to a ticket for the developers, downloaded from the failure's detail, beside the trace, or from the report's **Network files** part. **Keep the network of passed plans too** in **Run options…**, and the same box in the menu next to **Run all**, keep it for every plan, to compare; it works with every way of running, filming too. On the command line: `allgreen run --har`; for an AI: `har` in `run_plans`. The file may hold what was typed, passwords too.
- A link to the documentation shared in a chat or on a social network shows a picture of Allgreen, in the page's language.

### Changed

- Playwright 1.66.1, with newer browsers (Chromium 161, Firefox 162, WebKit 27.2) and security fixes in its dependencies. After the update, download the browsers again, once: the **Browsers** page in the app, or `allgreen install-browsers`.
- In the desktop app, downloading a video or a network file saves it to Downloads, under a name that says its plan, browser and device, and a message offers **Show in its folder**.
- The documentation's menu shows its sections folded, except **Start here** and the section of the page you read.

### Fixed

- WebKit on macOS uses the browser's language set in the project settings exactly, region included (`ja-JP` no longer becomes `ja`).
- A whole-page screenshot taller than WebP allows (16 383 pixels, such as a long page on a phone) is kept as PNG: it no longer shows as an empty picture with WebKit, nor fails its step with Chromium.

## [0.4.0] - 2026-12-08

### Added

- A screenshot opens whole, a tall phone one too, with **Zoom in**, **Zoom out** and **Show it all**.
- **Film it, played like a person** in **Run options…** (formerly **Run differently…**), and **Film each plan, played like a person** next to **Run all**: every plan is filmed on every browser and device, passed ones too, played like a person (smooth scrolling, a mouse that moves, typing letter by letter, a pause after each step for animations). **Show the pointer** draws the mouse on the videos. The report shows them in a **Videos** part, at the size of the screen and 60 images a second with Chromium. On the command line: `allgreen run --film`, with `--no-pointer` to leave the pointer out.

### Changed

- On the **Runs** page, a run's whole row lights up and opens it.
- The docs show the part of the app a procedure points at, cropped, in every language; their pictures are lighter.
- Only the newest saved sign-in session is kept: when a run signs in, the sessions of the earlier runs are deleted. Their reports, screenshots and videos stay.

## [0.3.0] - 2026-12-04

### Added

- The **Runs** page shows what each run takes on disk, and in all, and a run can be deleted with its screenshots, videos and report, after a question. A run going cannot be. In the desktop app, **Open the folder** shows the runs in the file manager.
- The desktop app says when a newer version of Allgreen is out, with a link to download it: when it opens, it asks GitHub for the latest version, and sends nothing else.

## [0.2.1] - 2026-12-03

### Fixed

- The video of a failed try no longer shows a blank page before it plays: it shows the page that failed, like the screenshot above it.

## [0.2.0] - 2026-12-03

### Added

- Export a run's report to send it: a PDF or a web page, with the verdict first, every plan on its own page with each step and its outcome per browser and device, each failure explained with its screenshot, and the other screenshots. It works for failed runs too, secrets never appear in it, and older runs export without step detail. In the app, the **Export the report** button of a finished run; in the terminal, `allgreen report [run-id] [--pdf] [--out <dir>] [--lang <language>]`; for an AI, the `export_report` tool.
- A screenshot at each step, for a report to send: **Run differently…** in the app, `allgreen run --every-step`, and `everyStep` for the AI's `run_plans`.
- Detail only the plans that failed in a report: the others stay in the summary with their result. **Detail only the plans that failed** in the export window, `allgreen report --failures-only`, and `failuresOnly` for the AI's `export_report`.
- In a report, the screenshots taken at each step show small and side by side, and two failures fit on a page.
- The documentation page "Share a report", in five languages.
- A **Documentation** link in the sidebar, to the documentation in the interface's language.
- A report says which site was tested: the address, under the date, as proof of what was checked.
- Every plan can run with a screenshot at each step, for one report to send: the menu next to **Run all**.
- Documentation pages "Acceptance testing for a client" and "For developers"; a shorter home page and documentation, with fewer repeats.
- A run shows where it is as it goes: on its page, a bar with how many results are in and a **Log** of the latest steps and results; in the terminal, `allgreen run` prints each step and result as it comes.

### Changed

- Screenshots taken by a run (a screenshot step, a picture at each step) are saved as WebP: on a site with photos, about five times lighter, and a report four times lighter. Look checks keep PNG, to compare pixels exactly.
- Exporting no longer asks for a folder path to type: the desktop app picks a folder with its dialog, and a browser downloads the report or the Playwright zip to its downloads.

## [0.1.1] - 2026-12-02

### Fixed

- No long dashes in what you read: the documentation's page titles, the names of screenshots in a report, the message about a conflict copy of a plan, and the "not run" mark in the terminal.

### Changed

- New versions reach npm through trusted publishing: no token, and a version is public only once the maintainer approves it.
- Updated dependencies: the desktop app's build tools (Tauri CLI 2.13), Vite 8.4, Vue I18n and Vue Router.

## [0.1.0] - 2026-12-01

First release.

### Write plans without code

- A visual editor: each step is a sentence, picked from "Add a step" (go somewhere, act on the page, check, keep a record).
- Actions: go to a page, back, forward, reload; click (single, double, right), tap, hover, focus; fill in (at once or key by key), clear, choose in a list (one or several options), tick or untick, press a key; upload a project file; drag and drop; scroll to an element or by screens; wait a moment or until an element appears or disappears.
- Checks of an element (shown, hidden, in the page, text, count, enabled, disabled, ticked, editable, empty, focused, on screen, attribute, and the opposite of each), of the page (address, title, last dialog's message) and of a field (value, values).
- Elements recognized by kind and name, label, visible text, hint text, image description, tooltip, test id or their code in the page (advanced); which one, the last one, the one that contains a text, inside an area, inside an embedded frame.
- "Record in browser": your clicks and typing become steps; a tab a click opens is followed, a download is marked, a password becomes a secret.
- "Choose in the page": click an element in a browser window to fill in how to recognize it.
- Visual checks: a page or an element looks the same as its reference, with areas to ignore and a tolerance; a new look is accepted in one click.
- Tabs, dialogs and downloads: a click that opens a tab (the next steps follow it), "Go back to the first tab", "Answer the next dialog" (accept, dismiss, type an answer), a click that downloads a file (its name checked, the file kept in the report).
- Secrets referenced as `{{NAME}}`, never written to reports or terminal output; a sign-in plan run first, its session reused; HTTP authentication.

### Run them

- A matrix of browsers (Chromium, Firefox, WebKit) and devices (a computer and Playwright's emulated phones and tablets), as Playwright tests.
- Simulated conditions in the project settings: the browser's language, time zone, light or dark look, reduced motion, the computer's screen size, the Chrome or Edge installed on the computer, a certificate the browser does not trust.
- Surprises: a banner (cookies, newsletter) closed whenever it shows, in every tab; an error in the page's code fails its step.
- New tries, patience and a stop after so many failures; a run watched in a visible browser, step by step, or repeated to catch an unstable result.

### Read the report

- One line per plan, one column per browser and device; a failure told in one plain sentence, with the step, its screenshot, its video and Playwright's trace.
- Screenshots of the screenshot steps and downloaded files, each shown whole or in its folder.

### Beyond the editor

- A desktop app (Windows, macOS) with its own projects list, and the command line (`allgreen`), both serving the same editor.
- "Export to Playwright": a zip of a standard Playwright project from the app, or `allgreen export`.
- "Connect an AI": Claude Desktop (an extension), Claude Code or any MCP app can list projects, write and run plans, read results and show a page in the app (`allgreen mcp`).
- Interface, step phrases, reports and CLI messages in English, French, German, Spanish and Italian.
- `allgreen demo`: a one-command trial on a local demo shop.
- Every run needs ffmpeg; `allgreen install-browsers` installs it with the browsers.

### Security

- A local server on 127.0.0.1 only, behind a session token, with host and origin checks.
- The AI gets a token of its own that opens its route only, sees folders from `~` (never the user's name), and may make or add projects only in the home folder, outside hidden folders.
- Secrets in the system keychain in the desktop app; the runs folder kept out of git, as its traces may show a secret.

[Unreleased]: https://github.com/gregorybruneau/allgreen/compare/v0.5.0...HEAD
[0.5.0]: https://github.com/gregorybruneau/allgreen/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/gregorybruneau/allgreen/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/gregorybruneau/allgreen/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/gregorybruneau/allgreen/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/gregorybruneau/allgreen/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/gregorybruneau/allgreen/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/gregorybruneau/allgreen/releases/tag/v0.1.0
