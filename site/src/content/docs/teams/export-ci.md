---
title: Export for continuous integration
description: Turn your plans into a standard Playwright project that a developer can run on every change of the site.
sidebar:
  order: 1
---

Your team may want your plans to run by themselves each time the site changes, on a server, as part of "continuous integration" (CI). Allgreen does not run there itself. Instead, it **exports** your plans as a standard Playwright project, which any developer and any CI service knows how to run.

## Export your plans

On the **Plans** page, choose **Export to Playwright**. In **Save the zip in**, give a folder (Downloads, for example), or use **Choose a folder…** in the desktop app, then **Export**. Allgreen saves one zip there, named after your project (`demo-shop-playwright.zip`), and never over another file. In the desktop app, **Show in its folder** opens it.

You can also export from the command line. In your project folder (the one that holds `allgreen/`), run:

```sh
npx allgreen export playwright-tests
```

This writes every plan to a new folder called `playwright-tests`. The folder must be new or empty.

To export only some plans, name them (the plan's file name, without `.json`):

```sh
npx allgreen export playwright-tests checkout add-to-cart
```

The sign-in plan is always exported too. The step names in the tests are in English; add `--lang fr` (or `de`, `es`, `it`) for another language. See the [command line reference](/allgreen/reference/cli/#allgreen-export).

## What the export contains

| File or folder | What it is |
| --- | --- |
| `playwright.config.ts` | The project settings: site address, browsers and devices, new tries, patience, stop after failures, site password. |
| `tests/` | One test file per plan, each step named with its sentence. Banners to close and page errors from **Banners and surprises** are included. |
| `files/` | The files your plans upload, if any. |
| `references/` | The reference images of your "looks the same" checks, if any. |
| `README.md` | How to install and run the tests, and which secrets to set. |
| `.gitignore` | Leaves Playwright's results out of Git. |

Secret **values** are never exported. Each secret becomes a setting the developer gives when running the tests: the secret `PASSWORD` becomes the environment variable `ALLGREEN_PASSWORD`. The exported `README.md` lists them.

## How a developer runs it

Hand the folder to a developer. They need Node, then:

```sh
npm i -D @playwright/test@1.65.1
npx playwright install
npx playwright test
```

In CI, they set the `ALLGREEN_…` variables as the service's secrets, and add these commands to the pipeline.

:::note
"Looks the same" checks compare with reference images made on one kind of system. On a system with none yet (a Linux CI server, say), the developer creates them once with `npx playwright test --update-snapshots`, then keeps them.
:::

:::caution
Playwright keeps a trace when a test fails, and it may record typed values, secrets included. Treat the CI results like the secrets themselves.
:::

## Why JUnit and HTML reports are left to the export

Allgreen's own report is written for people: plain words, one line per plan, screenshots. CI tools want other formats, such as JUnit files or Playwright's HTML report. Playwright already makes those very well, and the exported project is plain Playwright: the developer picks the format they need, for example `npx playwright test --reporter=junit`. Allgreen keeps its own report simple instead of copying them.

## After the export

The export is a copy. If you change a plan in Allgreen, export again into a new folder and replace the old tests. Changes a developer makes to the exported files do not come back into Allgreen.

:::note[Under the hood]
The export is a standard Playwright Test project: a [configuration](https://playwright.dev/docs/test-configuration) with one [project](https://playwright.dev/docs/test-projects) per browser and device, one test per plan, one [`test.step`](https://playwright.dev/docs/api/class-test#test-step) per step. Playwright's guide to [continuous integration](https://playwright.dev/docs/ci) explains how to run it on a CI service, and its [reporters](https://playwright.dev/docs/test-reporters) give JUnit or HTML results.
:::
