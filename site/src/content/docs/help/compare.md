---
title: Allgreen and other tools
description: How Allgreen compares with other no-code Playwright tools and with Playwright's own codegen, from what each project says about itself.
sidebar:
  order: 2
---

Allgreen is not the only way to make Playwright tests without writing them by hand. Here is how it compares with the open projects closest to it, and with Playwright's own recorder. Each line comes from the project's own pages; a "?" means those pages did not say, not that the answer is no.

## The table

| Project | No code | Local, no account | Browsers / devices | Report for a non-developer | Playwright export | Drivable by an AI (MCP) | License |
| --- | --- | --- | --- | --- | --- | --- | --- |
| WrightTest | Yes | Self-hosted (Docker Compose); has user accounts | Chromium named as the runner; device presets (iPhone 15, Pixel 7, iPad, …) | ? (step results, screenshots, traces, a dashboard) | Yes (`.spec.ts` or a Playwright project `.zip`) | Yes (local stdio MCP server) | Source-available (WrightTest Source-Available License v1.0) |
| Assuremind | Yes (plain-English steps, turned into code by an AI model) | Yes ("No accounts, no cloud setup"); an AI provider is needed (cloud API key or local Ollama) | Chromium, Firefox, WebKit; device emulation (iPhone, Pixel, iPad, Galaxy) | ? (reports in its Studio; Allure HTML reports) | ? (it generates Playwright code; export not stated) | ? (it uses Playwright MCP to generate code; no MCP server stated) | Apache-2.0 |
| INGenious | "No Code/Low Code" (an IDE) | ? | Chrome and Edge channels named; others not stated; emulation options (viewport, touch, mobile, user agent) | ? (built-in HTML and Extent reports) | ? | Yes (MCP server) | MIT |
| Playwright codegen | No: it records your actions as test code | Yes (a local CLI, no account) | Chromium, Firefox, WebKit (`--browser`); device emulation (`--device`) | ? (it generates code) | Yes (JavaScript, Python, C#, Java) | ? | Apache-2.0 |
| Allgreen | Yes | Yes | Chromium, Firefox, WebKit; Desktop and Playwright's emulated devices (Firefox has no mobile emulation) | Yes (pass/fail per browser and device, steps as sentences, screenshots) | Yes (`allgreen export`) | Yes (`allgreen mcp`) | MIT |

"?" means the project's own pages did not say. Checked on 2026-11-28, from these sources:

- WrightTest: [README](https://github.com/AlexFilippov-it/wrighttest) and [LICENSE](https://github.com/AlexFilippov-it/wrighttest/blob/main/LICENSE).
- Assuremind: [npm package README](https://www.npmjs.com/package/assuremind) and [website](https://assuremind.in/).
- INGenious: [README](https://github.com/ing-bank/INGenious), [browser configuration](https://ing-bank.github.io/ingenious-doc/browsertesting/config/), [reporting](https://ing-bank.github.io/ingenious-doc/hiddengems/playwrightreporting/), [MCP server](https://ing-bank.github.io/ingenious-doc/ai/mcpserver/).
- Playwright codegen: [documentation](https://playwright.dev/docs/codegen), `npx playwright codegen --help` (Playwright 1.65.1), [license](https://github.com/microsoft/playwright/blob/main/LICENSE).

Projects change quickly. If a line is out of date, please [tell us](/allgreen/help/faq/#reporting-a-problem).

## Allgreen and Playwright's codegen

[Codegen](https://playwright.dev/docs/codegen) is the recorder that comes with Playwright: you click through your site, and it writes the test code for you. **Record in browser** in Allgreen runs the very same recorder, but turns your actions into plain-language steps instead of code.

What is different:

- **What you get**: codegen gives you code, for a developer to keep and edit. Allgreen gives you a plan of sentences you edit in menus, and can [export](/allgreen/teams/export-ci/) it as Playwright code when you want it.
- **Checks**: Allgreen's recorder records actions only; you add the checks in the editor, from a list (see [Checks](/allgreen/write/checks/)).
- **Running and reading**: codegen stops at the code; you run it with Playwright and read Playwright's report. Allgreen runs the plans on every browser and device of the project and shows a report in plain words.
- **Passwords**: Allgreen keeps what you type in a password field as a [secret](/allgreen/write/sign-in-and-secrets/), never in the plan.

What is the same: both run on your computer, need no account, and use Playwright's browsers.

## Honest limits of Allgreen

- "Safari" means WebKit driven by Playwright, not the real Safari.
- "iPhone" means emulation in a desktop browser (screen size, touch, user agent), not a real phone.
- The recorder works in Chromium at the Desktop size, records actions but not checks, and can miss a very fast action right after a page loads.
- Allgreen does not yet cover everything Playwright can do: [Playwright coverage](/allgreen/reference/playwright-coverage/) lists what is covered and what comes next.
