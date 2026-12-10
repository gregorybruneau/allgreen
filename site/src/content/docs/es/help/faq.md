---
title: Preguntas y problemas
description: Respuestas a los problemas habituales, dónde guarda Allgreen tus archivos y cómo informar de un problema.
sidebar:
  order: 1
---

## «Algunos navegadores no están instalados»

Allgreen ejecuta tus planes en sus propias copias de Chromium, Firefox y WebKit, descargadas una sola vez (unos 500 MB).

- **En la aplicación de escritorio:** abre **Navegadores** en la barra lateral. Si una descarga falló, dice por qué (sin internet, un disco lleno, un antivirus que la bloquea…); soluciónalo y haz clic en **Volver a intentarlo**.
- **Con la línea de comandos:** ejecuta `npx allgreen install-browsers`. En Linux, ejecuta también `npx playwright install-deps` una vez, para las bibliotecas del sistema que necesitan los navegadores.

## «No se puede acceder al sitio»

El navegador no pudo abrir tu sitio. Comprueba que:

- la **Dirección del sitio** en **Ajustes del proyecto** es correcta, con `http://` o `https://`;
- el sitio está en marcha. Un sitio en tu propio ordenador (`http://localhost:…`) debe iniciarse antes de la ejecución;
- puedes abrirlo tú mismo en un navegador, desde este ordenador (algunos sitios de pruebas necesitan una VPN).

Si el sitio pide una contraseña en una ventana del navegador antes de mostrar nada, consulta [un sitio que pide una contraseña primero](/allgreen/es/write/sign-in-and-secrets/#un-sitio-que-pide-primero-una-contraseña).

## «Ningún elemento coincide»

Allgreen no encontró el elemento que describe el paso. Mira la captura del fallo:

- ¿Está el elemento? Si no, puede que la página todavía no esté lista, o que el plan haya ido a otro sitio. Revisa los pasos anteriores.
- ¿Es el mismo texto? La ortografía, las mayúsculas y los espacios cuentan cuando **Solo el texto exacto** está activado.
- ¿Es el tipo correcto? Un enlace «Comprar» no es un botón «Comprar».

La solución más fácil suele ser **Elegir en la página**: haz clic en el elemento en la ventana que se abre, y Allgreen rellena los campos por ti.

## «Varios elementos coinciden»

Allgreen encontró más de un elemento y no va a adivinar a cuál te refieres. Indica cuál:

- **Cuál**: 1 para el primero, 2 para el segundo;
- **El último**;
- **Que contiene el texto**: entre varias filas o tarjetas, la que tiene este texto;
- **Buscar solo dentro de una zona**: por ejemplo, el botón «Añadir al carrito» dentro de la tarjeta «Producto B».

## Un paso es demasiado lento

Un paso espera a su elemento hasta el tiempo de **Paciencia** (por defecto, 10 segundos para una acción y 5 para una comprobación). Si tu sitio es lento, sube **Paciencia (segundos)** en **Ajustes del proyecto**, en **Ejecución**.

Si un paso espera algo concreto (un indicador de carga que desaparece, resultados que se cargan), añade **Esperar a que…** antes de él. Evita **Esperar un momento**: una pausa fija o es demasiado corta o es tiempo perdido.

## Un plan solo pasa a veces

El informe muestra **Correcto, inestable** cuando un plan falló y luego pasó en un nuevo intento. Consulta [resultados inestables](/allgreen/es/run/running/#resultados-inestables). Para probar una corrección, abre el plan, haz clic en **Opciones de ejecución…**, elige **Repetirlo** y ejecútalo 10 veces.

## Windows: rutas de archivo y carpetas largas

- Cuando Allgreen pide una **Ruta de la carpeta**, da la ruta completa con su letra de unidad, como `C:\Sites\shop`.
- Los nombres de planes y archivos deben funcionar en todos los sistemas: nada de `< > : " | ? *`, ningún nombre que termine en punto o espacio, y ningún nombre reservado de Windows como `CON` o `NUL`. Los nombres que solo se diferencian en mayúsculas (`CV.pdf` y `cv.pdf`) cuentan como el mismo archivo.
- El Explorador de Windows no puede seleccionar un archivo cuya ruta completa tenga 260 caracteres o más. Cuando muestras una captura así en su carpeta, Allgreen abre la carpeta en su lugar. Para evitar rutas largas, guarda tus proyectos en una carpeta corta, como `C:\Tests\shop`.

## ¿Dónde se guardan mis archivos?

| Qué | Aplicación de escritorio | Línea de comandos |
| --- | --- | --- |
| **Planes** | `allgreen/`, en [la carpeta del proyecto](/allgreen/es/reference/project-settings/#la-carpeta-del-proyecto) | `allgreen/`, en [la carpeta del proyecto](/allgreen/es/reference/project-settings/#la-carpeta-del-proyecto) |
| **Secretos** | el llavero de tu ordenador | `allgreen/secrets.local.json` |
| **Ejecuciones** (informes, capturas, vídeos, trazas) | la carpeta de datos de la aplicación | `.allgreen/runs/`, junto a `allgreen/` |

La carpeta de datos de la aplicación también guarda los navegadores y su registro: `~/Library/Application Support/Allgreen` en macOS, `%LOCALAPPDATA%\Allgreen\data` en Windows. Para liberar espacio, elimina las ejecuciones antiguas en la página Ejecuciones.

Si la carpeta de tu proyecto está sincronizada (iCloud, Dropbox, OneDrive…), tus planes también se sincronizan. Las ejecuciones y los secretos se quedan en cada ordenador. Si dos ordenadores cambian el mismo plan, puede que veas una copia en conflicto en la página Planes: ábrela para comparar y luego elimina la que no quieras.

## ¿Allgreen es gratis?

Sí. Es de código abierto, con [licencia MIT](https://github.com/gregorybruneau/allgreen/blob/main/LICENSE): gratis de usar, también para trabajos de clientes. Funciona en tu ordenador, sin cuenta y sin suscripción. El soporte se da en las [incidencias de GitHub](https://github.com/gregorybruneau/allgreen/issues).

## Idiomas

Allgreen habla inglés, francés, alemán, español e italiano: la interfaz, las frases de los pasos y los mensajes de fallo. Cámbialo con el menú **Idioma** de la barra lateral, o con `--lang` en la línea de comandos.

El alemán, el español y el italiano se escribieron por máquina y esperan una revisión de hablantes nativos. Si algo suena raro, las correcciones son bienvenidas: [abre una incidencia](https://github.com/gregorybruneau/allgreen/issues).

## Informar de un problema

Abre una incidencia en [GitHub](https://github.com/gregorybruneau/allgreen/issues). Di qué hiciste, qué esperabas y qué pasó, y añade el mensaje y la captura del fallo si los hay.

:::caution
Nunca adjuntes una traza, la carpeta `.allgreen/` ni `secrets.local.json`: pueden contener tus contraseñas. Revisa una captura antes de compartirla.
:::
