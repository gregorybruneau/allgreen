---
title: What an AI can do with Allgreen
description: Connect Claude or another AI app to Allgreen, and ask it in plain words to write plans, run them and explain the results.
sidebar:
  order: 1
---

You can connect an AI app, such as Claude Desktop or Claude Code, to Allgreen. You then ask it in your own words, and it does the work in Allgreen for you: it writes the plans, runs them, reads the reports and tells you what failed and why.

The AI does not decide what passed. Your plans run on real browsers, exactly as when you click **Run all** yourself, and the report says what passed.

## What it can do

Once connected, the AI can:

- **list your projects**, with their folder, name and site address;
- **create a project**, or add a folder that already holds one (desktop app only);
- **see a project's plans** and the names of its secrets (never their values);
- **read a plan**, with each step as a sentence;
- **write a plan**, or change one, and save it;
- **run plans**, all of them or a few, on every browser and device of the project;
- **stop a run** that is going (desktop app only);
- **read the results**: each plan on each browser and device, passed or failed, the step that failed and why;
- **look at the screenshots** of a run, and at the screenshot taken when a step failed;
- **list past runs**, the 20 most recent;
- **show you** a project, a plan or a report in the Allgreen window (desktop app only).

It cannot delete a plan or a project, change the project settings, read or set a secret's value, or install browsers. When it needs one of these, it asks you.

The full list, tool by tool, is in [The AI's tools](/allgreen/ai/tools/).

## Things you can ask

Type requests like these in your AI app, as you would ask a colleague:

- "List my Allgreen projects."
- "Write a plan that checks the contact form sends a message."
- "Add a step to the checkout plan that checks the total shows €42.00."
- "Run all the plans of my shop project and tell me what failed."
- "Why did the last run fail? Show me the screenshot."
- "Create a project for https://example.com in my Documents folder, with a plan that checks the home page has a heading."
- "The sign-in plan fails on Firefox only. Read it and suggest a fix."
- "Open the report of that run in Allgreen."

:::tip
Start with "List my Allgreen projects". If the AI answers with your projects, the connection works.
:::

## How it works

Allgreen gives the AI a set of **tools** through MCP, a standard way for AI apps to use other programs. Each tool does one thing, such as "read a plan" or "run plans". The AI chooses which tool to use and when; Allgreen does the work.

- **Allgreen stays in charge.** Every plan the AI writes is checked like one you write yourself, and it runs on your computer. The AI only reaches the projects you gave it: in the desktop app, the projects in the app's list; with the command line, the folders you named.
- **It never overwrites your edits.** When the AI changes a plan, Allgreen refuses the change if the plan changed since the AI read it. The AI then reads it again.
- **In the desktop app, you see what it does.** The window reloads when the AI saves a plan or a run ends. When the AI shows you a page, the window comes to the front. It does not take you away from a page with unsaved changes or a run going: it tells the AI, which tells you where to look.
- **Keep the app open.** With the desktop app, the AI works through the open app. If the app is closed, the AI is told "The Allgreen app is not open" and asks you to open it.

## Connect your AI app

Pick your app:

- [Claude Desktop](/allgreen/ai/claude-desktop/)
- [Claude Code](/allgreen/ai/claude-code/)
- [Another AI app](/allgreen/ai/other-apps/)

Before you start, read [What the AI sees](/allgreen/ai/what-the-ai-sees/): what you let the AI read is sent to its provider.
