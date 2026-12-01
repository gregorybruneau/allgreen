---
title: Allgreen and other no-code tools
description: Allgreen is a layer over Playwright, not a rival to it. How it compares with the other no-code tools built on Playwright, from what each project says about itself.
sidebar:
  order: 2
---

**Allgreen is not an alternative to Playwright: it is built on it.** Every plan runs as a real Playwright test, in Playwright's browsers, and exports as plain Playwright code. If you already write Playwright tests, Allgreen does not replace them; it lets the people around you write and read tests too.

So the fair comparison is with the other tools that put a no-code layer over Playwright. Each line below comes from the project's own pages; a "?" means those pages did not say, not that the answer is no.

## Side by side

<div class="compare">

| | Allgreen | WrightTest | Assuremind | INGenious |
| --- | --- | --- | --- | --- |
| How you write a test | Steps picked from lists, or recorded in a browser | No code (low-code: also API and SQL steps) | Plain-English steps, turned into code by an AI model | "No Code/Low Code" IDE |
| Where it runs | Your computer: desktop app or command line, no account | Self-hosted server (Docker Compose), with user accounts | Your computer, no account; an AI provider (cloud key or local Ollama) for the steps it writes, none for recorded tests | Your computer: an IDE and a command line, built in Java |
| Browsers | Chromium, Firefox, WebKit, and the Chrome or Edge installed on the computer | Chromium named as the runner; WebKit also installed; Firefox not mentioned | Chromium, Firefox, WebKit | Chromium by default, Chrome and Edge channels; Firefox and WebKit not stated |
| Phones and tablets | Every device Playwright emulates, and a computer screen size of your choice | Presets (iPhone 15, Pixel 7, iPad, …) | Any Playwright device name (e.g. iPhone 15 Pro, Pixel 7) | Emulation options (window size, touch, mobile, user agent) |
| Report for a non-developer | Yes: pass or fail per browser and device, steps as sentences, screenshots and videos | ? (step results, screenshots, traces, a dashboard) | ? (in its Studio: pass or fail, steps, screenshots, videos, visual diffs, Lighthouse metrics) | ? (HTML and Extent reports, Playwright traces, videos) |
| Export as Playwright code | Yes: a zip from the app, or `allgreen export` | Yes: `.spec.ts`, or a Playwright project as a zip | ? (it generates Playwright code; export not stated) | ? (it runs on Playwright for Java; export not stated) |
| Drivable by an AI (MCP) | Yes | Yes (local MCP server) | ? (it uses Playwright MCP to see the page; no MCP server for other apps described) | Yes (MCP server) |
| Languages of the interface | English, French, German, Spanish, Italian | English and Russian, others as language packs | ? | ? |
| License | MIT | Source-available (WrightTest Source-Available License v1.0) | Apache-2.0 (npm package) | MIT |

</div>

Checked on 2026-12-01, from these sources:

- WrightTest: [README](https://github.com/AlexFilippov-it/wrighttest), [user guide](https://github.com/AlexFilippov-it/wrighttest/blob/main/docs/user-guide.md) and [LICENSE](https://github.com/AlexFilippov-it/wrighttest/blob/main/LICENSE).
- Assuremind: [website](https://assuremind.in/), [documentation](https://assuremind.in/documentation) and the [npm package](https://www.npmjs.com/package/assuremind) (license).
- INGenious: [README](https://github.com/ing-bank/INGenious), [browser configuration](https://ing-bank.github.io/ingenious-doc/browsertesting/config/), [reporting](https://ing-bank.github.io/ingenious-doc/hiddengems/playwrightreporting/), [MCP server](https://ing-bank.github.io/ingenious-doc/ai/mcpserver/).

Projects change quickly. If a line is out of date, please [tell us](/allgreen/help/faq/#reporting-a-problem).

## Where the others are ahead

- **A shared server for a team**: WrightTest runs on a server with user accounts and a dashboard. Allgreen runs on each person's computer; a team shares plans through the project folder (for example in Git).
- **Writing from a sentence**: Assuremind turns a plain-English description into a test with an AI model. In Allgreen you pick each step, or [ask a connected AI](/allgreen/ai/overview/) to write the plan for you.
- **More emulation settings**: INGenious names Chrome and Edge channels and emulation options such as touch and the user agent. Allgreen also runs in the real Chrome or Edge and sets the language, time zone, dark mode and computer screen size (see [Project settings](/allgreen/reference/project-settings/)), but it has fewer emulation options and cannot set a location yet (see [Playwright coverage](/allgreen/reference/playwright-coverage/)).

## Honest limits of Allgreen

- "Safari" means WebKit driven by Playwright, not the real Safari.
- "iPhone" means emulation in a desktop browser (screen size, touch, user agent), not a real phone.
- The recorder works in Chromium at the Desktop size, records actions but not checks, and can miss a very fast action right after a page loads.
- Allgreen does not yet cover everything Playwright can do: [Playwright coverage](/allgreen/reference/playwright-coverage/) lists what is covered and what comes next.
