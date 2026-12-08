---
title: Install Allgreen
description: Get the desktop app, or use Allgreen from the command line.
sidebar:
  order: 2
---

You can use Allgreen in two ways:

- **The desktop app**, for Windows and macOS. Nothing else to install.
- **The command line**, on any system with Node. It opens the same editor in your web browser.

Both give you the same editor, the same plans and the same reports.

## The desktop app

1. Open the [Allgreen releases page](https://github.com/gregorybruneau/allgreen/releases).
2. Under the latest release, download the file for your system:
   - **Windows**: the installer, whose name ends in `-setup.exe`.
   - **macOS**: the file whose name ends in `_macos-arm64.zip`, for Macs with an Apple chip (M1 and later). Open it, then drag Allgreen into your Applications folder.
3. On Windows, double-click the installer. It installs Allgreen for you only, so it does not ask for an administrator password.
4. Open Allgreen.

:::caution[Windows may warn you at first]
The Windows installer is not signed yet, so Windows may show "Windows protected your PC". Choose **More info**, then **Run anyway**.
:::

:::caution[macOS may refuse to open it at first]
The macOS app is not notarized by Apple yet, so macOS may say it cannot check the app. To open it anyway, go to **System Settings**, then **Privacy & Security**, and choose **Open Anyway** next to the message about Allgreen.
:::

:::note
There is no desktop app for Linux yet. On Linux, use the command line below.
:::

### Browsers, the first time

The first time you open the app, it downloads the browsers your plans run in: Chromium, Firefox and WebKit (about 500 MB). It does this once. Keep the app open until the download ends.

You can see them at any time on the **Browsers** page, in the app's menu. If a download fails, that page says why (no connection, a full disk…) and offers **Try again**.

### A new version

When you open the app, it says if a newer version of Allgreen is out, with a link to download it. Install it as above: your projects, plans and runs stay.

## The command line

You need [Node](https://nodejs.org/) 22.18 or later.

### Try the demo first

In a terminal, run:

```sh
npx allgreen demo
```

It opens the editor on a demo project and a small demo shop, both on your computer. Press `Ctrl-C` in the terminal to stop everything; the demo is deleted.

### Use it on your own site

1. Make a folder for your tests, or open the folder of your site's project.
2. In a terminal, in that folder, run:

   ```sh
   npx allgreen
   ```

3. Allgreen opens the editor in your web browser. If the folder has no project yet, it asks you to create one (see [Your first project](/allgreen/start/first-project/)).

Keep the terminal open while you work. `Ctrl-C` stops Allgreen.

:::caution[The page lost its link]
The address Allgreen opens carries a private key, so only your page can talk to it. If you restart Allgreen, open the new address it prints in the terminal.
:::

### Browsers

Download the browsers once with:

```sh
npx allgreen install-browsers
```

It installs Chromium, Firefox, WebKit, and what Allgreen needs to record videos (of failed tries, and of every plan in a filmed run).

On Linux, the browsers also need some system libraries. If a browser does not start, run `npx playwright install-deps` (it may ask for your password).

## Next

[Create your first project](/allgreen/start/first-project/).
