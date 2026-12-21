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

To read it, see [Run and read the report](/allgreen/start/run-and-report/#the-results) and [Understand a failure](/allgreen/run/understand-a-failure/).

From the command line, `allgreen run` does the same: see the [command line reference](/allgreen/reference/cli/).

To send the result of a run to someone, see [Share a report](/allgreen/run/share-a-report/).

![The menu next to Run all: a screenshot at each step, or film each plan](../../../assets/screens/en/run-all-menu.png)

## Run options…

In the plan editor, **Run options…** offers four other ways to run the open plan, and to keep its network even when it passes.

![The Run options window, filming chosen, Show the pointer ticked](../../../assets/screens/en/run-options.png)

### Watch it in a browser window

Choose **Watch it in a browser window**, then a **Browser** and a **Device**. The plan runs in a window you can see, slowed down, on that one browser and device, with no new try. Useful to understand what a plan really does.

Turn on **Step by step** to stop before each step. The report shows the step about to run; click **Continue** to play it, or **Play all** to let the rest go. The browser window waits for you as long as you like.

### Repeat it

Choose **Repeat it** and **How many times** (from 2 to 10). The plan runs that many times on every browser and device, with no new try, so you see whether it always passes or only sometimes.

### A screenshot at each step

Choose **For a report to send: a screenshot at each step**. The plan runs on every browser and device, a little slower, with a screenshot after every step. For every plan at once, open the menu next to **Run all** on the **Plans** page. See [Share a report](/allgreen/run/share-a-report/).

### Film each plan, played like a person

For movement (animations, hover effects, scrolling), film. For the detail of a still page, prefer a screenshot at each step: a video is compressed, a screenshot stays sharper.

Choose **Film it, played like a person** to watch, afterwards, that everything shows and moves as it should. The plan runs on every browser and device, played like a person: the page scrolls smoothly to each element, the mouse moves to it, text is typed letter by letter, and each step ends with a pause so animations can finish. It is slower, and makes no new try. For every plan at once, open the menu next to **Run all** on the **Plans** page and choose **Film each plan, played like a person** (the pointer is then shown).

**Show the pointer**, ticked by default, draws a dot that follows the mouse and swells at each click. On a phone or tablet, it is a finger. It never appears in screenshots or look checks.

The report gets a **Videos** part: each plan on each browser and device, passed ones too, at the size of the screen. Videos are smoother with Chromium; with Firefox and WebKit, a quick movement may look jerky. They are watched in Allgreen, on the page of the run: the exported report does not contain them. **Download the video** keeps a copy to send.

What is typed shows on the videos, letter by letter: a password field shows dots, but a secret typed into an ordinary field is readable. See [How secrets are kept](/allgreen/security/secrets/).

If the project has **Reduce motion** on, the videos will not show the animations; Allgreen says so when the run starts.

![The Videos part of a report: one player per browser and device](../../../assets/screens/en/videos.png)

### The network of each plan

A plan that fails always keeps its network: every request the page sent and every answer it got, with their content and timing, in a `.har` file. In the failure's detail, **Download the network file (.har)** sits beside the trace, ready to attach to a ticket for the developers, even for a failure you cannot make happen again.

Tick **Keep the network of passed plans too (.har file)** to keep it for every plan, to compare a failure with a run that works. It works with every way of running above: film a plan and keep its network, and a ticket gets both. For every plan at once, the same box is in the menu next to **Run all** on the **Plans** page: tick it, then choose **Run all** or a way in the menu.

The report's **Network files** part lists every file: one **Download the network file** per plan, browser and device. A browser's developer tools open it (in Chrome, Firefox or Edge, the **Network** tab, then import), and so do most ticket and support tools. A page full of photos weighs about 7 MB per visit, so a plan can make a file of a few tens of MB; the **Runs** page shows what each run takes, and deletes the old ones. In the desktop app, every download (a video, a network file) goes to your Downloads folder, and a message offers **Show in its folder**.

:::caution[A network file contains what was sent]
The file holds everything the page sent and received, including what was typed in a form, passwords too, and the session cookies. Share it only with someone you trust. See [How secrets are kept](/allgreen/security/secrets/).
:::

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

To check a fix, use **Run options…**, then **Repeat it**, 10 times.

## History of runs

The **Runs** page lists every run, the most recent first: **All green**, **Failed**, **Running** or **Interrupted** (a run stopped before the end, for example because Allgreen was closed). Click a run to open its report.

![The Runs page: the space used, then each run with what it takes on disk and its bin](../../../assets/screens/en/runs-list.png)

The Plans page also shows, for each plan, when it last passed or failed.

Each run is kept with its screenshots, videos and downloaded files. The **Runs** page shows what each one takes on disk: delete the ones you no longer need with the bin next to them. In the desktop app, **Open the folder** shows them in your file manager, one folder per run. With the command line, runs are kept in `.allgreen/runs/` in your project folder: delete old run folders to free space. See [where files are kept](/allgreen/help/faq/#where-are-my-files-kept).

For the Playwright settings behind these, see [For developers](/allgreen/teams/for-developers/#settings-in-playwright).
