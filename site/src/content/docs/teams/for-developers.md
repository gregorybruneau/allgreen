---
title: For developers
description: What Allgreen makes in Playwright terms, what a plan file looks like, what the export gives, and how a team works with it.
sidebar:
  order: 2
---

Allgreen is a layer over [Playwright Test](https://playwright.dev/docs/intro), pinned to version 1.65.1. Plans are plain files; a run is `playwright test`; the export is a standard Playwright project.

## The words, in Playwright

| Allgreen | Playwright |
| --- | --- |
| Project | [`playwright.config.ts`](https://playwright.dev/docs/test-configuration), one [project](https://playwright.dev/docs/test-projects) per browser and device |
| Plan | one `test(…)` |
| Step | one [`test.step`](https://playwright.dev/docs/api/class-test#test-step), named with its sentence |
| Element | a [locator](https://playwright.dev/docs/locators): role and name first, then label, text, test id |
| Check | an `expect` [assertion](https://playwright.dev/docs/test-assertions) |
| Look check | [`toHaveScreenshot`](https://playwright.dev/docs/test-snapshots) |
| Run | [`playwright test`](https://playwright.dev/docs/test-cli) on the user's computer |
| Phone or tablet | an [emulated device](https://playwright.dev/docs/emulation#devices) |
| Secret | an environment variable, `ALLGREEN_<NAME>` |
| Sign-in plan | a setup project the others [depend on](https://playwright.dev/docs/test-projects#dependencies), saving [`storageState`](https://playwright.dev/docs/auth) |

## A plan, and what it becomes

A plan is a JSON file in `allgreen/plans/`, readable in a Git diff:

```json
{
  "version": 1,
  "name": "Add a product to the cart",
  "steps": [
    { "action": "goto", "path": "/" },
    { "action": "click", "target": { "by": "role", "role": "link", "name": "Shop" } },
    {
      "action": "click",
      "target": {
        "by": "role", "role": "button", "name": "Add to cart",
        "within": { "by": "role", "role": "region", "name": "Product B" }
      }
    },
    { "action": "expectVisible", "target": { "by": "text", "text": "1 item", "exact": true } }
  ]
}
```

The export writes it as:

```ts
test("Add a product to the cart", async ({ page }) => {
  await test.step("[0] Go to /", async () => {
    await page.goto("/")
  }, { box: true })
  await test.step("[1] Click the \"Shop\" link", async () => {
    await page.getByRole("link", { name: "Shop" }).click()
  }, { box: true })
  await test.step("[2] Click the \"Add to cart\" button in the \"Product B\" region", async () => {
    await page.getByRole("region", { name: "Product B" }).getByRole("button", { name: "Add to cart" }).click()
  }, { box: true })
  await test.step("[3] Verify that \"1 item\" is visible", async () => {
    await expect(page.getByText("1 item", { exact: true })).toBeVisible()
  }, { box: true })
})
```

## How a team works with it

- **The plans are the source.** Keep the project folder (with `allgreen/`) in Git. Non-developers edit plans in Allgreen; changes to exported files do not come back.
- **In CI, two ways:**
  - **Export** and run the exported project with `npx playwright test`, regenerating it when plans change. You get every Playwright reporter (JUnit, HTML…). See [Export for continuous integration](/allgreen/teams/export-ci/).
  - **Or run the plans directly** with `npx allgreen run`: it exits 1 if a plan failed. Secrets come from `allgreen/secrets.local.json`, which the pipeline writes from its own secrets. See the [command line](/allgreen/reference/cli/#allgreen-run).
- **Another environment:** change **Site address** in **Project settings** (or `baseUrl` in `allgreen/project.json`). In the export, it is `baseURL` in `playwright.config.ts`.

## Limits to know

No plan inside another plan, no data-driven runs, one signed-in user per run, no network mocking or API calls yet. The full list: [Playwright coverage](/allgreen/reference/playwright-coverage/).
