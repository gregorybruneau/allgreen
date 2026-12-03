---
title: What Allgreen is
description: "The few words Allgreen uses: project, plan, step, check, run, report, secret, sign-in plan."
sidebar:
  order: 1
---

Allgreen is a Playwright GUI: an app to test your website without writing code. You describe what a visitor does, in plain words; Allgreen does it in real browsers and tells you, in plain words, what worked and what did not.

Under the hood, everything you make is a standard [Playwright](https://playwright.dev/) test. You do not need to know Playwright. For a developer, [For developers](/allgreen/teams/for-developers/) gives the Playwright word for each of these.

## The words, in one picture

- **Project**: your website, its address, and the browsers and devices to test on.
  - **Plan**: one journey on the site, such as "Buy a mug" or "Sign in".
    - **Step**: one thing a visitor does, such as Click the "Add to cart" button.
    - **Check**: one thing that must be true, such as Verify that "1 item" is visible.
  - **Sign-in plan**: the plan that signs in, run before the others.
  - **Secrets**: passwords and other values kept apart from the plans.
- **Run**: every plan, on every browser and device of the project.
  - **Report**: the result of a run, one line per plan, one column per browser and device.

## Project

A **project** is the website you test: its **Site address**, the browsers (Chromium, Firefox, WebKit) and the devices (a computer, phones, tablets) you test it on, and a few running settings. It lives in an `allgreen` folder, with your plans, so you can copy it, share it or keep it in git.

See [Your first project](/allgreen/start/first-project/) and [Project settings](/allgreen/reference/project-settings/).

## Plan

A **plan** is one journey on your site, from start to end: go to the shop, add a mug to the cart, check that the cart says "1 item". Each plan is a file in `allgreen/plans/`.

See [Your first plan](/allgreen/start/first-plan/).

## Step

A **step** is one thing a visitor does: go to a page, click a button, fill in a field, choose in a list. You pick it from menus, and Allgreen shows it back as a sentence. Most steps act on an **element** of the page, which you describe the way you would to a colleague: "the **Sign in** button".

See [Write steps](/allgreen/write/steps/) and [Find the right element](/allgreen/write/elements/).

## Check

A **check** is a step that passes or fails: "the confirmation message is shown", "the address ends with /thanks", "the page looks the same as last time". Checks are what make a plan useful: without them, a plan only proves that the clicks worked.

See [Checks](/allgreen/write/checks/) and [Look checks](/allgreen/write/looks/).

## Run

A **run** plays your plans in real browsers, on your computer, on **every browser with every device** of the project.

See [Running your plans](/allgreen/run/running/).

## Report

The **report** shows the result of a run in plain words: one line per plan, one column per browser and device, and **Passed** or **Failed** in each box. A failed box names the step that failed, says why in one sentence, and shows a screenshot, a video and the trace.

See [Run and read the report](/allgreen/start/run-and-report/) and [Understand a failure](/allgreen/run/understand-a-failure/).

## Secret

A **secret** is a value a plan uses but that must not be written in it: a password, a card number for a test payment. Plans use it by its name (for example `PASSWORD`); its value stays on your computer, and is never shown or exported.

See [Secrets and signing in](/allgreen/write/sign-in-and-secrets/).

## Sign-in plan

The **sign-in plan** is the plan that signs in. It runs first, and every other plan starts signed in with the session it opened, so you write the sign-in steps only once.

See [The sign-in plan](/allgreen/write/sign-in-and-secrets/#the-sign-in-plan).

## Next

[Install Allgreen](/allgreen/start/install/).
