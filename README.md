<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/logo-dark.svg" />
    <img src="docs/media/logo.svg" alt="" width="88" height="88" />
  </picture>
</p>

<h1 align="center">Allgreen</h1>

<p align="center"><strong>A Playwright GUI.</strong> Test plans written as steps in plain words, run in real browsers on your machine, with a report anyone can read. No code.</p>

<p align="center">
  <a href="https://gregorybruneau.github.io/allgreen/"><strong>Documentation</strong></a> ·
  <a href="https://gregorybruneau.github.io/allgreen/fr/">Français</a> ·
  <a href="https://gregorybruneau.github.io/allgreen/de/">Deutsch</a> ·
  <a href="https://gregorybruneau.github.io/allgreen/es/">Español</a> ·
  <a href="https://gregorybruneau.github.io/allgreen/it/">Italiano</a>
</p>

<p align="center"><a href="https://github.com/gregorybruneau/allgreen/actions/workflows/ci.yml"><img src="https://github.com/gregorybruneau/allgreen/actions/workflows/ci.yml/badge.svg" alt="CI" /></a></p>

![Open a plan, add a check, run it: all green; then a plan that fails, with the screenshot of the failure](docs/media/demo.gif)

## Try it in one minute

**The desktop app** (Windows, and Macs with an Apple chip): download it from the [latest release](https://github.com/gregorybruneau/allgreen/releases/latest), install it, and create a project for your site. [Install, step by step](https://gregorybruneau.github.io/allgreen/start/install/).

**Or the command line**, on any system with Node 22.18 or later:

```sh
npx allgreen install-browsers   # once: Chromium, Firefox, WebKit and the ffmpeg runs need
npx allgreen demo               # the editor on a demo project and a small demo shop, on your machine
```

`Ctrl-C` stops everything. To build Allgreen from its source, see [CONTRIBUTING.md](CONTRIBUTING.md).

## What it does

- **Write test plans without code.** A plan is a list of steps in plain words: go to a page, click the "Shop" link, fill the "Email" field, check that "1 item" is visible. You pick each step from lists, point at an element in the page, or record your clicks; Allgreen shows each step back as a sentence.

  ![The plan editor: each step has a sentence, a "What to do" menu and the element it acts on](docs/media/editor.png)

- **Run them on several browsers and devices.** Chromium, Firefox and WebKit, the real Chrome or Edge, on a computer and on emulated phones and tablets: every plan is a real Playwright test, run on your machine. Your site, your plans and your secrets stay there.
- **Read a clear report.** One line per plan, one column per browser and device, "Passed" or "Failed", in light or dark, on a computer or a phone. Follow each step live while it runs, then send the report to a client as a PDF or a web page.

  ![An all-green report: three plans passed on Chromium and Firefox, on a computer and a Pixel 7 phone](docs/media/report.png)

- **Watch every plan as a visitor would.** Film each plan on every browser and device, played like a person: smooth scrolling, a mouse that moves, typing letter by letter, a pause for animations. Check by eye that every page shows and moves as it should, passed plans too.
- **See why a plan failed.** The step that failed, said in plain words, with a screenshot of the page at that moment, a video of the failed try and the Playwright trace.

  ![The detail of a failure: step 2, verify that "Free delivery" is visible, did not pass, with the screenshot of the page](docs/media/failure.png)

- **Test what visitors meet.** Their language, time zone, light or dark look, reduced motion and screen size; cookie banners closed whenever they show, dialogs answered, new tabs followed, downloaded files checked, embedded payment forms reached, the look of a page compared with a reference.
- **Hand over to developers.** "Export to Playwright" saves your plans as a zip of a standard Playwright project, ready for CI/CD.
- **Let an AI assistant help.** Claude Desktop, Claude Code or any MCP app can write plans, run them and read the reports; the plans, not the AI, decide what passed. It never sees a secret.
- **In five languages:** English, French, German, Spanish and Italian, for the app, the steps, the reports and the documentation. German, Spanish and Italian are machine-written and await a native review: corrections welcome.

Allgreen covers 73 % of what Playwright lets a test do, measured line by line in [docs/playwright-coverage.md](docs/playwright-coverage.md), and the rest is the roadmap.

## Honest limits

- "Safari" means WebKit driven by Playwright, and "iPhone" means emulation in a desktop browser: not the real Safari, not a real phone.
- A screenshot shows what is on the screen: a password field shows dots, but a secret typed into an ordinary field is readable in screenshots, videos and traces.
- The recorder works in Chromium at the computer size and records actions, not checks: add the checks afterwards.
- The installers are not signed yet: the first time, Windows and macOS warn before opening Allgreen ([what to do](https://gregorybruneau.github.io/allgreen/start/install/)).

## How it compares

Allgreen is a layer over Playwright, not a rival to it: every plan runs as a Playwright test and exports as Playwright code. Here it is next to the other no-code tools built on Playwright, from what each project says about itself.

|                            | **Allgreen**                                                                             | WrightTest                                                                 | Assuremind                                                                                                             | INGenious                                                                    |
| -------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| How you write a test       | **Steps picked from lists, or recorded in a browser**                                    | No code (low-code: also API and SQL steps)                                 | Plain-English steps, turned into code by an AI model                                                                   | "No Code/Low Code" IDE                                                       |
| Where it runs              | **Your computer: desktop app or command line, no account**                               | Self-hosted server (Docker Compose), with user accounts                    | Your computer, no account; an AI provider (cloud key or local Ollama) for the steps it writes, none for recorded tests | Your computer: an IDE and a command line, built in Java                      |
| Browsers                   | **Chromium, Firefox, WebKit, and the Chrome or Edge installed**                          | Chromium named as the runner; WebKit also installed; Firefox not mentioned | Chromium, Firefox, WebKit                                                                                              | Chromium by default, Chrome and Edge channels; Firefox and WebKit not stated |
| Phones and tablets         | **Every device Playwright emulates, and a computer screen size of your choice**          | Presets (iPhone 15, Pixel 7, iPad, …)                                      | Any Playwright device name (e.g. iPhone 15 Pro, Pixel 7)                                                               | Emulation options (window size, touch, mobile, user agent)                   |
| Report for a non-developer | **Yes: pass or fail per browser and device, steps as sentences, screenshots and videos** | ? (step results, screenshots, traces, a dashboard)                         | ? (in its Studio: pass or fail, steps, screenshots, videos, visual diffs, Lighthouse metrics)                          | ? (HTML and Extent reports, Playwright traces, videos)                       |
| Export as Playwright code  | **Yes: a zip from the app, or `allgreen export`**                                        | Yes: `.spec.ts`, or a Playwright project as a zip                          | ? (it generates Playwright code; export not stated)                                                                    | ? (it runs on Playwright for Java; export not stated)                        |
| Drivable by an AI (MCP)    | **Yes**                                                                                  | Yes (local MCP server)                                                     | ? (it uses Playwright MCP to see the page; no MCP server for other apps described)                                     | Yes (MCP server)                                                             |
| Languages of the interface | **English, French, German, Spanish, Italian**                                            | English and Russian, others as language packs                              | ?                                                                                                                      | ?                                                                            |
| License                    | **MIT**                                                                                  | Source-available (WrightTest Source-Available License v1.0)                | Apache-2.0 (npm package)                                                                                               | MIT                                                                          |

"?" means the project's own pages did not say, not that the answer is no. Checked on 2026-12-01; sources, and where the others are ahead, in [Allgreen and other no-code tools](https://gregorybruneau.github.io/allgreen/help/compare/).

## Learn more

The [documentation](https://gregorybruneau.github.io/allgreen/) has everything else, in five languages:

- [Install](https://gregorybruneau.github.io/allgreen/start/install/) and [your first project](https://gregorybruneau.github.io/allgreen/start/first-project/)
- [Steps](https://gregorybruneau.github.io/allgreen/write/steps/), [elements](https://gregorybruneau.github.io/allgreen/write/elements/) and [checks](https://gregorybruneau.github.io/allgreen/write/checks/)
- [Command line](https://gregorybruneau.github.io/allgreen/reference/cli/) and [project settings](https://gregorybruneau.github.io/allgreen/reference/project-settings/)
- [Connect an AI](https://gregorybruneau.github.io/allgreen/ai/overview/) and [what the AI sees](https://gregorybruneau.github.io/allgreen/ai/what-the-ai-sees/)
- [Security](https://gregorybruneau.github.io/allgreen/security/overview/) and [secrets](https://gregorybruneau.github.io/allgreen/security/secrets/)
- [Export for developers and CI](https://gregorybruneau.github.io/allgreen/teams/export-ci/)

## Contributing

Setup, checks and conventions are in [CONTRIBUTING.md](CONTRIBUTING.md). Found a problem? [Open an issue](https://github.com/gregorybruneau/allgreen/issues).

## License

MIT
