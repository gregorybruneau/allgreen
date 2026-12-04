---
title: Seguridad y privacidad de un vistazo
description: Lo que Allgreen guarda en tu ordenador, lo que sale de él y cuándo. Sin cuenta, sin rastreo.
sidebar:
  order: 1
---

Allgreen funciona en tu ordenador. No hay cuenta de Allgreen, ni servidor de Allgreen, ni nube. Tus planes, tus secretos y tus informes se quedan contigo.

## Lo que se queda en tu ordenador

- **Tus planes y los ajustes del proyecto:** archivos en la carpeta `allgreen/` de tu proyecto.
- **Tus secretos:** en el llavero de tu ordenador con la aplicación de escritorio, o en un archivo privado de tu proyecto con la línea de comandos. Consulta [Secretos](/allgreen/es/security/secrets/).
- **Tus ejecuciones:** informes, capturas, vídeos y trazas. Con la aplicación de escritorio, se guardan en la carpeta de datos de la aplicación; con la línea de comandos, en `.allgreen/runs/` dentro de la carpeta de tu proyecto.
- **La propia aplicación:** su ventana solo habla con su propio servidor local, en tu ordenador. Consulta [El servidor local](/allgreen/es/security/local-server/).

## Lo que sale de tu ordenador, y cuándo

Solo cuatro cosas llegan a internet, y solo cuando las usas:

1. **El sitio que pruebas.** Cuando se ejecuta un plan, o cuando grabas en el navegador, un navegador real visita tu sitio, como lo harías tú. También carga lo que tu sitio cargue de otros lugares (fuentes, mapas, formularios de pago…).
2. **Las descargas de navegadores.** Cuando instalas los navegadores (la página **Navegadores** de la aplicación, o `allgreen install-browsers`), Playwright descarga Chromium, Firefox, WebKit y la herramienta que graba los vídeos. Con la línea de comandos, `npx allgreen` también descarga Allgreen desde npm.
3. **La IA, si conectas una.** Lo que lee la IA (planes, resultados, capturas) va a su proveedor. No va nada allí a menos que conectes una IA. Consulta [Lo que ve la IA](/allgreen/es/ai/what-the-ai-sees/).
4. **La búsqueda de una nueva versión, en la aplicación de escritorio.** Al abrirse, la aplicación pregunta a GitHub cuál es la última versión de Allgreen, y te avisa si es más reciente que la tuya. No envía nada sobre ti ni sobre tus proyectos.

Un enlace en el que haces clic en Allgreen, como uno a esta documentación, se abre en tu navegador habitual.

## Sin rastreo

:::note
Allgreen no tiene telemetría, ni analítica, ni informes de fallos. Aparte de la búsqueda de una nueva versión de la aplicación de escritorio al abrirse, no pregunta nada a nadie. Los iconos y la interfaz de la aplicación forman parte de ella: no se descarga nada para mostrar una página.
:::

## Los límites de confianza

- **El servidor local** solo responde a las propias páginas de la aplicación, en este ordenador. Consulta [El servidor local](/allgreen/es/security/local-server/).
- **Los secretos** nunca aparecen en los planes, los informes ni los mensajes. Consulta [Secretos](/allgreen/es/security/secrets/).
- **La IA** solo llega a los proyectos que le diste, y nunca lee el valor de un secreto. Consulta [Lo que ve la IA](/allgreen/es/ai/what-the-ai-sees/).

¿Has encontrado un problema? Consulta [Informar de un problema de seguridad](/allgreen/es/security/report-a-problem/).
