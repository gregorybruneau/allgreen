---
title: Para desarrolladores
description: "Lo que hace Allgreen en términos de Playwright, cómo es un archivo de plan, lo que da la exportación y cómo trabaja un equipo con ella."
sidebar:
  order: 2
---

Allgreen es una capa sobre [Playwright Test](https://playwright.dev/docs/intro), fijada en la versión 1.65.1. Los planes son archivos sencillos; una ejecución es `playwright test`; la exportación es un proyecto de Playwright estándar.

## Las palabras, en Playwright

| Allgreen | Playwright |
| --- | --- |
| Proyecto | [`playwright.config.ts`](https://playwright.dev/docs/test-configuration), un [proyecto](https://playwright.dev/docs/test-projects) por navegador y dispositivo |
| Plan | un `test(…)` |
| Paso | un [`test.step`](https://playwright.dev/docs/api/class-test#test-step), con su frase como nombre |
| Elemento | un [locator](https://playwright.dev/docs/locators): primero rol y nombre, luego etiqueta, texto, test id |
| Comprobación | una [aserción](https://playwright.dev/docs/test-assertions) `expect` |
| Comprobación de apariencia | [`toHaveScreenshot`](https://playwright.dev/docs/test-snapshots) |
| Ejecución | [`playwright test`](https://playwright.dev/docs/test-cli) en el ordenador del usuario |
| Teléfono o tableta | un [dispositivo emulado](https://playwright.dev/docs/emulation#devices) |
| Secreto | una variable de entorno, `ALLGREEN_<NOMBRE>` |
| Plan de inicio de sesión | un proyecto de preparación del que los demás [dependen](https://playwright.dev/docs/test-projects#dependencies), que guarda el [`storageState`](https://playwright.dev/docs/auth) |

## Un plan, y en qué se convierte

Un plan es un archivo JSON en `allgreen/plans/`, legible en un diff de Git:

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

La exportación lo escribe así:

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

## Cómo trabaja un equipo con ella

- **Los planes son la fuente.** Guarda la carpeta del proyecto (con `allgreen/`) en Git. Quienes no son desarrolladores editan los planes en Allgreen; los cambios en los archivos exportados no vuelven.
- **En la IC, de dos maneras:**
  - **Exportar** y ejecutar el proyecto exportado con `npx playwright test`, regenerándolo cuando cambian los planes. Tienes todos los reporters de Playwright (JUnit, HTML…). Mira [Exportar para la integración continua](/allgreen/es/teams/export-ci/).
  - **O ejecutar los planes directamente** con `npx allgreen run`: termina con código 1 si un plan falló. Antes, `npx allgreen install-browsers` (y `npx playwright install-deps` en Linux). Los secretos vienen de `allgreen/secrets.local.json`, que el flujo de trabajo escribe a partir de sus propios secretos, por ejemplo `{ "PASSWORD": "…" }`. Mira la [línea de comandos](/allgreen/es/reference/cli/#allgreen-run).
- **Otro entorno:** la dirección del sitio está escrita en el proyecto: `baseUrl` en `allgreen/project.json` (**Dirección del sitio** en la aplicación), `baseURL` en el `playwright.config.ts` exportado. Para probar otro entorno, cámbiala ahí, por ejemplo en el flujo de trabajo antes de la ejecución.

## Ajustes en Playwright

| En Allgreen | En Playwright |
| --- | --- |
| **Nuevos intentos tras un fallo** | [`retries`](https://playwright.dev/docs/test-retries) |
| **Paciencia** | [`actionTimeout`](https://playwright.dev/docs/api/class-testoptions#test-options-action-timeout) y el [tiempo de espera de `expect`](https://playwright.dev/docs/test-timeouts#expect-timeout) |
| **Detenerse tras este número de fallos** | [`maxFailures`](https://playwright.dev/docs/api/class-testconfig#test-config-max-failures) |
| **Repetirlo** | [`repeatEach`](https://playwright.dev/docs/api/class-testconfig#test-config-repeat-each) |
| **Verlo en una ventana del navegador** | [`headless`](https://playwright.dev/docs/api/class-testoptions#test-options-headless) desactivado |

Los planes se ejecutan en paralelo, con el número de workers por defecto de Playwright (la mitad de los núcleos de la CPU). Para los servicios de IC, mira la guía de Playwright sobre la [integración continua](https://playwright.dev/docs/ci).

## Límites que conviene conocer

Ningún plan dentro de otro plan, ninguna ejecución guiada por datos, un solo usuario con sesión iniciada por ejecución, y todavía sin simular la red ni llamadas a API. La lista completa: [Cobertura de Playwright](/allgreen/es/reference/playwright-coverage/).
