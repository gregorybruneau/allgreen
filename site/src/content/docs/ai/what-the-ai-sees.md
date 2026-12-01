---
title: What the AI sees
description: Exactly what Allgreen gives an AI app, what it never gives, and where that goes.
sidebar:
  order: 6
---

Allgreen gives the AI only what its [tools](/allgreen/ai/tools/) return. This page lists it, so you can decide what to connect.

## What the AI receives

- **Your projects:** the folder of each project, its name and its site address. The folder starts from your home folder, written `~` (for example `~/Documents/AllGreen/Shop`, or `~\Documents\AllGreen\Shop` on Windows), so your user name does not reach the AI's provider. A folder outside your home folder is shown in full.
- **A project's settings:** its site address, browsers, devices and sign-in plan.
- **Your plans, whole:** every step, with what it types, the elements it acts on and the addresses it visits, and each step as an English sentence.
- **The names of your secrets**, and whether each has a value.
- **The results of runs:** each plan on each browser and device, passed or failed, the step that failed and the reason in plain words. For an unexpected error, the first lines of the error's details, with your project folder and your home folder removed from the paths.
- **Screenshots**, when the AI asks for them: those taken by a "Take a screenshot" step, and the screenshot taken when a step failed. They show the page as it was, with whatever your site displayed.
- **Where videos and traces are**, as paths inside the project's runs. Not the files themselves.

When the AI reads a plan, its step sentences are in English. Failure reasons are in English too; the name of the failed step follows the language the run was started in (in the desktop app, the language of the app).

## What the AI never receives

- **The value of a secret.** No tool reads or sets one. A plan holds only the secret's name, written `{{NAME}}`. Failure reasons and error messages are cleaned of secret values before the AI gets them. When a run needs a secret with no value, the AI is told to ask you to set it on the **Secrets** page.
- **Videos and traces.** The AI can only tell you where they are.
- **Saved sign-in sessions.** The run folder also holds the signed-in session of the sign-in plan; the AI can only read the screenshots the report names.
- **Other folders.** The AI reaches only the projects you allowed: the app's list of projects in the desktop app, or the folders you named on the command line.

:::caution[What secrets do not protect]
- **A value typed in clear in a plan** is part of the plan, and the AI reads it. Use a secret for anything private. See [Secrets and signing in](/allgreen/write/sign-in-and-secrets/).
- **A screenshot shows what the page shows.** A password field shows dots, but a secret typed into an ordinary field can be read in a screenshot, and so can anything else the page displays, such as a customer's name.
:::

## In the desktop app, the AI can add folders

With the desktop app, the AI can create a project (`create_project`), or add a folder that already holds a project (`add_project`), but only in your home folder and outside hidden folders (those whose name starts with a dot, such as `.ssh` or `.config`). For any other folder, the AI is told to ask you to open it in the app; the folders you open in the app yourself are not limited. The folder then appears in the app's list, and the AI can use it like the others. Check the app's project list if you did not ask for that.

## Where it goes

Allgreen itself sends nothing to the internet: it talks only to the AI app on your computer.

**What the AI reads goes to its provider.** Your AI app sends what the tools return (plans, results, screenshots and folder paths) to the AI service it uses, under that service's terms, as with anything else you show it. If a project must not leave your computer, do not connect an AI to it: on the command line, leave it out of the `--project` folders; in the desktop app, the AI reaches every project in the app's list.

See also [Security and privacy](/allgreen/security/overview/).
