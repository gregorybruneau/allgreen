---
title: Share a report
description: Save a run's report as a PDF or a web page, to send to a client or a colleague.
sidebar:
  order: 4
---

A finished run can become a document you send by email: a PDF to print or read, or a web page that opens in any browser. It works for a run that failed too.

## Get the report

1. Open the run on the **Runs** page.
2. Click **Export the report**.
3. Choose the **Format**: **PDF** (to print or send by email) or **Web page** (one file that opens in any browser).
4. In the desktop app, click **Choose a folder…** and pick where to save it, then **Export**. In a browser, click **Download**: the file goes to your browser's downloads.

Tick **Detail only the plans that failed** for a shorter report: every plan stays in the summary with its result, and only the plans that failed are shown step by step.

In the desktop app, **Show in its folder** then opens the folder with your file.

:::note
A PDF needs Chromium. If it is not installed yet, install it from the **Browsers** page. Until then, export as a web page.
:::

## Add a screenshot at each step

For a report to send, run the plans with a screenshot at each step. In the plan editor, click **Run differently…** and choose **For a report to send: a screenshot at each step**. The plan runs on every browser and device, a little slower, because a screenshot is taken after every step.

From the command line, add `--every-step` to `allgreen run`. An AI can ask for the same.

## What is in the report

- The title **Test report** with the project's name, the date of the run and how long it took.
- The verdict first: did everything pass?
- The browsers and devices, the counts and a table of contents.
- Each plan on its own page, with every step and how it went on each browser and device (at most 4 per table, then another table).
- For a failure, what went wrong in plain words, with the screenshot.
- The screenshots taken at each step, small and side by side.

Secrets never appear in it: their value is not written anywhere in the report.

:::note
A run made with an older version of Allgreen can be exported too, but without the detail of each step. The report says so.
:::

## From the command line and from an AI

- `allgreen report` writes the report of the latest finished run in the current folder. Add `--pdf` for a PDF, `--failures-only` to detail only the plans that failed. See the [command line reference](/allgreen/reference/cli/#allgreen-report).
- An AI connected to Allgreen can use `export_report`. See [the AI's tools](/allgreen/ai/tools/#export_report).
