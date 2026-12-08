---
title: Acceptance testing for a client
description: Check a site before you deliver it, then send the client a report as proof.
sidebar:
  order: 1
---

Before you deliver a site, run your plans on it and send the client the report: what was tested, where, on which browsers and devices, and how it went.

## 1. Point at the right site

In **Project settings**, set the **Site address** to the site the client will check, for example the pre-production site. The report shows this address, so the client knows which site was tested.

## 2. Check that your plans check

A plan proves something only with **checks**: "the confirmation message is shown", "the total is 41 €". Without them, it only proves that the clicks worked. See [Checks](/allgreen/write/checks/).

## 3. Run every plan, with a screenshot at each step

On the **Plans** page, open the menu next to **Run all** and choose **For a report to send: a screenshot at each step**. Every plan runs on every browser and device, a little slower, and you get one report for all of them.

![The menu next to Run all: a screenshot at each step, or film each plan](../../../assets/screens/en/run-all-menu.png)

To check by eye, before sending, that the pages show and move as they should (animations, hover effects), you can also run with **Film each plan, played like a person** from the same menu. The videos are watched in Allgreen: the report sent does not contain them, but **Download the video** keeps a copy to send. See [Film each plan](/allgreen/run/running/#film-each-plan-played-like-a-person).

## 4. Send the report

On the run's page, choose **Export the report**, then **PDF**. Tick **Detail only the plans that failed** for a short report. See [Share a report](/allgreen/run/share-a-report/).

## What the report proves, and what it does not

- **It proves** that each plan passed, or how it failed, on that address, on that day, in Chromium, Firefox and WebKit.
- **Phones are emulated**, and WebKit is not the real Safari. Write "checked on an iPhone 15 screen", not "validated on iPhone". See [Browsers and devices](/allgreen/run/running/#browsers-and-devices).
- **Screenshots show what the page showed.** A password typed in a password field is hidden, but a secret typed in an ordinary field can be read. See [Secrets](/allgreen/security/secrets/).

## After a fix

To check a fix, **Run the failed plans again** from the report. For the client, run every plan again as in step 3, then export: a report holds only the plans of its run.
