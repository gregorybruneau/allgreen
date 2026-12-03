---
title: Für Entwickler
description: "Was Allgreen in Playwright-Begriffen erzeugt, wie eine Plandatei aussieht, was der Export liefert und wie ein Team damit arbeitet."
sidebar:
  order: 2
---

Allgreen ist eine Schicht über [Playwright Test](https://playwright.dev/docs/intro), festgelegt auf Version 1.65.1. Pläne sind einfache Dateien; ein Durchlauf ist `playwright test`; der Export ist ein gewöhnliches Playwright-Projekt.

## Die Begriffe, in Playwright

| Allgreen | Playwright |
| --- | --- |
| Projekt | [`playwright.config.ts`](https://playwright.dev/docs/test-configuration), ein [Projekt](https://playwright.dev/docs/test-projects) pro Browser und Gerät |
| Plan | ein `test(…)` |
| Schritt | ein [`test.step`](https://playwright.dev/docs/api/class-test#test-step), benannt nach seinem Satz |
| Element | ein [Locator](https://playwright.dev/docs/locators): zuerst Rolle und Name, dann Label, Text, Test-ID |
| Prüfung | eine `expect`-[Assertion](https://playwright.dev/docs/test-assertions) |
| Prüfung des Aussehens | [`toHaveScreenshot`](https://playwright.dev/docs/test-snapshots) |
| Durchlauf | [`playwright test`](https://playwright.dev/docs/test-cli) auf dem Computer des Nutzers |
| Telefon oder Tablet | ein [emuliertes Gerät](https://playwright.dev/docs/emulation#devices) |
| Geheimwert | eine Umgebungsvariable, `ALLGREEN_<NAME>` |
| Anmeldeplan | ein Setup-Projekt, von dem die anderen [abhängen](https://playwright.dev/docs/test-projects#dependencies) und das [`storageState`](https://playwright.dev/docs/auth) speichert |

## Ein Plan und was daraus wird

Ein Plan ist eine JSON-Datei in `allgreen/plans/`, lesbar in einem Git-Diff:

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

Der Export schreibt ihn so:

```ts
import { test, expect } from "@playwright/test"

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

## Wie ein Team damit arbeitet

- **Die Pläne sind die Quelle.** Halten Sie den Projektordner (mit `allgreen/`) in Git. Nicht-Entwickler bearbeiten Pläne in Allgreen; Änderungen an exportierten Dateien kommen nicht zurück.
- **In der CI, zwei Wege:**
  - **Exportieren** und das exportierte Projekt mit `npx playwright test` ausführen, es neu erzeugen, wenn sich Pläne ändern. Sie erhalten jeden Playwright-Reporter (JUnit, HTML…). Siehe [Für die kontinuierliche Integration exportieren](/allgreen/de/teams/export-ci/).
  - **Oder die Pläne direkt ausführen** mit `npx allgreen run`: Es endet mit Exit-Code 1, wenn ein Plan fehlgeschlagen ist. Davor `npx allgreen install-browsers` (und unter Linux `npx playwright install-deps`). Geheimwerte kommen aus `allgreen/secrets.local.json`, die die Pipeline aus ihren eigenen Geheimwerten schreibt, zum Beispiel `{ "PASSWORD": "…" }`. Siehe die [Befehlszeile](/allgreen/de/reference/cli/#allgreen-run).
- **Eine andere Umgebung:** Die Adresse der Website steht im Projekt: `baseUrl` in `allgreen/project.json` (**Adresse der Website** in der App), `baseURL` in der exportierten `playwright.config.ts`. Um eine andere Umgebung zu testen, ändern Sie sie dort, zum Beispiel in der Pipeline vor dem Durchlauf.

## Einstellungen in Playwright

| In Allgreen | In Playwright |
| --- | --- |
| **Neue Versuche nach einem Fehlschlag** | [`retries`](https://playwright.dev/docs/test-retries) |
| **Geduld** | [`actionTimeout`](https://playwright.dev/docs/api/class-testoptions#test-options-action-timeout) und der [`expect`-Timeout](https://playwright.dev/docs/test-timeouts#expect-timeout) |
| **Nach so vielen Fehlschlägen anhalten** | [`maxFailures`](https://playwright.dev/docs/api/class-testconfig#test-config-max-failures) |
| **Wiederholen** | [`repeatEach`](https://playwright.dev/docs/api/class-testconfig#test-config-repeat-each) |
| **In einem Browserfenster zusehen** | [`headless`](https://playwright.dev/docs/api/class-testoptions#test-options-headless) aus |

Pläne laufen parallel, mit der Standardzahl an Workern von Playwright (die Hälfte der CPU-Kerne). Für CI-Dienste siehe die Anleitung von Playwright zur [kontinuierlichen Integration](https://playwright.dev/docs/ci).

## Grenzen, die Sie kennen sollten

Kein Plan innerhalb eines anderen Plans, keine datengesteuerten Durchläufe, ein angemeldeter Nutzer pro Durchlauf, noch kein Mocking des Netzwerks und keine API-Aufrufe. Die vollständige Liste: [Playwright-Abdeckung](/allgreen/de/reference/playwright-coverage/).
