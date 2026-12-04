---
title: Security and privacy at a glance
description: What Allgreen keeps on your computer, what leaves it and when. No account, no tracking.
sidebar:
  order: 1
---

Allgreen works on your computer. There is no Allgreen account, no Allgreen server and no cloud. Your plans, your secrets and your reports stay with you.

## What stays on your computer

- **Your plans and project settings:** files in the `allgreen/` folder of your project.
- **Your secrets:** in your computer's keychain with the desktop app, or in a private file of your project with the command line. See [Secrets](/allgreen/security/secrets/).
- **Your runs:** reports, screenshots, videos and traces. With the desktop app, they are kept in the app's data folder; with the command line, in `.allgreen/runs/` in your project folder.
- **The app itself:** its window talks only to its own local server, on your computer. See [The local server](/allgreen/security/local-server/).

## What leaves your computer, and when

Only four things reach the internet, and only when you use them:

1. **The site you test.** When a plan runs, or when you record in the browser, a real browser visits your site, as you would. It also loads whatever your site loads from elsewhere (fonts, maps, payment forms…).
2. **Browser downloads.** When you install the browsers (the **Browsers** page in the app, or `allgreen install-browsers`), Playwright downloads Chromium, Firefox, WebKit and the tool that records videos. With the command line, `npx allgreen` also downloads Allgreen from npm.
3. **The AI, if you connect one.** What the AI reads (plans, results, screenshots) goes to its provider. Nothing goes there unless you connect an AI. See [What the AI sees](/allgreen/ai/what-the-ai-sees/).
4. **A check for a new version, in the desktop app.** When you open it, the app asks GitHub which version of Allgreen is the latest, and says so if it is newer than yours. It sends nothing about you or your projects.

A link you click in Allgreen, such as one to this documentation, opens in your usual browser.

## No tracking

:::note
Allgreen has no telemetry, no analytics and no crash reporting. Apart from the desktop app's check for a new version when you open it, it asks nothing of anyone. The app's icons and interface are part of the app: nothing is fetched to show a page.
:::

## The trust boundaries

- **The local server** answers only the app's own pages, on this computer. See [The local server](/allgreen/security/local-server/).
- **Secrets** never appear in plans, reports or messages. See [Secrets](/allgreen/security/secrets/).
- **The AI** reaches only the projects you gave it, and never reads a secret's value. See [What the AI sees](/allgreen/ai/what-the-ai-sees/).

Found a problem? See [Report a security problem](/allgreen/security/report-a-problem/).
