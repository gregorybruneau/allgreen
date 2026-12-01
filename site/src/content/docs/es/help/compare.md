---
title: Allgreen y otras herramientas sin código
description: Allgreen es una capa sobre Playwright, no un rival. Cómo se compara con las otras herramientas sin código construidas sobre Playwright, según lo que cada proyecto dice de sí mismo.
sidebar:
  order: 2
---

**Allgreen no es una alternativa a Playwright: está construido sobre él.** Cada plan se ejecuta como un test real de Playwright, en los navegadores de Playwright, y se exporta como código Playwright normal y corriente. Si ya escribes tests de Playwright, Allgreen no los sustituye; deja que las personas a tu alrededor también escriban y lean tests.

Así que la comparación justa es con las otras herramientas que ponen una capa sin código sobre Playwright. Cada fila de abajo viene de las propias páginas del proyecto; un «?» significa que esas páginas no lo decían, no que la respuesta sea no.

## Lado a lado

<div class="compare">

| | Allgreen | WrightTest | Assuremind | INGenious |
| --- | --- | --- | --- | --- |
| Cómo se escribe un test | Pasos elegidos de listas o grabados en un navegador | Sin código | Pasos en inglés sencillo, convertidos en código por un modelo de IA | IDE «No Code/Low Code» |
| Dónde se ejecuta | Tu ordenador: app de escritorio o línea de comandos, sin cuenta | Servidor autoalojado (Docker Compose), con cuentas de usuario | Tu ordenador, sin cuenta; necesita un proveedor de IA (clave en la nube u Ollama en local) | ? |
| Navegadores | Chromium, Firefox, WebKit, y el Chrome o Edge instalado en el ordenador | Chromium citado como motor de ejecución | Chromium, Firefox, WebKit | Canales de Chrome y Edge citados; los demás no se indican |
| Móviles y tabletas | Todos los dispositivos que emula Playwright, y el tamaño de pantalla de ordenador que elijas | Preajustes (iPhone 15, Pixel 7, iPad, …) | iPhone, Pixel, iPad, Galaxy | Opciones de emulación (tamaño de ventana, táctil, móvil, agente de usuario) |
| Informe para alguien que no programa | Sí: pasa o falla por navegador y dispositivo, pasos como frases, capturas y vídeos | ? (resultados de los pasos, capturas, trazas, un panel) | ? (informes en su Studio; informes HTML de Allure) | ? (informes HTML y Extent) |
| Exportar como código Playwright | Sí: un zip desde la app, o `allgreen export` | Sí: `.spec.ts`, o un proyecto Playwright en zip | ? (genera código Playwright; exportación no indicada) | ? |
| Controlable por una IA (MCP) | Sí | Sí (servidor MCP local) | ? (usa Playwright MCP para escribir código; no se indica servidor MCP) | Sí (servidor MCP) |
| Idiomas de la interfaz | Inglés, francés, alemán, español, italiano | ? | ? | ? |
| Licencia | MIT | Código disponible (WrightTest Source-Available License v1.0) | Apache-2.0 | MIT |

</div>

Comprobado el 2026-11-28, a partir de estas fuentes:

- WrightTest: [README](https://github.com/AlexFilippov-it/wrighttest) y [LICENSE](https://github.com/AlexFilippov-it/wrighttest/blob/main/LICENSE).
- Assuremind: [README del paquete npm](https://www.npmjs.com/package/assuremind) y [sitio web](https://assuremind.in/).
- INGenious: [README](https://github.com/ing-bank/INGenious), [configuración de navegadores](https://ing-bank.github.io/ingenious-doc/browsertesting/config/), [informes](https://ing-bank.github.io/ingenious-doc/hiddengems/playwrightreporting/), [servidor MCP](https://ing-bank.github.io/ingenious-doc/ai/mcpserver/).

Los proyectos cambian rápido. Si una fila está desactualizada, [cuéntanoslo](/allgreen/es/help/faq/#informar-de-un-problema).

## En qué van por delante los demás

- **Un servidor compartido para un equipo**: WrightTest se ejecuta en un servidor con cuentas de usuario y un panel. Allgreen se ejecuta en el ordenador de cada persona; un equipo comparte los planes a través de la carpeta del proyecto (por ejemplo, en Git).
- **Escribir a partir de una frase**: Assuremind convierte una descripción en inglés sencillo en un test con un modelo de IA. En Allgreen eliges cada paso, o [pides a una IA conectada](/allgreen/es/ai/overview/) que escriba el plan por ti.
- **Más ajustes de emulación**: INGenious cita canales de Chrome y Edge y opciones de emulación como el táctil y el agente de usuario. Allgreen también se ejecuta en el Chrome o Edge de verdad y ajusta el idioma, la zona horaria, el modo oscuro y el tamaño de la pantalla del ordenador (consulta [Condiciones simuladas](/allgreen/es/reference/project-settings/#condiciones-simuladas)), pero tiene menos opciones de emulación y todavía no puede ajustar la ubicación (consulta [Cobertura de Playwright](/allgreen/es/reference/playwright-coverage/)).

## Límites honestos de Allgreen

- «Safari» significa WebKit controlado por Playwright, no el Safari real.
- «iPhone» significa emulación en un navegador de escritorio (tamaño de pantalla, táctil, agente de usuario), no un teléfono real.
- La grabadora funciona en Chromium con el tamaño Ordenador, graba acciones pero no comprobaciones, y puede perderse una acción muy rápida justo después de que cargue una página.
- Allgreen todavía no cubre todo lo que Playwright sabe hacer: [Cobertura de Playwright](/allgreen/es/reference/playwright-coverage/) enumera lo que está cubierto y lo que viene después.
