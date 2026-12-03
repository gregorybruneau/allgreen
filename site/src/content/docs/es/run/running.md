---
title: Ejecutar tus planes
description: Elige navegadores y dispositivos, ejecuta todos los planes o uno solo, mira una ejecución, repite un plan y consulta el historial de ejecuciones.
sidebar:
  order: 1
---

Una ejecución reproduce tus planes en navegadores reales, en tu ordenador, y te da un informe en lenguaje claro.

## Navegadores y dispositivos

En **Ajustes del proyecto**, en **Navegadores y dispositivos**, elige:

- **Navegadores**: Chromium (el motor de Chrome y Edge), Firefox y WebKit (el motor sobre el que está construido Safari). Elige al menos uno.
- **Dispositivos**: **Ordenador** (una ventana de escritorio) y cualquier teléfono o tableta que Playwright conozca, como iPhone 15 o Pixel 7. Elige al menos uno.

Cada plan se ejecuta en **cada navegador con cada dispositivo**. Tres navegadores y dos dispositivos dan seis resultados por plan.

:::note
Los teléfonos y tabletas se **emulan**: Allgreen da al navegador el tamaño de pantalla, el tacto y la identidad del teléfono. Se parece mucho a un teléfono real, pero no lo es. Del mismo modo, WebKit no es el Safari real. Firefox no puede emular teléfonos: esos resultados muestran **N/A**.
:::

## Ejecutar todos los planes, o uno

- **Todos:** en la página **Planes**, haz clic en **Ejecutar todo**.
- **Uno solo:** en la página **Planes**, haz clic en el botón de ejecutar de su fila. O abre el plan y haz clic en **Ejecutar este plan**.

Si el proyecto tiene un plan de inicio de sesión, siempre se ejecuta primero, incluso cuando ejecutas un solo plan (consulta [Secretos e inicio de sesión](/allgreen/es/write/sign-in-and-secrets/)).

El informe se abre y se actualiza solo mientras se ejecutan los planes. Puedes **Detener la ejecución** en cualquier momento. Solo hay una ejecución a la vez.

Durante la ejecución, una barra muestra cuántos resultados han terminado, y el **Registro** de debajo muestra los últimos pasos en cuanto empiezan, y luego cada plan correcto o fallido en cada navegador y dispositivo. Cada paso muestra cuánto ha tardado una vez terminado.

![Un informe en el que todos los planes pasaron](../../../../assets/screens/es/report-pass.png)

El informe tiene una línea por plan y una columna por navegador y dispositivo. Cada resultado dice **Correcto**, **Fallido**, **Correcto, inestable**, **No ejecutado** o **N/A**. Haz clic en un resultado fallido para ver el paso que falló, una captura de la página en ese momento, el vídeo del intento fallido y la traza (para un desarrollador). Desde ahí puedes **Volver a ejecutar este plan**, y desde el informe **Volver a ejecutar los planes con fallos**. Consulta [Entender un fallo](/allgreen/es/run/understand-a-failure/).

Desde la línea de comandos, `allgreen run` hace lo mismo: consulta la [referencia de la línea de comandos](/allgreen/es/reference/cli/).

Para enviar el resultado de una ejecución a alguien, mira [Compartir un informe](/allgreen/es/run/share-a-report/).

## Ejecutar de otra forma…

En el editor del plan, **Ejecutar de otra forma…** ofrece otras tres maneras de ejecutar el plan abierto.

### Verlo en una ventana del navegador

Elige **Verlo en una ventana del navegador**, y luego un **Navegador** y un **Dispositivo**. El plan se ejecuta en una ventana que puedes ver, a cámara lenta, en ese único navegador y dispositivo, sin nuevos intentos. Sirve para entender lo que hace realmente un plan.

Activa **Paso a paso** para que se detenga antes de cada paso. El informe muestra el paso que está a punto de ejecutarse; haz clic en **Continuar** para reproducirlo, o en **Reproducir todo** para dejar que siga el resto. La ventana del navegador te espera todo el tiempo que quieras.

### Repetirlo

Elige **Repetirlo** y **Cuántas veces** (de 2 a 10). El plan se ejecuta ese número de veces en cada navegador y dispositivo, sin nuevos intentos, para que veas si pasa siempre o solo a veces.

### Una captura en cada paso

Elige **Para un informe que enviar: una captura en cada paso**. El plan se ejecuta en cada navegador y dispositivo, un poco más lento, con una captura después de cada paso. Úsalo antes de exportar un informe: mira [Compartir un informe](/allgreen/es/run/share-a-report/).

