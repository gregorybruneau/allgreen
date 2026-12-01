---
title: Connect Claude Desktop
description: Install the Allgreen extension in Claude Desktop, or add Allgreen to its configuration by hand.
sidebar:
  order: 2
---

Claude Desktop can use the Allgreen desktop app's projects. The app prepares everything: you install one file.

## With the extension (recommended)

1. In Allgreen, open **Connect an AI** in the sidebar.
2. Under **Which app do you use?**, keep the **Claude Desktop** tab.
3. Under **Extension (recommended)**, click **Save the extension**. Allgreen saves `Allgreen.mcpb` in your Downloads folder and shows where: **Saved:** followed by the file's path.
4. Double-click `Allgreen.mcpb`. Or in Claude Desktop: Settings, Desktop app, Extensions (Manage), Advanced settings, Install Extension…, then choose the file.
5. Check what Claude Desktop shows about it and confirm the install.

:::note[Made for this computer]
The extension starts the Allgreen app's own copy of Allgreen, on this computer. It does not work on another computer: save it again there. It follows the app's updates, so you do not need to save it again after an update.
:::

## By hand

If you prefer not to install an extension:

1. On the **Connect an AI** page, **Claude Desktop** tab, click **Other way: edit the configuration by hand**.
2. In Claude Desktop: Settings, Developer, Edit Config.
3. Click **Copy** on the Allgreen page, and add the text to the file that opens. It looks like this, with the paths of your computer:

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

   If the file already has an `mcpServers` section, add only the `"allgreen": {…}` part inside it.
4. Restart Claude Desktop.

## Check that it works

With the Allgreen app open, ask Claude: "List my Allgreen projects". It should answer with the projects you see in the app.

If Claude says the Allgreen app is not open, open it and ask again. Keep the app open while Claude uses it.

## Without the desktop app

If you use Allgreen from the command line, Claude Desktop can use your project folders directly. Claude Desktop does not start in your project folder, so name it with `--project`. Add this to `claude_desktop_config.json` (Settings, Developer, Edit Config):

```json
{
  "mcpServers": {
    "allgreen": {
      "command": "npx",
      "args": ["-y", "allgreen", "mcp", "--project", "/absolute/path/to/your/project"]
    }
  }
}
```

Repeat `--project` with another folder to give Claude several projects. Claude reaches no other folder. Then restart Claude Desktop.

The command line gives Claude fewer tools than the app: see [The AI's tools](/allgreen/ai/tools/).
