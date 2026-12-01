---
title: Qué es Allgreen
description: Las pocas palabras que usa Allgreen (proyecto, plan, paso, comprobación, ejecución, informe, secreto, plan de inicio de sesión) y qué es cada una en Playwright.
sidebar:
  order: 1
---

Allgreen es una interfaz gráfica para Playwright: una aplicación para probar tu sitio web sin escribir código. Describes lo que hace un visitante, en lenguaje claro; Allgreen lo hace en navegadores reales y te dice, en lenguaje claro, qué funcionó y qué no.

Por debajo, todo lo que creas es una prueba estándar de [Playwright](https://playwright.dev/). No necesitas conocer Playwright para usar Allgreen, pero si un desarrollador de tu equipo lo conoce, esta página os da los dos vocabularios.

## Las palabras, de un vistazo

- **Proyecto**: tu sitio web, su dirección, y los navegadores y dispositivos en los que probarlo.
  - **Plan**: un recorrido por el sitio, como «Comprar una taza» o «Iniciar sesión».
    - **Paso**: una cosa que hace un visitante, como Hacer clic en el botón «Añadir al carrito».
    - **Comprobación**: una cosa que debe ser cierta, como Comprobar que «1 artículo» está visible.
  - **Plan de inicio de sesión**: el plan que inicia sesión, ejecutado antes que los demás.
  - **Secretos**: contraseñas y otros valores guardados aparte de los planes.
- **Ejecución**: todos los planes, en cada navegador y dispositivo del proyecto.
  - **Informe**: el resultado de una ejecución, una línea por plan, una columna por navegador y dispositivo.

## Proyecto

Un **proyecto** es el sitio web que pruebas: su **Dirección del sitio**, los navegadores (Chromium, Firefox, WebKit) y los dispositivos (un ordenador, teléfonos, tabletas) en los que lo pruebas, y algunos ajustes de ejecución. Vive en una carpeta `allgreen`, con tus planes, para que puedas copiarlo, compartirlo o guardarlo en git.

En Playwright, el proyecto es el archivo de [configuración](https://playwright.dev/docs/test-configuration), `playwright.config.ts`.

Consulta [Tu primer proyecto](/allgreen/es/start/first-project/) y [Ajustes del proyecto](/allgreen/es/reference/project-settings/).

## Plan

Un **plan** es un recorrido por tu sitio, de principio a fin: ir a la tienda, añadir una taza al carrito, comprobar que el carrito dice «1 artículo». Cada plan es un archivo en `allgreen/plans/`.

En Playwright, un plan es una **prueba**: un `test(…)` en un archivo de pruebas.

Consulta [Tu primer plan](/allgreen/es/start/first-plan/).

## Paso

Un **paso** es una cosa que hace un visitante: ir a una página, hacer clic en un botón, rellenar un campo, elegir en una lista. Lo eliges en menús, y Allgreen te lo muestra como una frase. La mayoría de los pasos actúan sobre un **elemento** de la página, que describes como se lo describirías a un compañero: «el botón **Iniciar sesión**».

En Playwright, cada paso es un [`test.step`](https://playwright.dev/docs/api/class-test#test-step), con su frase como nombre, y un elemento es un [locator](https://playwright.dev/docs/locators).

Consulta [Escribir pasos](/allgreen/es/write/steps/) y [Encontrar el elemento correcto](/allgreen/es/write/elements/).

## Comprobación

Una **comprobación** es un paso que pasa o falla: «se muestra el mensaje de confirmación», «la dirección termina en /gracias», «la página tiene la misma apariencia que la última vez». Las comprobaciones son lo que hace útil un plan: sin ellas, un plan solo demuestra que los clics funcionaron.

En Playwright, una comprobación es una [aserción](https://playwright.dev/docs/test-assertions) `expect`, como [`toBeVisible`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-be-visible).

Consulta [Comprobaciones](/allgreen/es/write/checks/) y [Comprobaciones de apariencia](/allgreen/es/write/looks/).

## Ejecución

Una **ejecución** reproduce tus planes en navegadores reales, en tu ordenador, en **cada navegador con cada dispositivo** del proyecto. Tres navegadores y dos dispositivos dan seis resultados por plan.

En Playwright, una ejecución es [`playwright test`](https://playwright.dev/docs/test-cli), con un [proyecto](https://playwright.dev/docs/test-projects#configure-projects-for-multiple-browsers) por cada par de navegador y dispositivo. Los teléfonos y tabletas son los [dispositivos emulados](https://playwright.dev/docs/emulation#devices) de Playwright.

Consulta [Ejecutar tus planes](/allgreen/es/run/running/).

## Informe

El **informe** muestra el resultado de una ejecución en lenguaje claro: una línea por plan, una columna por navegador y dispositivo, y **Correcto** o **Fallido** en cada casilla. Una casilla fallida nombra el paso que falló, dice por qué en una frase, y muestra una captura, un vídeo y la traza.

En términos de Playwright, el informe se construye a partir de los resultados de las pruebas, con la [captura](https://playwright.dev/docs/screenshots), el [vídeo](https://playwright.dev/docs/videos) y la [traza](https://playwright.dev/docs/trace-viewer) que Playwright guarda de una prueba fallida.

Consulta [Ejecutar y leer el informe](/allgreen/es/start/run-and-report/) y [Entender un fallo](/allgreen/es/run/understand-a-failure/).

## Secreto

Un **secreto** es un valor que un plan usa pero que no debe estar escrito en él: una contraseña, un número de tarjeta para un pago de prueba. Los planes lo usan por su nombre (por ejemplo `PASSWORD`); su valor se queda en tu ordenador, y nunca se muestra ni se exporta.

En Playwright, un secreto es una variable de entorno (`ALLGREEN_PASSWORD`) que lee la prueba.

Consulta [Secretos e inicio de sesión](/allgreen/es/write/sign-in-and-secrets/).

## Plan de inicio de sesión

El **plan de inicio de sesión** es el plan que inicia sesión. Se ejecuta primero, y todos los demás planes empiezan con la sesión que abrió ya iniciada, así que escribes los pasos de inicio de sesión una sola vez.

En Playwright, es un proyecto de preparación del que los demás [dependen](https://playwright.dev/docs/test-projects#dependencies), que guarda su sesión con [`storageState`](https://playwright.dev/docs/api/class-testoptions#test-options-storage-state): el patrón de [autenticación](https://playwright.dev/docs/auth) de Playwright.

Consulta [El plan de inicio de sesión](/allgreen/es/write/sign-in-and-secrets/#el-plan-de-inicio-de-sesión).

## Siguiente

[Instalar Allgreen](/allgreen/es/start/install/).
