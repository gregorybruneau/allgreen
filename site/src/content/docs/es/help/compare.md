---
title: Allgreen y otras herramientas
description: Cómo se compara Allgreen con otras herramientas de Playwright sin código y con el codegen del propio Playwright, a partir de lo que cada proyecto dice de sí mismo.
sidebar:
  order: 2
---

Allgreen no es la única forma de crear pruebas de Playwright sin escribirlas a mano. Así se compara con los proyectos abiertos más cercanos, y con la grabadora del propio Playwright. Cada línea sale de las páginas del propio proyecto; un «?» significa que esas páginas no lo decían, no que la respuesta sea no.

## La tabla

| Proyecto | Sin código | Local, sin cuenta | Navegadores / dispositivos | Informe para alguien que no programa | Exportación a Playwright | Controlable por una IA (MCP) | Licencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| WrightTest | Sí | Autoalojado (Docker Compose); tiene cuentas de usuario | Chromium citado como motor de ejecución; dispositivos predefinidos (iPhone 15, Pixel 7, iPad, …) | ? (resultados por paso, capturas, trazas, un panel) | Sí (`.spec.ts` o un `.zip` de proyecto de Playwright) | Sí (servidor MCP local stdio) | Código fuente disponible (WrightTest Source-Available License v1.0) |
| Assuremind | Sí (pasos en inglés sencillo, convertidos en código por un modelo de IA) | Sí («No accounts, no cloud setup»); hace falta un proveedor de IA (clave de API en la nube u Ollama local) | Chromium, Firefox, WebKit; emulación de dispositivos (iPhone, Pixel, iPad, Galaxy) | ? (informes en su Studio; informes HTML de Allure) | ? (genera código de Playwright; exportación no indicada) | ? (usa Playwright MCP para generar código; servidor MCP no indicado) | Apache-2.0 |
| INGenious | «No Code/Low Code» (un IDE) | ? | Canales Chrome y Edge citados; otros no indicados; opciones de emulación (ventana, tacto, móvil, agente de usuario) | ? (informes HTML y Extent integrados) | ? | Sí (servidor MCP) | MIT |
| Playwright codegen | No: graba tus acciones como código de prueba | Sí (una CLI local, sin cuenta) | Chromium, Firefox, WebKit (`--browser`); emulación de dispositivos (`--device`) | ? (genera código) | Sí (JavaScript, Python, C#, Java) | ? | Apache-2.0 |
| Allgreen | Sí | Sí | Chromium, Firefox, WebKit; Ordenador y los dispositivos emulados de Playwright (Firefox no tiene emulación móvil) | Sí (correcto/fallido por navegador y dispositivo, pasos como frases, capturas) | Sí (`allgreen export`) | Sí (`allgreen mcp`) | MIT |

«?» significa que las páginas del propio proyecto no lo decían. Comprobado el 2026-11-28, a partir de estas fuentes:

- WrightTest: [README](https://github.com/AlexFilippov-it/wrighttest) y [LICENSE](https://github.com/AlexFilippov-it/wrighttest/blob/main/LICENSE).
- Assuremind: [README del paquete npm](https://www.npmjs.com/package/assuremind) y [sitio web](https://assuremind.in/).
- INGenious: [README](https://github.com/ing-bank/INGenious), [configuración de navegadores](https://ing-bank.github.io/ingenious-doc/browsertesting/config/), [informes](https://ing-bank.github.io/ingenious-doc/hiddengems/playwrightreporting/), [servidor MCP](https://ing-bank.github.io/ingenious-doc/ai/mcpserver/).
- Playwright codegen: [documentación](https://playwright.dev/docs/codegen), `npx playwright codegen --help` (Playwright 1.65.1), [licencia](https://github.com/microsoft/playwright/blob/main/LICENSE).

Los proyectos cambian rápido. Si una línea está desactualizada, [avísanos](/allgreen/es/help/faq/#informar-de-un-problema).

## Allgreen y el codegen de Playwright

[Codegen](https://playwright.dev/docs/codegen) es la grabadora que viene con Playwright: recorres tu sitio haciendo clic, y escribe el código de la prueba por ti. **Grabar en el navegador** en Allgreen usa exactamente la misma grabadora, pero convierte tus acciones en pasos en lenguaje claro en lugar de código.

Lo que cambia:

- **Lo que obtienes**: codegen te da código, para que un desarrollador lo guarde y lo edite. Allgreen te da un plan de frases que editas con menús, y puede [exportarlo](/allgreen/es/teams/export-ci/) como código de Playwright cuando lo quieras.
- **Comprobaciones**: la grabadora de Allgreen graba solo acciones; las comprobaciones las añades en el editor, desde una lista (consulta [Comprobaciones](/allgreen/es/write/checks/)).
- **Ejecutar y leer**: codegen se queda en el código; lo ejecutas con Playwright y lees el informe de Playwright. Allgreen ejecuta los planes en cada navegador y dispositivo del proyecto y muestra un informe en lenguaje claro.
- **Contraseñas**: Allgreen guarda lo que escribes en un campo de contraseña como un [secreto](/allgreen/es/write/sign-in-and-secrets/), nunca en el plan.

Lo que es igual: los dos se ejecutan en tu ordenador, no necesitan cuenta y usan los navegadores de Playwright.

## Los límites de Allgreen, con franqueza

- «Safari» significa WebKit controlado por Playwright, no el Safari real.
- «iPhone» significa emulación en un navegador de escritorio (tamaño de pantalla, tacto, agente de usuario), no un teléfono real.
- La grabadora funciona en Chromium con el tamaño Ordenador, graba acciones pero no comprobaciones, y puede perderse una acción muy rápida justo después de que cargue una página.
- Allgreen todavía no cubre todo lo que puede hacer Playwright: [Cobertura de Playwright](/allgreen/es/reference/playwright-coverage/) lista lo que está cubierto y lo que viene después.
