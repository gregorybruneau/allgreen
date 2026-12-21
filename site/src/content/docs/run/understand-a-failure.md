---
title: Understand a failure
description: Read a failed result, find what went wrong, and fix the plan or report the bug.
sidebar:
  order: 2
---

A failed plan is good news half the time: it found a bug. The other half, the site changed and the plan must follow. The report gives you what you need to tell which.

## Open the failed result

In the report's grid, choose a **Failed** box. Its detail opens.

![The detail of a failed plan](../../../assets/screens/en/report-fail.png)

From top to bottom, you see:

- **The step that failed**, as a sentence: for example, Step 3: Verify that "Free delivery" is visible.
- **Why**, in one sentence: for example, "Free delivery" is not shown on the page. Every sentence is listed in [Failure messages](/allgreen/reference/failures/).
- **The page when the step failed**: a screenshot of the page at that moment. Click it to see it larger. Start here: most failures are obvious on the picture.
- **Video of the failed try**: what the browser did, up to the failure. Useful when the page changed quickly (a message that showed and went away). **Download the video** keeps a copy.
- **First lines of the error**: Playwright's own message, for a developer.
- **The trace**: a full recording of the run. **Open the trace** replays it step by step, with the page, the clicks and the network at each moment. **Download the trace** saves it, to send to a developer.
- **The network file**, if the run recorded the network (see [Run options](/allgreen/run/running/#also-record-the-network)): **Download the network file** in the report's **Network files** part, to attach to a ticket for a developer.

A box that says **Passed, unstable** failed once, then passed on a new try: see [flaky results](/allgreen/run/running/#flaky-results).

:::caution[The trace contains what was typed]
The trace holds everything typed during the run, passwords included. Share it only with someone you trust. Screenshots and videos also show what was on screen: a password field shows dots, but a secret typed into an ordinary field is readable.
:::

## Bug, or out-of-date plan?

Look at the screenshot and ask: is the site wrong, or is the plan wrong?

- **The site is wrong** (a missing button, a wrong price, an error page): you found a bug. Send the step's sentence and the screenshot to whoever fixes the site.
- **The plan is out of date** (a button renamed, a page moved): fix the step. **Edit step 3** (with the step's number) opens it straight in the editor.
- **The page was not ready yet** (the screenshot shows a loading spinner): raise **Patience** in **Project settings**, or add a **Wait until…** step before it.

Then run it again: **Run this plan again** from the detail, or **Run the failed plans again** at the top of the report to run every failed plan once more.

## The most common failures

| What the detail says | What it usually means | What to do |
| --- | --- | --- |
| No element matches: check its text or its kind of element on the page. | The text changed, it is spelled differently, or the element is of another kind (a link, not a button). | Compare the step with the screenshot. Try **Choose in the page** to describe it [by clicking it](/allgreen/write/recording/#choose-in-the-page). It may also be in an [embedded frame](/allgreen/write/elements/#where-is-it-embedded-frames). |
| 3 elements match: say which one (its position, or the area it is in). | Several elements fit, and Allgreen will not guess. | Narrow it: see [When several elements match](/allgreen/write/elements/#when-several-elements-match). |
| "Order confirmed" is not shown on the page. | A check failed: the page is not in the state you expected. | If the screenshot shows the right page, the text may differ. If not, it is likely a bug. |
| The look changed: 4.2% of the area differs. | A [look check](/allgreen/write/looks/) found a difference with its reference. | Compare the pictures. **Accept the new look** if the change is wanted. |
| The site cannot be reached at https://…: check that it is running and the address is right. | The browser could not open the site. | Start the site, and check the **Site address** in **Project settings**. |
| The step took too long and was stopped. | A page never finished loading, or the plan ran out of time. | Check the site's speed. Raise **Patience**. Avoid long **Wait a moment** steps. |
| The page had an error: "…". | **Fail when the page has an error** is on, and the page's code had an error. | Show it to a developer (see [Banners and surprises](/allgreen/run/surprises/)). |

[Failure messages](/allgreen/reference/failures/) lists every message, with what to do.

## When a plan fails on one browser only

A plan can pass on Chromium and fail on WebKit, or pass on the computer and fail on a phone. Compare the screenshots of the two boxes:

- On a phone, a menu is often hidden behind a "☰" button, and a button may be lower on the page.
- A difference between browsers can be a real bug for the people using that browser.

To see it happen, use **Run options…**, then **Watch it in a browser window** on that browser and device, with **Step by step** (see [Running your plans](/allgreen/run/running/#watch-it-in-a-browser-window)).

:::note[Under the hood]
Each failed try keeps Playwright's [screenshot](https://playwright.dev/docs/api/class-testoptions#test-options-screenshot), [video](https://playwright.dev/docs/api/class-testoptions#test-options-video) and [trace](https://playwright.dev/docs/api/class-testoptions#test-options-trace) of the failure (see [Screenshots](https://playwright.dev/docs/screenshots), [Videos](https://playwright.dev/docs/videos)). **Open the trace** opens Playwright's [Trace Viewer](https://playwright.dev/docs/trace-viewer). The step that failed is found from the [`test.step`](https://playwright.dev/docs/api/class-test#test-step) it happened in, and "Passed, unstable" is Playwright's flaky status after [retries](https://playwright.dev/docs/test-retries).
:::
