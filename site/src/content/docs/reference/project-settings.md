---
title: Project settings
description: Every project setting, and what a project folder holds.
sidebar:
  order: 4
---

Open **Project settings** in the sidebar. Change what you need, then click **Save**. The settings apply to every plan of the project.

![Project settings](../../../assets/screens/en/project-settings.png)

## The site

| Setting | What it is |
| --- | --- |
| **Project name** | The name shown in Allgreen, 1 to 120 characters. |
| **Site address** | The address every plan starts from, for example `https://shop.example.com`. It must start with `http://` or `https://`, and must not hold a user name or password. A **Go to a page** step adds its page address to it: `/cart` opens `https://shop.example.com/cart`. |

## Browsers and devices

| Setting | What it is |
| --- | --- |
| **Browsers** | Chromium, Firefox and WebKit (the engine Safari is built on). At least one. |
| **Devices** | **Computer** (a desktop window, 1440×900) and any phone or tablet Playwright knows. At least one. Phones and tablets are emulated, not real. |

Every plan runs on every browser with every device. Firefox cannot emulate phones: those results show **N/A**. See [Running your plans](/allgreen/guides/running/).

## Signing in

| Setting | What it is |
| --- | --- |
| **The site asks for a password before showing anything** | For a site behind a browser sign-in window (HTTP "Basic" authentication). Then fill **User name**, and in **Password** the name of the secret that holds the password. |
| **Sign-in plan** | A plan that runs before the others, so they start signed in. **None** by default. |

See [Secrets and signing in](/allgreen/guides/secrets-and-sign-in/).

## Running

| Setting | What it is | Default |
| --- | --- | --- |
| **New tries after a failure** | 0, 1 or 2. A plan that fails is tried again this many times before it counts as failed, or as **Passed, unstable** if a new try passes. | 1 |
| **Patience (seconds)** | How long a step waits for an element or a check before it fails, from 1 to 60. | **Default**: 10 seconds for actions, 5 for checks |
| **Stop after this many failures** | The run stops after this many failed results. | Empty: the run goes to the end |

Some limits are fixed: opening a page may take up to 30 seconds, and one try of a plan up to 2 minutes.

## Surprises

| Setting | What it is |
| --- | --- |
| **When this shows** / **Click this to close it** | Something that may show on any page (a cookie banner, a newsletter window), and the element that closes it. Allgreen closes it whenever it is in the way, in every plan. Up to 10. |
| **Fail when the page has an error** | An error in the page's code (JavaScript) fails the step it happened in. Off by default. |

See [Surprises](/allgreen/guides/surprises/).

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
