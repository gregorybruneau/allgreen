---
title: Your first plan
description: Create a plan, add a few steps and a check, and save it.
sidebar:
  order: 3
---

A **plan** is a short scenario on your site, written step by step: go to a page, click something, fill in a field, then check that the right thing happened.

In this example, you check that a visitor can search the shop and find a product.

## Create the plan

1. Open **Plans** in the menu.
2. In **New plan name**, type a name, for example `Search a product`.
3. Choose **Create plan**.

![The plans list](../../../assets/screens/en/plans.png)

The plan opens in the editor. It already has one step: **Go to /**, the home page of your site.

![A plan open in the editor](../../../assets/screens/en/editor.png)

Each step reads as a sentence. Choose **Edit** on a step to see its fields, and **Close** to fold it back.

## Step 1: go to a page

The first step goes to the home page. To start somewhere else, open the step and change **Page address**: type the end of the address, starting with `/`, for example `/shop`. The site address itself comes from the [project settings](/allgreen/start/first-project/).

## Step 2: fill in a field

1. Choose **Add a step**. A window lists every kind of step.
2. Choose **Fill in a field**. You can also type "fill" in the search box at the top.

   ![The "Add a step" window](../../../assets/screens/en/add-step.png)

3. Say which field. Under **Recognize it by**, keep **Its label**, and in **Text to look for** type the label shown next to the field, for example `Search`.
4. In **Text to type**, type `blue mug`.

The step now reads: Fill "Search" with "blue mug".

:::tip[Not sure how to name the element?]
Choose **Choose in the page**. A window opens on your site: click the element there, and Allgreen fills in the fields for you. See [Find the right element](/allgreen/guides/elements/).
:::

## Step 3: click a button

1. Choose **Add a step**, then **Click**.
2. **Recognize it by** is set to **Its kind and name**, with **Kind of element** set to **Button**. In **Name shown**, type the text on the button, for example `Search`.

The step reads: Click the "Search" button.

## Step 4: check the result

A plan is useful when it checks something. Here, you check that the product shows.

1. Choose **Add a step**, then **Check an element**.
2. **What is checked** is set to **is shown**. Keep it.
3. Say which element. For a text on the page, set **Recognize it by** to **Its visible text**, and in **Text to look for** type `Blue mug`.

The step reads: Verify that "Blue mug" is visible.

:::note
Steps wait for the page by themselves: a click waits for the button to show, and a check waits a few seconds for the text to appear. You do not need to add pauses.
:::

## Save

Choose **Save**. You see **Plan saved**.

If something is missing, Allgreen says which step and which field, and does not save. Fix it and save again. If you leave the editor before saving, Allgreen asks whether to leave without saving.

## Next

[Run your plan and read the report](/allgreen/start/run-and-report/).
