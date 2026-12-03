---
title: What Allgreen is
description: "The few words Allgreen uses: project, plan, step, check, run, report, secret, sign-in plan."
sidebar:
  order: 1
---

Allgreen is a Playwright GUI: an app to test your website without writing code. You describe what a visitor does; Allgreen does it in real browsers and tells you what worked.

Under the hood, everything you make is a standard [Playwright](https://playwright.dev/) test. You do not need to know Playwright. For a developer, [For developers](/allgreen/teams/for-developers/) gives the Playwright word for each of these.

## The words, in one picture

- **[Project](/allgreen/start/first-project/)**: your website, its address, and the browsers and devices to test on. It lives in an `allgreen` folder with your plans.
  - **[Plan](/allgreen/start/first-plan/)**: one journey on the site, such as "Buy a mug" or "Sign in". One file per plan.
    - **[Step](/allgreen/write/steps/)**: one thing a visitor does, such as Click the "Add to cart" button. It acts on an [element](/allgreen/write/elements/) of the page, named the way you would to a colleague.
    - **[Check](/allgreen/write/checks/)**: one thing that must be true, such as Verify that "1 item" is visible. Without checks, a plan only proves that the clicks worked.
  - **[Sign-in plan](/allgreen/write/sign-in-and-secrets/#the-sign-in-plan)**: the plan that signs in. It runs first, and the others start signed in.
  - **[Secrets](/allgreen/write/sign-in-and-secrets/)**: passwords and other values that plans use by name. Their value stays on your computer.
- **[Run](/allgreen/run/running/)**: every plan, on every browser and device of the project, in real browsers on your computer.
  - **[Report](/allgreen/start/run-and-report/)**: the result of a run, one line per plan, one column per browser and device, each failure explained in one sentence.

## Next

[Install Allgreen](/allgreen/start/install/).
