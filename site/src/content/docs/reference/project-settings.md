---
title: Project settings
description: Every project setting, and what a project folder holds.
sidebar:
  order: 4
---

Open **Project settings** in the sidebar. The settings are in five cards, each with a line that says what it is for. Change what you need, then click **Save** in the bar at the bottom of the page, always in view. While changes are not saved, the bar says **Unsaved changes**, and **Undo the changes** puts back the saved settings. The settings apply to every plan of the project.

## The site

![The Site card: project name, site address, sign-in plan and protected access](../../../assets/screens/en/settings-site.png)

| Setting | What it is | Default |
| --- | --- | --- |
| **Project name** | The name shown in Allgreen, 1 to 120 characters. | |
| **Site address** | The address every plan starts from, for example `https://shop.example.com`. It must start with `http://` or `https://`, and must not hold a user name or password. A **Go to a page** step adds its page address to it: `/cart` opens `https://shop.example.com/cart`. | |
| **Sign-in plan** | A plan that runs before the others, so they start signed in. | **None** |

Under **Protected access**, two switches:

| Setting | What it is | Default | Playwright |
| --- | --- | --- | --- |
| **The site asks for a password before showing anything** | For a site behind a browser sign-in window (HTTP "Basic" authentication). Then fill **User name**, and in **Password** the name of the secret that holds the password. | Off | [`httpCredentials`](https://playwright.dev/docs/api/class-testoptions#test-options-http-credentials) |
| **Accept a certificate the browser does not trust** | Opens a site whose certificate the browser rejects, such as a test or staging server with a self-signed certificate. Never for a real site: there, an untrusted certificate is a problem to see. | Off | [`ignoreHTTPSErrors`](https://playwright.dev/docs/api/class-testoptions#test-options-ignore-https-errors) |

See [Secrets and signing in](/allgreen/write/sign-in-and-secrets/).

## Browsers and devices

![The Browsers and devices card](../../../assets/screens/en/settings-browsers.png)

| Setting | What it is | Default | Playwright |
| --- | --- | --- | --- |
| **Browsers** | Chromium, Firefox and WebKit (the engine Safari is built on). At least one. | | |
| **Chromium plans run in** | Shown when Chromium is ticked. **Chromium (downloaded by Allgreen)**, **Google Chrome installed on this computer** or **Microsoft Edge installed on this computer**. Firefox and WebKit plans do not change. Chrome or Edge must be installed: if not, the run fails and says so. | **Chromium (downloaded by Allgreen)** | [`channel`](https://playwright.dev/docs/api/class-testoptions#test-options-channel) |
| **Devices** | **Computer** (a desktop window) and any phone or tablet Playwright knows. At least one. Phones and tablets are emulated, not real. | | |
| **Computer screen size** | **Width** (320 to 3840) and **Height** (320 to 2400) of the **Computer** device, in pixels. Fill both, or neither. Phones and tablets keep their own. | Empty: 1440 × 900 | [`viewport`](https://playwright.dev/docs/api/class-testoptions#test-options-viewport) |

Every plan runs on every browser with every device. Firefox cannot emulate phones: those results show **N/A**. See [Running your plans](/allgreen/run/running/).

## What the site sees of the visitor

![The card of what the site sees of the visitor: language, time zone, look, reduced motion](../../../assets/screens/en/settings-visitor.png)

How the browser presents itself to your site, in every plan: in runs, and in the Playwright code you export.

| Setting | What it is | Default | Playwright |
| --- | --- | --- | --- |
| **Language of the browser** | The language the browser asks the site for, and the one dates and numbers are written in: `fr-FR`, `en-US`, or just `fr`. | Empty: the browser's own (English) | [`locale`](https://playwright.dev/docs/api/class-testoptions#test-options-locale) |
| **Time zone** | The place whose clock the browser follows, chosen from a list you can search, for example `Europe/Paris`. | **The computer's** | [`timezoneId`](https://playwright.dev/docs/api/class-testoptions#test-options-timezone-id) |
| **Look** | **As the site chooses**, **Light** or **Dark**: the browser asks the site for its light or dark look, as when the system is set that way. | **As the site chooses** | [`colorScheme`](https://playwright.dev/docs/api/class-testoptions#test-options-color-scheme) |
| **Reduce motion** | A switch: the browser asks the site to drop its animations, as people who turn animations off in their system settings. | Off | [`reducedMotion: 'reduce'`](https://playwright.dev/docs/api/class-testoptions#test-options-reduced-motion) |

## Banners and surprises

![The Banners and surprises card: a cookie banner to close, described by its text and its Consent button](../../../assets/screens/en/settings-surprises.png)

| Setting | What it is |
| --- | --- |
| **Banner 1**, **Banner 2**… | Each banner is a card with **When this shows (a cookie banner, a newsletter window…)** and **Click this to close it**: something that may show on any page, and the element that closes it. Allgreen closes it whenever it is in the way, in every plan. **Add something to close whenever it shows** adds one, up to 10; the delete button on a card removes it. |
| **Fail when the page has an error** | A switch: an error in the page's own code fails the step it happened in. Off by default. |

See [Banners and surprises](/allgreen/run/surprises/).

## Running

![The Running card: new tries after a failure, patience, stop after so many failures](../../../assets/screens/en/settings-running.png)

| Setting | What it is | Default |
| --- | --- | --- |
| **New tries after a failure** | 0, 1 or 2. A plan that fails is tried again this many times before it counts as failed, or as **Passed, unstable** if a new try passes. | 1 |
| **Patience (seconds)** | How long a step waits for an element or a check before it fails, from 1 to 60. | Empty: 10 seconds for an action, 5 for a check |
| **Stop after this many failures** | The run stops after this many failed results. | Empty: the run goes to the end |

Some limits are fixed: opening a page may take up to 30 seconds, and one try of a plan up to 2 minutes.

## The project folder

A project is a folder on your computer. Allgreen keeps everything it needs in an `allgreen` folder inside it:

```
your-project/
└── allgreen/
    ├── project.json         the project settings
    ├── plans/               one file per plan, such as checkout.json
    ├── files/               the files your plans upload
    ├── references/          the reference images of "looks the same" checks
    ├── secrets.local.json   secret values (command line only)
    └── .gitignore           keeps secrets.local.json out of Git
```

- **`plans/`**: each plan is a `.json` file. Its file name (without `.json`) is how the command line names it, for example `allgreen run checkout`.
- **`files/`**: when a step uploads a file, Allgreen copies it here, so the plan finds it on any computer.
- **`references/`**: one picture per check, browser, device and system, made by the first run of each "looks the same" check.
- **`secrets.local.json`**: only with the command line. The desktop app keeps secrets in your computer's keychain instead.

You can share the `allgreen` folder with your team, for example in Git or a synced folder, but **never share `secrets.local.json`**.

Runs are kept apart from the plans: in `.allgreen/runs/` next to `allgreen/` with the command line, or in the app's own data folder with the desktop app. See [where files are kept](/allgreen/help/faq/#where-are-my-files-kept).

:::caution
`.allgreen/` holds traces, screenshots and saved sign-in sessions, which may contain secrets in clear. Do not share it.
:::
