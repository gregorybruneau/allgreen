---
title: Your first project
description: Create or open a project, give it your site's address, and choose its browsers and devices.
sidebar:
  order: 3
---

A **project** is a folder of plans for one site. It holds the site's address, the browsers and devices to test on, and your plans.

## Create a project

### In the desktop app

1. On **My projects**, choose **New**.
2. Pick the folder where the project goes: an empty folder, or your site's own folder.
3. Fill in:
   - **Project name**: any name, for example "My shop".
   - **Site address**: the address every plan starts from, for example `https://shop.example.com`.
4. Choose **Create**.

The project opens on the **Plans** page, with a first plan that checks your home page. Edit it, or delete it.

### With the command line

Run `npx allgreen` in the folder where the project goes. If the folder has no project yet, you see **Create your project**: fill in the **Project name** and the **Site address**, then choose **Create project**.

## Open a project you already have

In the desktop app, on **My projects**, choose **Open a folder…** and pick the folder that holds the project (the one with an `allgreen` folder inside). It joins your list. One project is open at a time: **Switch project**, in the menu, takes you to another one.

With the command line, run `npx allgreen` in that folder.

:::tip
A colleague can use the same plans: share the project folder (by a shared drive, a sync service or git). Each person keeps their own runs and secrets on their own computer.
:::

## Set the address, browsers and devices

Open **Project settings** in the menu. The site address is in the first card, **The site**; browsers and devices in the second, **Browsers and devices**.

![The project settings](../../../assets/screens/en/project-settings.png)

- **Site address**: where every plan starts. A plan step "Go to a page" only needs the end of the address, like `/cart`. To test the same plans on another version of your site (a test site, a new version), change this address.
- **Browsers**: Chromium (the engine of Chrome and Edge), Firefox, and WebKit (the engine Safari is built on). Each plan runs on each one you choose.
- **Devices**: **Computer**, and phones or tablets such as iPhone 15. A new project has Computer and iPhone 15.

Choose **Save**, in the bar at the bottom of the page, when you are done.

:::note[About phones and Safari]
A phone here is **emulated**: a desktop browser takes the phone's screen size, touch and identity. It is close to a real phone, but it is not one. In the same way, WebKit is not the real Safari. Firefox cannot emulate phones: its phone results show **N/A**.
:::

The same page has more settings: a password the site asks for before showing anything, a sign-in plan that runs first, how many new tries a failed plan gets, how long a step waits, and banners to close whenever they show (a cookie banner, a newsletter window).

## What is saved where

Your plans are files, in the `allgreen` folder of your project:

| What | Where |
| --- | --- |
| The project settings | `allgreen/` in the project folder |
| Your plans, one file each | `allgreen/plans/` |
| Files your plans upload | `allgreen/files/` |
| References for look checks | `allgreen/references/` |
| Runs (reports, screenshots, videos) | On this computer only |
| Secrets (passwords…) | On this computer only |

So you can copy, share or back up the project folder: your plans go with it, your secrets do not.

- In the **desktop app**, runs stay in the app's own folder, and secrets in your computer's keychain.
- With the **command line**, runs are in `.allgreen/runs/` next to the `allgreen` folder, and secrets in `allgreen/secrets.local.json`. Do not share either one. If you use git, the secrets file is already left out; add `.allgreen/` to your `.gitignore` too.

:::caution
Runs take space: each failed try keeps a video. With the command line, delete old folders in `.allgreen/runs/` to free space.
:::

## Next

[Write your first plan](/allgreen/start/first-plan/).
