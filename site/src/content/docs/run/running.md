---
title: Running your plans
description: Choose browsers and devices, run all plans or one, watch a run, repeat a plan, and read the history of runs.
sidebar:
  order: 1
---

A run plays your plans in real browsers, on your computer, and gives you a report in plain words.

## Browsers and devices

In **Project settings**, under **Browsers and devices**, choose:

- **Browsers**: Chromium (the engine of Chrome and Edge), Firefox and WebKit (the engine Safari is built on). Choose at least one.
- **Devices**: **Computer** (a desktop window) and any phone or tablet Playwright knows, such as iPhone 15 or Pixel 7. Choose at least one.

Every plan runs on **every browser with every device**. Three browsers and two devices make six results per plan.

:::note
Phones and tablets are **emulated**: Allgreen gives the browser the phone's screen size, touch and identity. It is close to a real phone, but it is not one. Likewise, WebKit is not the real Safari. Firefox cannot emulate phones: those results show **N/A**.
:::

## Run all plans, or one

- **All of them:** on the **Plans** page, click **Run all**.
- **One of them:** on the **Plans** page, click the run button on its row. Or open the plan and click **Run this plan**.

If the project has a sign-in plan, it always runs first, even when you run only one plan (see [Secrets and signing in](/allgreen/write/sign-in-and-secrets/)).

The report opens and updates by itself while the plans run. You can **Stop the run** at any time. Only one run goes at a time.

While it runs, a bar shows how many results are in, and the **Log** below it shows the latest steps as they start, then each plan passing or failing on each browser and device. Each step shows how long it took once it has ended.

![A report where every plan passed](../../../assets/screens/en/report-pass.png)

The report has one line per plan and one column per browser and device. Each result says **Passed**, **Failed**, **Passed, unstable**, **Not run** or **N/A**. Click a failed result to see the step that failed, a screenshot of the page at that moment, the video of the failed try and the trace (for a developer). From there you can **Run this plan again**, and from the report **Run the failed plans again**. See [Understand a failure](/allgreen/run/understand-a-failure/).

From the command line, `allgreen run` does the same: see the [command line reference](/allgreen/reference/cli/).

To send the result of a run to someone, see [Share a report](/allgreen/run/share-a-report/).

## Run differently…

In the plan editor, **Run differently…** offers three other ways to run the open plan.

### Watch it in a browser window

Choose **Watch it in a browser window**, then a **Browser** and a **Device**. The plan runs in a window you can see, slowed down, on that one browser and device, with no new try. Useful to understand what a plan really does.

Turn on **Step by step** to stop before each step. The report shows the step about to run; click **Continue** to play it, or **Play all** to let the rest go. The browser window waits for you as long as you like.

### Repeat it

Choose **Repeat it** and **How many times** (from 2 to 10). The plan runs that many times on every browser and device, with no new try, so you see whether it always passes or only sometimes.

### A screenshot at each step

Choose **For a report to send: a screenshot at each step**. The plan runs on every browser and device, a little slower, with a screenshot after every step. Use it before you export a report: see [Share a report](/allgreen/run/share-a-report/).

## Running settings

In **Project settings**, under **Running**:

| Setting | What it does | Default |
| --- | --- | --- |
| **New tries after a failure** | A plan that fails is tried again this many times (0, 1 or 2). If a new try passes, the plan counts as **Passed, unstable**. | 1 |
| **Patience (seconds)** | How long a step waits for an element or a check before it fails, from 1 to 60. | Empty: 10 seconds for an action, 5 for a check |
| **Stop after this many failures** | The run stops once this many results (a plan on one browser and device) have failed. | Empty: the run goes to the end |

:::tip
Raise **Patience** if your site is slow, for example a test server. Do not add **Wait a moment** steps instead: every step already waits for the page to be ready.
:::

## What the site sees of the visitor

To test your site in another language or time zone, or in dark mode, fill **What the site sees of the visitor** in **Project settings**. For a big computer screen, or the real Google Chrome or Microsoft Edge, set **Computer screen size** or **Chromium plans run in** under **Browsers and devices**. They apply to every plan. See [What the site sees of the visitor](/allgreen/reference/project-settings/#what-the-site-sees-of-the-visitor).

## Flaky results

A plan that failed once, then passed on a new try, shows **Passed, unstable**. It works, but not reliably. The report counts them: "1 plan passed only on a second try".

Common causes:

- The site is sometimes slow. Raise **Patience**.
- A step acts too early, before the page is ready. Add **Wait until…** an element appears, before that step.
- A step names an element too loosely, and sometimes catches another one. Make it more precise.

To check a fix, use **Run differently…**, then **Repeat it**, 10 times.

## History of runs

The **Runs** page lists every run, the most recent first: **All green**, **Failed**, **Running** or **Interrupted** (a run stopped before the end, for example because Allgreen was closed). Click a run to open its report.

The Plans page also shows, for each plan, when it last passed or failed.

Each run is kept with its screenshots, videos and downloaded files. With the command line, runs are kept in `.allgreen/runs/` in your project folder: delete old run folders to free space. See [where files are kept](/allgreen/help/faq/#where-are-my-files-kept).

:::note[Under the hood]
A run is [`playwright test`](https://playwright.dev/docs/test-cli) on your computer. Each browser and device pair is a Playwright [project](https://playwright.dev/docs/test-projects#configure-projects-for-multiple-browsers), using Playwright's [browsers](https://playwright.dev/docs/browsers) and its [device emulation](https://playwright.dev/docs/emulation#devices). **New tries after a failure** is [`retries`](https://playwright.dev/docs/api/class-testconfig#test-config-retries) (see [Retries](https://playwright.dev/docs/test-retries)), **Patience** sets [`actionTimeout`](https://playwright.dev/docs/api/class-testoptions#test-options-action-timeout) and the [`expect` timeout](https://playwright.dev/docs/test-timeouts#expect-timeout), **Stop after this many failures** is [`maxFailures`](https://playwright.dev/docs/api/class-testconfig#test-config-max-failures), and **Repeat it** is [`repeatEach`](https://playwright.dev/docs/api/class-testconfig#test-config-repeat-each). **Watch it in a browser window** turns off [`headless`](https://playwright.dev/docs/api/class-testoptions#test-options-headless).
:::
