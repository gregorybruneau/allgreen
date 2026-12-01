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
node dist/cli/main.js demo               # `node dist/cli/main.js` is the `allgreen` command of the docs
```

## What it does

- **Write test plans without code.** A plan is a list of steps in plain words: go to a page, click the "Shop" link, fill the "Email" field, check that "1 item" is visible. You pick each step from lists, point at an element in the page, or record your clicks; Allgreen shows each step back as a sentence.

  ![The plan editor: each step has a sentence, a "What to do" menu and the element it acts on](docs/media/editor.png)

- **Run them on several browsers and devices.** Chromium, Firefox and WebKit, the real Chrome or Edge, on a computer and on emulated phones and tablets: every plan is a real Playwright test, run on your machine. Your site, your plans and your secrets stay there.
- **Read a clear report.** One line per plan, one column per browser and device, "Passed" or "Failed", in light or dark, on a computer or a phone.

  ![An all-green report: three plans passed on Chromium and Firefox, on a computer and a Pixel 7 phone](docs/media/report.png)

- **See why a plan failed.** The step that failed, said in plain words, with a screenshot of the page at that moment, a video of the failed try and the Playwright trace.

  ![The detail of a failure: step 2, verify that "Free delivery" is visible, did not pass, with the screenshot of the page](docs/media/failure.png)

- **Test what visitors meet.** Their language, time zone, light or dark look, reduced motion and screen size; cookie banners closed whenever they show, dialogs answered, new tabs followed, downloaded files checked, embedded payment forms reached, the look of a page compared with a reference.
- **Hand over to developers.** "Export to Playwright" saves your plans as a zip of a standard Playwright project, ready for CI.
- **Let an AI assistant help.** Claude Desktop, Claude Code or any MCP app can write plans, run them and read the reports; the plans, not the AI, decide what passed. It never sees a secret.
- **In five languages:** English, French, German, Spanish and Italian, for the app, the steps, the reports and the documentation. German, Spanish and Italian are machine-written and await a native review: corrections welcome.

Allgreen covers 73 % of what Playwright lets a test do, measured line by line in [docs/playwright-coverage.md](docs/playwright-coverage.md), and the rest is the roadmap.

## Honest limits

- "Safari" means WebKit driven by Playwright, and "iPhone" means emulation in a desktop browser: not the real Safari, not a real phone.
- A screenshot shows what is on the screen: a password field shows dots, but a secret typed into an ordinary field is readable in screenshots, videos and traces.
- The recorder works in Chromium at the computer size and records actions, not checks: add the checks afterwards.
- No release is published yet, on npm or as an installer: build it from a clone (above).

## Learn more

The [documentation](https://gregorybruneau.github.io/allgreen/) has everything else, in five languages:

- [Install](https://gregorybruneau.github.io/allgreen/start/install/) and [your first project](https://gregorybruneau.github.io/allgreen/start/first-project/)
- [Steps](https://gregorybruneau.github.io/allgreen/write/steps/), [elements](https://gregorybruneau.github.io/allgreen/write/elements/) and [checks](https://gregorybruneau.github.io/allgreen/write/checks/)
- [Command line](https://gregorybruneau.github.io/allgreen/reference/cli/) and [project settings](https://gregorybruneau.github.io/allgreen/reference/project-settings/)
- [Connect an AI](https://gregorybruneau.github.io/allgreen/ai/overview/) and [what the AI sees](https://gregorybruneau.github.io/allgreen/ai/what-the-ai-sees/)
- [Security](https://gregorybruneau.github.io/allgreen/security/overview/) and [secrets](https://gregorybruneau.github.io/allgreen/security/secrets/)
- [Export for developers and CI](https://gregorybruneau.github.io/allgreen/teams/export-ci/)
- [Allgreen and other no-code tools](https://gregorybruneau.github.io/allgreen/help/compare/), compared honestly

## Contributing

Setup, checks and conventions are in [CONTRIBUTING.md](CONTRIBUTING.md). Found a problem? [Open an issue](https://github.com/gregorybruneau/allgreen/issues).

## License

MIT
