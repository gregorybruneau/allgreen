---
title: Connect an AI
description: Let Claude or another AI app write your plans, run them and read the reports.
sidebar:
  order: 11
---

An AI app that supports MCP (a standard way for AI apps to use other programs) can work with Allgreen for you: write plans from a description, run them, read the reports and explain what failed. The plans, not the AI, decide what passed.

## In the desktop app

Open **Connect an AI** in the sidebar. Under **Which app do you use?**, pick yours and follow the steps shown.

### Claude Desktop

**Extension (recommended):**

1. Click **Save the extension**. Allgreen saves `Allgreen.mcpb` in your Downloads folder. It is made for this computer.
2. Double-click `Allgreen.mcpb`. Or in Claude Desktop: Settings, Desktop app, Extensions (Manage), Advanced settings, Install Extension…, then choose the file.
3. Check what Claude Desktop shows about it and confirm the install.

**Other way: edit the configuration by hand.** In Claude Desktop, open Settings, Developer, Edit Config. Add the text the page shows (use **Copy**), then restart Claude Desktop.

### Claude Code

Copy the command the page shows and run it in a terminal. Then, in Claude Code, type `/mcp`: "allgreen" should show as connected.

### Other app (MCP)

Any app that accepts local MCP servers ("stdio") works. Open the MCP settings of your app and add the server the page shows. If your app asks for the **Command** and its **Arguments** apart, copy each one with its own button.

### Try it

With the Allgreen app open, ask your AI: "List my Allgreen projects".

:::note
Keep the Allgreen app open while the AI uses it.
:::

## With the command line

Without the desktop app, `allgreen mcp` serves the project of the current folder. In Claude Code, run this in your project folder (the one that holds `allgreen/`):

```sh
claude mcp add --transport stdio allgreen -- npx -y allgreen mcp
```

On Windows (outside WSL), use `claude mcp add --transport stdio allgreen -- cmd /c npx -y allgreen mcp`.

For Claude Desktop or another app that does not start in your project folder, name the folder with `--project`, as in `npx -y allgreen mcp --project /path/to/your/project`. See the [command line reference](/allgreen/reference/cli/#allgreen-mcp).

## What the AI can do

| The AI can… | How |
| --- | --- |
| See your projects | Their folder, name and site address |
| See a project's plans and secrets | The plans, and each secret's name and whether it has a value |
| Read a plan | Its steps, each with its sentence |
| Write a plan | Create a plan, or change one. It is refused if the plan changed since the AI read it, so it never overwrites your edits |
| Run plans | All of them or some, in the background, one run at a time |
| Read the results | Each plan, browser and device: passed or failed, the step that failed and why |
| See screenshots | The screenshots of a run, and of a failure |
| List past runs | The 20 most recent |

In the desktop app, it can also:

- create a project, or add a folder that already holds one;
- stop a run;
- **show you** a project, a plan or a report in the Allgreen window, brought to the front. It does not take you away from a page with unsaved changes or a run going.

Videos and traces are not given to the AI: it gives you their location, for you to open.

## Privacy

- **Allgreen itself stays on your computer.** It talks to the AI app on your computer only; it opens no connection to the internet for this. In the desktop app, the AI reaches only the projects of the app. With `allgreen mcp`, it reaches only the folders you named (or the current one), and no other folder.
- **The AI never sees or sets a secret's value.** When a secret has no value, it asks you to set it on the **Secrets** page.
- **What the AI reads goes to its provider.** Your plans, the results and the screenshots the AI opens are sent to the AI service, as with anything you show it. A screenshot shows what the page shows: a password field shows dots, but a secret typed into an ordinary field can be read in it.
