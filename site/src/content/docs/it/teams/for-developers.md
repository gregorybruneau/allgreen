---
title: Per gli sviluppatori
description: "Cosa produce Allgreen in termini di Playwright, che aspetto ha un file di piano, cosa dà l’esportazione e come lavora un team."
sidebar:
  order: 2
---

Allgreen è uno strato sopra [Playwright Test](https://playwright.dev/docs/intro), fissato alla versione 1.65.1. I piani sono semplici file; un’esecuzione è `playwright test`; l’esportazione è un progetto Playwright standard.

## Le parole, in Playwright

| Allgreen | Playwright |
| --- | --- |
| Progetto | [`playwright.config.ts`](https://playwright.dev/docs/test-configuration), un [project](https://playwright.dev/docs/test-projects) per browser e dispositivo |
| Piano | un `test(…)` |
| Passaggio | un [`test.step`](https://playwright.dev/docs/api/class-test#test-step), chiamato con la sua frase |
| Elemento | un [locator](https://playwright.dev/docs/locators): prima ruolo e nome, poi etichetta, testo, test id |
| Verifica | un’[asserzione](https://playwright.dev/docs/test-assertions) `expect` |
| Verifica dell’aspetto | [`toHaveScreenshot`](https://playwright.dev/docs/test-snapshots) |
| Esecuzione | [`playwright test`](https://playwright.dev/docs/test-cli) sul computer dell’utente |
| Telefono o tablet | un [dispositivo emulato](https://playwright.dev/docs/emulation#devices) |
| Segreto | una variabile d’ambiente, `ALLGREEN_<NOME>` |
| Piano di accesso | un progetto di preparazione da cui gli altri [dipendono](https://playwright.dev/docs/test-projects#dependencies), che salva lo [`storageState`](https://playwright.dev/docs/auth) |

## Un piano, e cosa diventa

Un piano è un file JSON in `allgreen/plans/`, leggibile in un diff di Git:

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

L’esportazione lo scrive così:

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

## Come lavora un team

- **I piani sono la fonte.** Tieni in Git la cartella del progetto (con `allgreen/`). Chi non è sviluppatore modifica i piani in Allgreen; le modifiche ai file esportati non tornano indietro.
- **Nella CI, due modi:**
  - **Esporta** ed esegui il progetto esportato con `npx playwright test`, rigenerandolo quando i piani cambiano. Hai tutti i reporter di Playwright (JUnit, HTML…). Vedi [Esportare per l’integrazione continua](/allgreen/it/teams/export-ci/).
  - **Oppure esegui direttamente i piani** con `npx allgreen run`: esce con 1 se un piano non è riuscito. Prima, `npx allgreen install-browsers` (e `npx playwright install-deps` su Linux). I segreti vengono da `allgreen/secrets.local.json`, che la pipeline scrive a partire dai suoi segreti, per esempio `{ "PASSWORD": "…" }`. Vedi la [riga di comando](/allgreen/it/reference/cli/#allgreen-run).
- **Un altro ambiente:** l’indirizzo del sito è scritto nel progetto: `baseUrl` in `allgreen/project.json` (**Indirizzo del sito** nell’app), `baseURL` nel `playwright.config.ts` esportato. Per testare un altro ambiente, cambialo lì, per esempio nella pipeline prima dell’esecuzione.

## Impostazioni in Playwright

| In Allgreen | In Playwright |
| --- | --- |
| **Nuovi tentativi dopo un errore** | [`retries`](https://playwright.dev/docs/test-retries) |
| **Pazienza** | [`actionTimeout`](https://playwright.dev/docs/api/class-testoptions#test-options-action-timeout) e il [timeout di `expect`](https://playwright.dev/docs/test-timeouts#expect-timeout) |
| **Fermati dopo questo numero di errori** | [`maxFailures`](https://playwright.dev/docs/api/class-testconfig#test-config-max-failures) |
| **Ripetilo** | [`repeatEach`](https://playwright.dev/docs/api/class-testconfig#test-config-repeat-each) |
| **Guardalo in una finestra del browser** | [`headless`](https://playwright.dev/docs/api/class-testoptions#test-options-headless) disattivato |

I piani vengono eseguiti in parallelo, con il numero di worker predefinito di Playwright (metà dei core della CPU). Per i servizi di CI, vedi la guida di Playwright all’[integrazione continua](https://playwright.dev/docs/ci).

## Limiti da conoscere

Nessun piano dentro un altro piano, nessuna esecuzione guidata dai dati, un solo utente connesso per esecuzione, per ora nessuna simulazione della rete né chiamate API. L’elenco completo: [Copertura di Playwright](/allgreen/it/reference/playwright-coverage/).
