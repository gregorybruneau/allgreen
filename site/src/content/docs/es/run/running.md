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

Para leerlo, mira [Ejecutar y leer el informe](/allgreen/es/start/run-and-report/#los-resultados) y [Entender un fallo](/allgreen/es/run/understand-a-failure/).

Desde la línea de comandos, `allgreen run` hace lo mismo: consulta la [referencia de la línea de comandos](/allgreen/es/reference/cli/).

Para enviar el resultado de una ejecución a alguien, mira [Compartir un informe](/allgreen/es/run/share-a-report/).

![El menú junto a Ejecutar todo: una captura en cada paso, o grabar cada plan](../../../../assets/screens/es/run-all-menu.png)

## Opciones de ejecución…

En el editor del plan, **Opciones de ejecución…** ofrece otras cuatro maneras de ejecutar el plan abierto, y de guardar su red aunque pase.

![La ventana Opciones de ejecución, con grabar elegido y Mostrar el puntero marcado](../../../../assets/screens/es/run-options.png)

### Verlo en una ventana del navegador

Elige **Verlo en una ventana del navegador**, y luego un **Navegador** y un **Dispositivo**. El plan se ejecuta en una ventana que puedes ver, a cámara lenta, en ese único navegador y dispositivo, sin nuevos intentos. Sirve para entender lo que hace realmente un plan.

Activa **Paso a paso** para que se detenga antes de cada paso. El informe muestra el paso que está a punto de ejecutarse; haz clic en **Continuar** para reproducirlo, o en **Reproducir todo** para dejar que siga el resto. La ventana del navegador te espera todo el tiempo que quieras.

### Repetirlo

Elige **Repetirlo** y **Cuántas veces** (de 2 a 10). El plan se ejecuta ese número de veces en cada navegador y dispositivo, sin nuevos intentos, para que veas si pasa siempre o solo a veces.

### Una captura en cada paso

Elige **Para un informe que enviar: una captura en cada paso**. El plan se ejecuta en cada navegador y dispositivo, un poco más lento, con una captura después de cada paso. Para todos los planes a la vez, abre el menú junto a **Ejecutar todo** en la página **Planes**. Mira [Compartir un informe](/allgreen/es/run/share-a-report/).

### Grabar cada plan, jugado como por una persona

Para el movimiento (animaciones, efectos al pasar el ratón, desplazamiento), graba. Para el detalle de una página inmóvil, mejor una captura en cada paso: un vídeo está comprimido, una captura sigue siendo más nítida.

Elige **Grabarlo, jugado como por una persona** para ver después que todo se muestra y se mueve como debe. El plan se ejecuta en cada navegador y dispositivo, jugado como por una persona: la página se desplaza suavemente hasta cada elemento, el ratón se mueve hasta él, el texto se escribe letra a letra y cada paso termina con una pausa para que las animaciones acaben. Es más lento y no hay nuevo intento. Para todos los planes a la vez, abre el menú junto a **Ejecutar todo** en la página **Planes** y elige **Grabar cada plan, jugado como por una persona** (el puntero se muestra entonces).

**Mostrar el puntero**, marcado por defecto, dibuja un punto que sigue al ratón y crece en cada clic. En un teléfono o una tableta, es un dedo. Nunca aparece en las capturas ni en las comparaciones de aspecto.

El informe gana una parte **Vídeos**: cada plan en cada navegador y dispositivo, también los que pasaron, al tamaño de la pantalla. Los vídeos son más fluidos con Chromium; con Firefox y WebKit, un movimiento rápido puede verse a saltos. Se ven en Allgreen, en la página de la ejecución: el informe exportado no los contiene. **Descargar el vídeo** guarda una copia para enviar.

Lo que se escribe se ve en los vídeos, letra a letra: un campo de contraseña muestra puntos, pero un secreto escrito en un campo normal es legible. Mira [Cómo se guardan los secretos](/allgreen/es/security/secrets/).

Si el proyecto tiene **Reducir el movimiento** activado, los vídeos no mostrarán las animaciones; Allgreen lo dice al empezar.

![La parte Vídeos de un informe: un reproductor por navegador y dispositivo](../../../../assets/screens/es/videos.png)

### La red de cada plan

Un plan que falla siempre guarda su red: cada petición que envió la página y cada respuesta que recibió, con su contenido y su duración, en un archivo `.har`. En el detalle del fallo, **Descargar el archivo de red (.har)** está junto a la traza, listo para adjuntar a una incidencia para los desarrolladores, incluso para un fallo que no se consigue repetir.

Marca **Guardar también la red de los planes que pasan (archivo .har)** para guardarla de cada plan, y comparar un fallo con una ejecución que funciona. Funciona con todas las formas de ejecutar de arriba: graba un plan en vídeo y guarda su red, y una incidencia tiene las dos cosas. Para todos los planes a la vez, la misma casilla está en el menú junto a **Ejecutar todo** en la página **Planes**: márcala y luego elige **Ejecutar todo** o una forma del menú.

La parte **Archivos de red** del informe lista todos los archivos: un **Descargar el archivo de red** por plan, navegador y dispositivo. Las herramientas para desarrolladores de un navegador lo abren (en Chrome, Firefox o Edge, la pestaña **Red** y luego importar), igual que la mayoría de las herramientas de incidencias y soporte. Una página llena de fotos pesa unos 7 MB por visita, así que un plan puede dar un archivo de unas decenas de MB; la página **Ejecuciones** muestra lo que ocupa cada ejecución, y borra las antiguas. En la aplicación de escritorio, cada descarga (un vídeo, un archivo de red) va a tu carpeta Descargas, y un mensaje ofrece **Mostrar en su carpeta**.

:::caution[Un archivo de red contiene lo que se envió]
El archivo guarda todo lo que la página envió y recibió, incluido lo que se escribió en un formulario, contraseñas incluidas, y las cookies de sesión. Compártelo solo con alguien de confianza. Consulta [Cómo se guardan los secretos](/allgreen/es/security/secrets/).
:::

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

Para comprobar un arreglo, usa **Opciones de ejecución…** y luego **Repetirlo**, 10 veces.

## Historial de ejecuciones

La página **Ejecuciones** lista cada ejecución, la más reciente primero: **Todo en verde**, **Con fallos**, **En curso** o **Interrumpida** (una ejecución que se detuvo antes del final, por ejemplo porque se cerró Allgreen). Haz clic en una ejecución para abrir su informe.

![La página Ejecuciones: el espacio ocupado, y cada ejecución con su tamaño y su papelera](../../../../assets/screens/es/runs-list.png)

La página Planes también muestra, para cada plan, cuándo pasó o falló por última vez.

Cada ejecución se guarda con sus capturas, vídeos y archivos descargados. La página **Ejecuciones** muestra el espacio que ocupa cada una: elimina las que ya no necesites con la papelera de al lado. En la aplicación de escritorio, **Abrir la carpeta** las muestra en tu explorador de archivos, una carpeta por ejecución. Con la línea de comandos, las ejecuciones se guardan en `.allgreen/runs/` dentro de la carpeta de tu proyecto: elimina las carpetas de ejecuciones antiguas para liberar espacio. Consulta [dónde se guardan los archivos](/allgreen/es/help/faq/#dónde-se-guardan-mis-archivos).

Para los ajustes de Playwright que hay detrás, mira [Para desarrolladores](/allgreen/es/teams/for-developers/#ajustes-en-playwright).
