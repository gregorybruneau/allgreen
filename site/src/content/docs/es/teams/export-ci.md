---
title: Exportar para la integración continua
description: Convierte tus planes en un proyecto de Playwright estándar que un desarrollador puede ejecutar en cada cambio del sitio.
sidebar:
  order: 3
---

Para ejecutar tus planes en un servidor en cada cambio del sitio (integración continua, IC), **expórtalos** como un proyecto de Playwright estándar. Cualquier desarrollador y cualquier servicio de IC saben ejecutarlo. Para ejecutar los propios planes en la IC, mira [Para desarrolladores](/allgreen/es/teams/for-developers/#cómo-trabaja-un-equipo-con-ella).

## Exportar tus planes

En la página **Planes**, elige **Exportar a Playwright**. En un navegador, haz clic en **Descargar**: el zip, con el nombre de tu proyecto (`demo-shop-playwright.zip`), llega a las descargas de tu navegador. En la aplicación de escritorio, haz clic en **Elegir una carpeta…** y luego en **Exportar**: Allgreen guarda allí el zip, nunca encima de otro archivo, y **Mostrar en su carpeta** lo abre.

Desde la línea de comandos, en la carpeta del proyecto:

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

En la IC, define las variables `ALLGREEN_…` como secretos del servicio y añade estos comandos al flujo de trabajo. Para un informe JUnit o HTML, añaden un reporter de Playwright: `npx playwright test --reporter=junit`.

:::note
Las comprobaciones «tiene la misma apariencia» comparan con imágenes de referencia hechas en un tipo de sistema. En un sistema que aún no tiene ninguna (un servidor de IC con Linux, por ejemplo), el desarrollador las crea una vez con `npx playwright test --update-snapshots` y luego las conserva.
:::

:::caution
Playwright guarda una traza cuando una prueba falla, y puede registrar los valores escritos, secretos incluidos. Trata los resultados de la IC como los propios secretos.
:::

## Después de la exportación

La exportación es una copia en un solo sentido: después de cambiar un plan, vuelve a exportar. Mira [Para desarrolladores](/allgreen/es/teams/for-developers/) para el lado de Playwright.
