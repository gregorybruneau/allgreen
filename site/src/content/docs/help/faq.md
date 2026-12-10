---
title: Questions and problems
description: Answers to common problems, where Allgreen keeps your files, and how to report a problem.
sidebar:
  order: 1
---

## "Some browsers are not installed"

Allgreen runs your plans in its own copies of Chromium, Firefox and WebKit, downloaded once (about 500 MB).

- **In the desktop app:** open **Browsers** in the sidebar. If a download failed, it says why (no internet, a full disk, an antivirus blocking it…); fix that and click **Try again**.
- **With the command line:** run `npx allgreen install-browsers`. On Linux, also run `npx playwright install-deps` once, for the system libraries the browsers need.

## "The site cannot be reached"

The browser could not open your site. Check that:

- the **Site address** in **Project settings** is right, with `http://` or `https://`;
- the site is running. A site on your own computer (`http://localhost:…`) must be started before the run;
- you can open it yourself in a browser, from this computer (some test sites need a VPN).

If the site asks for a password in a browser window before showing anything, see [a site that asks for a password first](/allgreen/write/sign-in-and-secrets/#a-site-that-asks-for-a-password-first).

## "No element matches"

Allgreen did not find the element the step describes. Look at the screenshot of the failure:

- Is the element there? If not, the page may not be ready yet, or the plan went somewhere else. Check the steps before.
- Is the text the same? Spelling, capitals and spaces count when **Exact text only** is on.
- Is it the right kind? A "Buy" link is not a "Buy" button.

The easiest fix is often **Choose in the page**: click the element in the window that opens, and Allgreen fills the fields for you.

## "Several elements match"

Allgreen found more than one element and will not guess which one you mean. Say which:

- **Which one**: 1 for the first, 2 for the second;
- **The last one**;
- **That contains the text**: among several rows or cards, the one with this text;
- **Only look inside an area**: for example, the "Add to cart" button inside the "Product B" card.

## A step is too slow

A step waits for its element up to the **Patience** time (by default 10 seconds for an action and 5 for a check). If your site is slow, raise **Patience (seconds)** in **Project settings**, under **Running**.

If one step waits for something specific (a spinner that goes away, results that load), add **Wait until…** before it. Avoid **Wait a moment**: a fixed pause is either too short or wasted.

## A plan passes only sometimes

The report shows **Passed, unstable** when a plan failed, then passed on a new try. See [flaky results](/allgreen/run/running/#flaky-results). To test a fix, open the plan, click **Run options…**, choose **Repeat it** and run it 10 times.

## Windows: file paths and long folders

- When Allgreen asks for a **Folder path**, give the full path with its drive letter, such as `C:\Sites\shop`.
- Plan and file names must work on every system: no `< > : " | ? *`, no name ending with a dot or a space, and no reserved Windows names such as `CON` or `NUL`. Names that differ only by capitals (`CV.pdf` and `cv.pdf`) count as the same file.
- Windows Explorer cannot select a file whose full path is 260 characters or longer. When you show such a screenshot in its folder, Allgreen opens the folder instead. To avoid long paths, keep your projects in a short folder, such as `C:\Tests\shop`.

## Where are my files kept?

| What | Desktop app | Command line |
| --- | --- | --- |
| **Plans** | `allgreen/`, in [the project folder](/allgreen/reference/project-settings/#the-project-folder) | `allgreen/`, in [the project folder](/allgreen/reference/project-settings/#the-project-folder) |
| **Secrets** | your computer's keychain | `allgreen/secrets.local.json` |
| **Runs** (reports, screenshots, videos, traces) | the app's data folder | `.allgreen/runs/`, next to `allgreen/` |

The app's data folder also holds the browsers and the app's log: `~/Library/Application Support/Allgreen` on macOS, `%LOCALAPPDATA%\Allgreen\data` on Windows. To free space, delete old runs on the Runs page.

If your project folder is synced (iCloud, Dropbox, OneDrive…), your plans are synced too. Runs and secrets stay on each computer. If two computers change the same plan, you may see a conflict copy on the Plans page: open it to compare, then delete the one you don't want.

## Is Allgreen free?

Yes. It is open source, under the [MIT license](https://github.com/gregorybruneau/allgreen/blob/main/LICENSE): free to use, also for client work. It runs on your computer, with no account and no subscription. Support is through [GitHub issues](https://github.com/gregorybruneau/allgreen/issues).

## Languages

Allgreen speaks English, French, German, Spanish and Italian: the interface, the step sentences and the failure messages. Change it with the **Language** menu in the sidebar, or with `--lang` on the command line.

German, Spanish and Italian were machine-written and await a review by native speakers. If something reads oddly, corrections are welcome: [open an issue](https://github.com/gregorybruneau/allgreen/issues).

## Reporting a problem

Open an issue on [GitHub](https://github.com/gregorybruneau/allgreen/issues). Say what you did, what you expected and what happened, and add the failure's message and screenshot if there is one.

:::caution
Never attach a trace, the `.allgreen/` folder or `secrets.local.json`: they can contain your passwords. Check a screenshot before you share it.
:::
