---
title: Record, or point and click
description: Create steps by clicking through your site, or fill in a step's element by clicking it in the page.
sidebar:
  order: 3
---

You do not have to type every step and every element yourself. Allgreen has two ways to build them by clicking on your site:

- **Record in browser**: do the whole journey yourself, and your clicks and typing become steps.
- **Choose in the page**: for one step, click the element in the page, and Allgreen fills in how to recognize it.

## Record a journey

1. Open a plan in the editor (a new one, or one you want to continue).
2. Choose **Record in browser**. A browser window opens on your site, at the page where the plan last went (its last **Go to a page** step), or at the home page.
3. Do your journey in that window: click, type, choose in lists, tick boxes.
4. Each action shows in the editor under **Steps so far**, as a sentence, as you go.
5. When you are done, choose **Finish** in the editor, or simply close the window.

The steps are added at the end of the plan, **not saved yet**. Read them, fix what needs fixing, then add your checks and choose **Save**.

:::caution[Add the checks yourself]
Recording only creates **actions**, never checks. A plan without checks only proves that the clicks worked. After recording, add at least one check, such as "the confirmation message is shown" (see [Checks](/allgreen/write/checks/)).
:::

## What becomes a step

| You do this in the window | It becomes |
| --- | --- |
| Click (single, double or right click) | **Click** |
| A click that opens a new tab | **Click**, with **Opens a new tab (the next steps happen there)** |
| A click that downloads a file | **Click**, with **Downloads a file** |
| Type in a field | **Fill in a field** |
| Choose in a drop-down list | **Choose in a list** |
| Tick or untick a box, pick a radio button | **Tick or untick** |
| Press a key (Enter, Tab, Escape…) | **Press a key** |
| Go to another page of the site by its address | **Go to a page** |
| Choose a file the project already has | **Upload a file** |

Each element is recognized the way a person would describe it, for example: Click the "Add to cart" button.

### Passwords become secrets

Text typed in a password field is never written in the plan. Allgreen keeps it as a [secret](/allgreen/write/steps/#use-a-secret), named after the field (for example `PASSWORD`), and the step uses that secret. At the end, the editor lists the secrets it created. You can change their values on the **Secrets** page.

## Start signed in

If the project has a sign-in plan (set in **Project settings**), the window opens already signed in, with the session of the last run that signed in. The editor says so: "Signed in with the session of the run of…".

If no run has signed in yet, it says "No session: start a run first to begin signed in." Run your plans once, then record again.

## Tabs

A plan follows one tab at a time: the first one, and a tab that a click opened. When you go back to the first tab and act there, Allgreen adds a **Go back to the first tab** step for you.

What you do in any other tab is not added.

## What is not added, and why

Some actions cannot become a step. They are listed under **Not added**, with the reason:

- **File upload** of a file the project does not have yet: add this step by hand, to choose the file. It is then kept in the project.
- **Click with another mouse button**, or with a key held down (Ctrl, Shift…): not supported.
- **Element with no visible name**: Allgreen cannot describe it in a way that lasts. Add this step by hand, and see [Find the right element](/allgreen/write/elements/), or use [Choose in the page](#choose-in-the-page).
- **Done in a tab the plan does not follow**: only the first tab and one a click opened are.
- **Page of another site**: a plan stays on the project's site. Sign-ins through another site (a payment page, "Sign in with…") cannot be recorded.
- **Action not supported**: add this step by hand.

## Limits

- The window is Chromium, at the size of a computer screen. The plan still runs on every browser and device of the project.
- One recording at a time.
- Right after a page loads, a very fast action can be missed without being listed. If a step is missing, add it by hand.

## Choose in the page

When you write a step by hand, Allgreen can fill in its element for you:

1. In the step, under **The element**, choose **Choose in the page**.
2. A browser window opens on the page the step acts on (the page of the last **Go to a page** step before it).
3. Click the element in that window. Allgreen closes the window and fills in the fields of **Recognize it by** for you.

Choose **Cancel** to give up.

The first click in that window picks the element. An element that only shows after other clicks (an open menu, a filled form) is easier to describe yourself. If Allgreen says it cannot name this element yet, describe it yourself: [Find the right element](/allgreen/write/elements/) explains every way.

:::note[Under the hood]
**Record in browser** runs Playwright's own recorder, the one behind [codegen](https://playwright.dev/docs/codegen), and turns each action it reports into a step instead of code. **Choose in the page** uses [`page.pickLocator`](https://playwright.dev/docs/api/class-page#page-pick-locator): Playwright picks the most robust [locator](https://playwright.dev/docs/locators) for the element you click, and Allgreen turns it into the fields of **Recognize it by**.
:::
