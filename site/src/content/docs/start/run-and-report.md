---
title: Run and read the report
description: Run one plan or all of them, then read the results and understand a failure.
sidebar:
  order: 5
---

When you run a plan, Allgreen opens real browsers on your computer and does each step, on each browser and device of the project. Then it shows a report in plain words.

## Run your plans

- **One plan**: in the editor, choose **Run this plan**. Or, on the **Plans** page, use the run button on the plan's row.
- **All plans**: on the **Plans** page, choose **Run all**.

The report opens at once and updates by itself while the plans run. To stop early, choose **Stop the run**.

:::note
If the project has a sign-in plan, it always runs first, so the other plans start signed in.
:::

### Run differently

In the editor, **Run differently…** offers two more ways to run a plan:

- **Repeat it**, from 2 to 10 times: to see whether it always passes, or only sometimes.
- **Watch it in a browser window**: on one browser and device, slowed down, so you can see what happens. Tick **Step by step** to have it stop before each step until you choose **Continue** (or **Play all**).

## The results

![An all-green report](../../../assets/screens/en/report-pass.png)

At the top, the report sums it up:

- **All green**: every plan passed on every browser and device.
- Otherwise, how many plans failed, or were not run.

Below, the grid has one row per plan and one column per browser and device (for example Chromium · Computer, WebKit · iPhone 15). Each box shows a status:

| Status | What it means |
| --- | --- |
| **Passed** | Every step worked. |
| **Failed** | A step did not work. Open the box to see why. |
| **Passed, unstable** | It failed once, then passed on a new try. It works, but not reliably. |
| **Not run** | The plan did not run, for example because the run was stopped, or the sign-in plan failed. |
| **N/A** | Does not apply: Firefox does not emulate phones. |

:::tip[Unstable plans]
"Passed, unstable" often means the site was slow, or a step points at an element too loosely. Run the plan with **Repeat it** to see how often it fails.
:::

Every run is kept. Open **Runs** in the menu to see past runs, the most recent first.

## Understand a failure

Choose a **Failed** box in the grid. Its detail opens.

![A failed run with its explanation](../../../assets/screens/en/report-fail.png)

It names **the step that failed**, as a sentence, and says **why**, in one sentence. It also shows a screenshot of the page at that moment, a video of the failed try and the trace. From there, **Edit step 3** takes you straight to the step in the editor, and **Run this plan again** runs it once more.

[Understand a failure](/allgreen/run/understand-a-failure/) explains each part, and what to do about the most common failures.

## Screenshots in the report

A **Take a screenshot** step takes a picture of the page at that point of the plan. The report shows them under **Screenshots and files downloaded**, grouped by plan, with one picture for each browser and device. Side by side, they make it easy to spot a page that looks wrong on one of them.

Files that a plan downloads (with a click that **Downloads a file**) are listed there too, and kept in the run's folder.

## When a run cannot start

Allgreen tells you why, in plain words, with a link to fix it. For example:

- A secret has no value yet: give it one on the **Secrets** page.
- A browser is missing: get it from the **Browsers** page (or run `npx allgreen install-browsers`).
- The site cannot be reached: check that it is running, and check the **Site address** in **Project settings**.