## Ajustes de ejecución

En **Ajustes del proyecto**, en **Ejecución**:

| Ajuste | Qué hace | Por defecto |
| --- | --- | --- |
| **Nuevos intentos tras un fallo** | Un plan que falla se vuelve a intentar este número de veces (0, 1 o 2). Si un nuevo intento pasa, el plan cuenta como **Correcto, inestable**. | 1 |
| **Paciencia (segundos)** | Cuánto tiempo espera un paso a un elemento o una comprobación antes de fallar, de 1 a 60. | Vacío: 10 segundos para una acción, 5 para una comprobación |
| **Detenerse tras este número de fallos** | La ejecución se detiene en cuanto han fallado este número de resultados (un plan en un navegador y un dispositivo). | Vacío: la ejecución llega hasta el final |

:::tip
Sube la **Paciencia** si tu sitio es lento, por ejemplo un servidor de pruebas. No añadas pasos **Esperar un momento** en su lugar: cada paso ya espera a que la página esté lista.
:::

## Lo que el sitio ve del visitante

Para probar tu sitio en otro idioma o zona horaria, o en modo oscuro, rellena **Lo que el sitio ve del visitante** en **Ajustes del proyecto**. Para una pantalla de ordenador grande, o el Google Chrome o Microsoft Edge de verdad, ajusta **Tamaño de la pantalla del ordenador** o **Los planes Chromium se ejecutan en** en **Navegadores y dispositivos**. Se aplican a todos los planes. Consulta [Lo que el sitio ve del visitante](/allgreen/es/reference/project-settings/#lo-que-el-sitio-ve-del-visitante).

## Resultados inestables

Un plan que falló una vez y luego pasó en un nuevo intento muestra **Correcto, inestable**. Funciona, pero no de forma fiable. El informe los cuenta: «1 plan pasó solo al segundo intento».

Causas habituales:

- El sitio a veces es lento. Sube la **Paciencia**.
- Un paso actúa demasiado pronto, antes de que la página esté lista. Añade, antes de ese paso, **Esperar a que…** aparezca un elemento.
- Un paso designa un elemento de forma demasiado vaga y a veces atrapa otro. Hazlo más preciso.

Para comprobar un arreglo, usa **Ejecutar de otra forma…** y luego **Repetirlo**, 10 veces.

## Historial de ejecuciones

La página **Ejecuciones** lista cada ejecución, la más reciente primero: **Todo en verde**, **Con fallos**, **En curso** o **Interrumpida** (una ejecución que se detuvo antes del final, por ejemplo porque se cerró Allgreen). Haz clic en una ejecución para abrir su informe.

La página Planes también muestra, para cada plan, cuándo pasó o falló por última vez.

Cada ejecución se guarda con sus capturas, vídeos y archivos descargados. Con la línea de comandos, las ejecuciones se guardan en `.allgreen/runs/` dentro de la carpeta de tu proyecto: elimina las carpetas de ejecuciones antiguas para liberar espacio. Consulta [dónde se guardan los archivos](/allgreen/es/help/faq/#dónde-se-guardan-mis-archivos).

:::note[Bajo el capó]
Una ejecución es [`playwright test`](https://playwright.dev/docs/test-cli) en tu ordenador. Cada par de navegador y dispositivo es un [proyecto](https://playwright.dev/docs/test-projects#configure-projects-for-multiple-browsers) de Playwright, con los [navegadores](https://playwright.dev/docs/browsers) de Playwright y su [emulación de dispositivos](https://playwright.dev/docs/emulation#devices). **Nuevos intentos tras un fallo** es [`retries`](https://playwright.dev/docs/api/class-testconfig#test-config-retries) (consulta [Retries](https://playwright.dev/docs/test-retries)), **Paciencia** fija [`actionTimeout`](https://playwright.dev/docs/api/class-testoptions#test-options-action-timeout) y el [tiempo de espera de `expect`](https://playwright.dev/docs/test-timeouts#expect-timeout), **Detenerse tras este número de fallos** es [`maxFailures`](https://playwright.dev/docs/api/class-testconfig#test-config-max-failures), y **Repetirlo** es [`repeatEach`](https://playwright.dev/docs/api/class-testconfig#test-config-repeat-each). **Verlo en una ventana del navegador** desactiva [`headless`](https://playwright.dev/docs/api/class-testoptions#test-options-headless).
:::
