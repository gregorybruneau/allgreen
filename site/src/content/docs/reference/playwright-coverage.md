---
title: Playwright coverage
description: How much of Playwright Allgreen lets you use without code, and how it is measured.
sidebar:
  order: 5
---

Allgreen's goal is to let people who do not write code use **all of Playwright**, the testing tool it runs on. To know how far it is, it keeps a list of every capability Playwright gives a test writer, and marks each one.

## How it is measured

Each capability of Playwright 1.65 (its pages, elements, checks and test options) gets one of four marks:

- **Covered**: you can do it in Allgreen.
- **Partly covered**: you can do part of it.
- **Not yet**: planned, not there yet.
- **Left out on purpose**: plumbing for developers, or against the no-code promise. These are not counted.

The score is (covered + half of partly covered) ÷ (covered + partly covered + not yet). An automatic test checks that the summary matches the list.

## Where it stands

**68 %** of Playwright today: 78 capabilities covered, 6 partly covered, 36 not yet, 20 left out.

| Area | Coverage |
| --- | --- |
| Actions | 100 % |
| Reports and debugging | 100 % |
| Finding elements | 88 % |
| Running | 88 % |
| Navigation | 80 % |
| Pages, tabs, frames, dialogs | 79 % |
| Checks | 74 % |
| Writing tests | 70 % |
| Sessions and sign-in | 33 % |
| Test data and reuse | 33 % |
| Browser and device | 17 % |
| Network and APIs | 0 % |

## What this means for you

- **Well covered:** everything you do on a page (click, type, choose, drag, upload…), finding elements, most checks, tabs, dialogs, downloads, frames, running and reports.
- **Coming next:** browser settings such as language, time zone, dark mode or window size; several signed-in people; changing what the network answers; running one plan for each row of a table.
- **Left out:** things that only make sense in code, such as mouse moves by coordinates or custom report formats. For those, [export your plans](/allgreen/guides/export-ci/) and hand them to a developer.

The full list, capability by capability, with what Allgreen offers for each: [docs/playwright-coverage.md on GitHub](https://github.com/gregorybruneau/allgreen/blob/main/docs/playwright-coverage.md).
