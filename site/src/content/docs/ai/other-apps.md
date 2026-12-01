---
title: Connect another AI app
description: Add Allgreen to any AI app that accepts local MCP servers.
sidebar:
  order: 4
---

Any AI app that accepts local MCP servers ("stdio") can use Allgreen. MCP is a standard way for AI apps to use other programs; "stdio" means the AI app starts the program on your computer and talks to it directly.

## With the desktop app

1. In Allgreen, open **Connect an AI** in the sidebar.
2. Under **Which app do you use?**, choose the **Other app (MCP)** tab.
3. Open the MCP settings of your AI app.
4. Add the server the Allgreen page shows (use **Copy**). It looks like this, with the paths of your computer:

   ```json
   {
     "mcpServers": {
       "allgreen": {
         "command": "<the app's Node>",
         "args": ["<the app's Allgreen>", "mcp", "--app", "--data-dir", "<the app's data folder>"]
       }
     }
   }
   ```

5. If your app asks for the command and its arguments apart, use the two fields under the text: **Command** and **Arguments**. Each has its own copy button (**Copy the command**, **Copy the arguments**).
6. Give the server a name if your app asks for one, such as `allgreen`.

Keep the Allgreen app open while the AI uses it.

:::tip
When you need the command and its arguments apart, copy them with their own buttons rather than from the text: the paths are already quoted for you where needed.
:::

## With the command line

Without the desktop app, use this server instead:

- **Command:** `npx`
- **Arguments:** `-y allgreen mcp --project /absolute/path/to/your/project`

Repeat `--project` with another folder to give several projects. If your app starts the server in your project folder, you can leave out `--project`: the current folder is then the only project.

On Windows (outside WSL), if your app cannot start `npx` (Claude Code is one), use `cmd` as the command, and `/c npx -y allgreen mcp --project …` as the arguments.

## Check that it works

With the Allgreen app open (if you use it), ask your AI: "List my Allgreen projects". It should answer with your projects.

If the AI does not see any Allgreen tool, check your app's MCP settings: most apps show whether a server started, and its errors. With the command line, a folder that holds no Allgreen project stops the server with a message naming that folder.
