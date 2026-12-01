---
title: Exportar para la integración continua
description: Convierte tus planes en un proyecto de Playwright estándar que un desarrollador puede ejecutar en cada cambio del sitio.
sidebar:
  order: 1
---

Puede que tu equipo quiera que tus planes se ejecuten solos cada vez que cambia el sitio, en un servidor, como parte de la «integración continua» (IC). Allgreen no se ejecuta allí por sí mismo. En su lugar, **exporta** tus planes como un proyecto de Playwright estándar, que cualquier desarrollador y cualquier servicio de IC saben ejecutar.

## Exportar tus planes

En la página **Planes**, elige **Exportar a Playwright**. En **Guardar el zip en**, indica una carpeta (Descargas, por ejemplo), o usa **Elegir una carpeta…** en la aplicación de escritorio, y luego **Exportar**. Allgreen guarda allí un zip con el nombre de tu proyecto (`demo-shop-playwright.zip`), nunca encima de otro archivo. En la aplicación de escritorio, **Mostrar en su carpeta** lo abre.

También puedes exportar desde la línea de comandos. En la carpeta de tu proyecto (la que contiene `allgreen/`), ejecuta:

```sh
npx allgreen export playwright-tests
```

Esto escribe cada plan en una carpeta nueva llamada `playwright-tests`. La carpeta tiene que ser nueva o estar vacía.

Para exportar solo algunos planes, nómbralos (el nombre de archivo del plan, sin `.json`):

```sh
npx allgreen export playwright-tests checkout add-to-cart
```

El plan de inicio de sesión también se exporta siempre. Los nombres de los pasos en las pruebas están en inglés; añade `--lang es` (o `fr`, `de`, `it`) para otro idioma. Consulta la [referencia de la línea de comandos](/allgreen/es/reference/cli/#allgreen-export).

## Lo que contiene la exportación

| Archivo o carpeta | Qué es |
| --- | --- |
| `playwright.config.ts` | Los ajustes del proyecto: dirección del sitio, navegadores y dispositivos, nuevos intentos, paciencia, detenerse tras los fallos, contraseña del sitio. |
| `tests/` | Un archivo de prueba por plan, con cada paso nombrado con su frase. Se incluyen los avisos que cerrar y los errores de la página de **Avisos e imprevistos**. |
| `files/` | Los archivos que suben tus planes, si los hay. |
| `references/` | Las imágenes de referencia de tus comprobaciones «tiene la misma apariencia», si las hay. |
| `README.md` | Cómo instalar y ejecutar las pruebas, y qué secretos definir. |
| `.gitignore` | Deja los resultados de Playwright fuera de Git. |

Los **valores** de los secretos nunca se exportan. Cada secreto se convierte en un ajuste que el desarrollador da al ejecutar las pruebas: el secreto `PASSWORD` se convierte en la variable de entorno `ALLGREEN_PASSWORD`. El `README.md` exportado los lista.

## Cómo lo ejecuta un desarrollador

Entrega la carpeta a un desarrollador. Necesita Node, y luego:

```sh
npm i -D @playwright/test@1.65.1
npx playwright install
npx playwright test
```

En la IC, define las variables `ALLGREEN_…` como secretos del servicio y añade estos comandos al flujo de trabajo.

:::note
Las comprobaciones «tiene la misma apariencia» comparan con imágenes de referencia hechas en un tipo de sistema. En un sistema que aún no tiene ninguna (un servidor de IC con Linux, por ejemplo), el desarrollador las crea una vez con `npx playwright test --update-snapshots` y luego las conserva.
:::

:::caution
Playwright guarda una traza cuando una prueba falla, y puede registrar los valores escritos, secretos incluidos. Trata los resultados de la IC como los propios secretos.
:::

## Por qué los informes JUnit y HTML se dejan a la exportación

El informe propio de Allgreen está escrito para personas: lenguaje claro, una línea por plan, capturas. Las herramientas de IC quieren otros formatos, como archivos JUnit o el informe HTML de Playwright. Playwright ya los hace muy bien, y el proyecto exportado es Playwright puro: el desarrollador elige el formato que necesita, por ejemplo `npx playwright test --reporter=junit`. Allgreen mantiene su propio informe sencillo en lugar de copiarlos.

## Después de la exportación

La exportación es una copia. Si cambias un plan en Allgreen, vuelve a exportar en una carpeta nueva y sustituye las pruebas antiguas. Los cambios que un desarrollador hace en los archivos exportados no vuelven a Allgreen.

:::note[Bajo el capó]
La exportación es un proyecto estándar de Playwright Test: una [configuración](https://playwright.dev/docs/test-configuration) con un [proyecto](https://playwright.dev/docs/test-projects) por navegador y dispositivo, una prueba por plan y un [`test.step`](https://playwright.dev/docs/api/class-test#test-step) por paso. La guía de Playwright sobre la [integración continua](https://playwright.dev/docs/ci) explica cómo ejecutarlo en un servicio de IC, y sus [reporters](https://playwright.dev/docs/test-reporters) dan resultados JUnit o HTML.
:::
