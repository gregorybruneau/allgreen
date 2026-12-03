---
title: Pour les développeurs
description: Ce qu’Allgreen crée en termes Playwright, à quoi ressemble un fichier de plan, ce que donne l’export, et comment une équipe s’en sert.
sidebar:
  order: 2
---

Allgreen est une couche au-dessus de [Playwright Test](https://playwright.dev/docs/intro), figée à la version 1.65.1. Les plans sont de simples fichiers ; une exécution est `playwright test` ; l’export est un projet Playwright standard.

## Les mots, en Playwright

| Allgreen | Playwright |
| --- | --- |
| Projet | [`playwright.config.ts`](https://playwright.dev/docs/test-configuration), un [project](https://playwright.dev/docs/test-projects) par navigateur et appareil |
| Plan | un `test(…)` |
| Étape | un [`test.step`](https://playwright.dev/docs/api/class-test#test-step), nommé par sa phrase |
| Élément | un [locator](https://playwright.dev/docs/locators) : rôle et nom d’abord, puis libellé, texte, test id |
| Vérification | une [assertion](https://playwright.dev/docs/test-assertions) `expect` |
| Vérification d’apparence | [`toHaveScreenshot`](https://playwright.dev/docs/test-snapshots) |
| Exécution | [`playwright test`](https://playwright.dev/docs/test-cli) sur l’ordinateur de l’utilisateur |
| Téléphone ou tablette | un [appareil émulé](https://playwright.dev/docs/emulation#devices) |
| Secret | une variable d’environnement, `ALLGREEN_<NAME>` |
| Plan de connexion | un setup project dont les autres [dépendent](https://playwright.dev/docs/test-projects#dependencies), qui enregistre [`storageState`](https://playwright.dev/docs/auth) |

## Un plan, et ce qu’il devient

Un plan est un fichier JSON dans `allgreen/plans/`, lisible dans un diff Git :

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

L’export l’écrit ainsi :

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

## Comment une équipe s’en sert

- **Les plans sont la source.** Gardez le dossier du projet (avec `allgreen/`) dans Git. Les non-développeurs modifient les plans dans Allgreen ; les changements faits dans les fichiers exportés ne reviennent pas.
- **En CI, deux façons :**
  - **Exporter** et lancer le projet exporté avec `npx playwright test`, en le régénérant quand les plans changent. Vous avez tous les reporters Playwright (JUnit, HTML…). Voir [Exporter pour l’intégration continue](/allgreen/fr/teams/export-ci/).
  - **Ou lancer les plans directement** avec `npx allgreen run` : il sort avec le code 1 si un plan a échoué. Avant, `npx allgreen install-browsers` (et `npx playwright install-deps` sous Linux). Les secrets viennent de `allgreen/secrets.local.json`, que le pipeline écrit à partir de ses propres secrets, par exemple `{ "PASSWORD": "…" }`. Voir la [ligne de commande](/allgreen/fr/reference/cli/#allgreen-run).
- **Un autre environnement :** l’adresse du site est écrite dans le projet : `baseUrl` dans `allgreen/project.json` (**Adresse du site** dans l’app), `baseURL` dans le `playwright.config.ts` exporté. Pour tester un autre environnement, changez-la là, par exemple dans le pipeline avant l’exécution.

## Réglages dans Playwright

| Dans Allgreen | Dans Playwright |
| --- | --- |
| **Nouvelles tentatives après un échec** | [`retries`](https://playwright.dev/docs/test-retries) |
| **Patience** | [`actionTimeout`](https://playwright.dev/docs/api/class-testoptions#test-options-action-timeout) et le [délai d’`expect`](https://playwright.dev/docs/test-timeouts#expect-timeout) |
| **S’arrêter après ce nombre d’échecs** | [`maxFailures`](https://playwright.dev/docs/api/class-testconfig#test-config-max-failures) |
| **Le répéter** | [`repeatEach`](https://playwright.dev/docs/api/class-testconfig#test-config-repeat-each) |
| **Le regarder dans une fenêtre de navigateur** | [`headless`](https://playwright.dev/docs/api/class-testoptions#test-options-headless) désactivé |

Les plans s’exécutent en parallèle, avec le nombre de workers par défaut de Playwright (la moitié des cœurs du processeur). Pour les services de CI, voir le guide de Playwright sur l’[intégration continue](https://playwright.dev/docs/ci).

## Limites à connaître

Pas de plan dans un autre plan, pas d’exécutions pilotées par des données, un seul utilisateur connecté par exécution, pas encore de simulation du réseau ni d’appels d’API. La liste complète : [Couverture de Playwright](/allgreen/fr/reference/playwright-coverage/).
