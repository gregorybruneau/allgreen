---
title: Failure messages
description: Every message a failed step can show, what it means and what to do.
sidebar:
  order: 2
---

When a plan fails, its detail names the step that failed and says why, with a screenshot of the page at that moment. Here is every message, what it means and what to do.

![The detail of a failed plan](../../../assets/screens/en/report-fail.png)

Under **First lines of the error**, the detail also shows Playwright's own message, for a developer.

## Finding the element

| Message | What it means | What to do |
| --- | --- | --- |
| No element matches: check its text or its kind of element on the page. | Allgreen found nothing that fits the element's description, within the patience time. | Compare the step with the screenshot: the text may be spelled differently, or the element may be of another kind (a link, not a button). Try **Choose in the page** to describe it by clicking it. If the element shows late, raise **Patience** or add **Wait until…**. |
| 3 elements match: say which one (its position, or the area it is in). | Several elements fit the description, and Allgreen will not guess. | Narrow it: **Which one** (1 for the first), **The last one**, **That contains the text**, or **Only look inside an area**. |
| The element's code in the page is not valid: check it, or recognize the element another way. | The element is recognized by **Its code in the page (advanced)**, and that code is not written correctly. | Fix it, or pick another way in **Recognize it by**. |

## Checks

| Message | What it means |
| --- | --- |
| "Order confirmed" is not shown on the page. | The **is shown** check: the element is not visible. |
| "Error" is still shown on the page. | The **is not shown** check: the element is still visible. |
| The page address was /cart: it does not contain /thanks. | The page address check failed. The message says where the browser really was. |
| The page title was "Cart": it does not contain "Checkout". | The page title check failed. |
| The last dialog said "Saved": it does not contain "Are you sure". | The dialog check failed. |
| No dialog showed, so none said "Are you sure". | The dialog check expected a dialog, but none showed. |
| The field holds "75002" instead of "75001". | The **Check a field** check: the value is different. |
| "Total" shows "€40": it does not contain "€42". | The **contains a text** check. |
| "Total" shows "€40" instead of "€42". | The same, with **Exactly this text**. |
| "Total" still contains "€42". | The opposite of **contains a text**. |
| 2 elements match "Product" instead of 3. | The **how many there are** check. |
| Exactly 3 elements match "Product". | The opposite of **how many there are**. |
| "Home" has its "href" attribute set to "/en" instead of "/". | The **has an attribute** check. |
| "Home" still has its "href" attribute set to "/". | The opposite of **has an attribute**. |
| "Pay" is not enabled. / "Pay" is still enabled. | **is enabled**, or its opposite. The same form is used for disabled, checked, editable, empty, in the page and on screen without scrolling. |
| "Email" does not have the focus. / "Email" still has the focus. | **has the focus**, or its opposite. |
| The check did not pass: the page is not in the expected state. | A check failed, and Allgreen could not say more. |

**What to do:** look at the screenshot. If the site is wrong, you found a bug: that is what the plan is for. If the site is right and the plan is out of date, fix the step (click **Edit step** on the failure to open it). If the page was simply not ready yet, raise **Patience**.

## Looks the same

| Message | What it means | What to do |
| --- | --- | --- |
| The look changed: 4.2% of the area differs. | The page or element does not look like its reference. | Compare **Reference**, **Obtained** and **Differences**. If the change is wanted, click **Accept the new look**. If not, it is a bug. If a small moving part caused it, add an **Area to ignore**, or make **How strict** looser. |
| The page kept changing: add the areas that change to the areas to ignore. | Allgreen could not get two identical pictures in a row: something moves (an animation, a carousel, a clock). | Add the moving parts as **Areas to ignore**. |
| The size is not the same: 1440×1200 instead of 1440×900. | The picture has another size than the reference, for example because the page got longer. | If it is expected, accept the new look. |

## Tabs, downloads and the page

| Message | What it means | What to do |
| --- | --- | --- |
| The click did not open a new tab. | The click is set to **Opens a new tab**, but none opened. | Check that the link really opens a new tab, or set **What the click does** to **Nothing more**. |
| The click did not download a file. | The click is set to **Downloads a file**, but nothing was downloaded. | Check the element, or the click's setting. |
| The file downloaded is named "report.csv", without ".pdf" in its name. | A file was downloaded, but its name does not contain what you asked for. | Fix **Its name contains**, or report the wrong file. |
| The page had an error: "…". | **Fail when the page has an error** is on, and the page's code had an error during this step. | Show the message to a developer. If the error is harmless, turn the setting off (see [Banners and surprises](/allgreen/run/surprises/)). |

## The site and time

| Message | What it means | What to do |
| --- | --- | --- |
| The site cannot be reached at https://…: check that it is running and the address is right. | The browser could not open the site. | Check that the site is running and that the **Site address** in Project settings is right. A test server on your computer must be started before the run. |
| Microsoft Edge is not installed on this computer: install it, or choose Chromium in the project settings. | **Chromium plans run in** is set to Google Chrome or Microsoft Edge, and that browser is not installed on this computer. | Install it, or set **Chromium plans run in** back to **Chromium (downloaded by Allgreen)** in Project settings (see [Browsers and devices](/allgreen/reference/project-settings/#browsers-and-devices)). |
| The step took too long and was stopped. | The step, or the whole plan, ran out of time (a page that never finished loading, for example). | Check the site's speed. Raise **Patience**. Avoid long **Wait a moment** steps. |
| The element was still shown when the time ran out. | A **Wait until…** step waited for an element to disappear, and it did not, within its time. | Give it more seconds, or check why it stays. |
| The step failed with an unexpected error (details below). | Something Allgreen does not recognize went wrong. | Read **First lines of the error**, or ask a developer. If it keeps happening, [report it](/allgreen/help/faq/#reporting-a-problem). |

## When the step is not named

"The step that failed could not be identified." means the plan failed outside its steps, for example while starting the browser. Look at **First lines of the error**.

If the plan changed since the run, the detail says the step "is no longer in it". Run the plan again to see the current result.
