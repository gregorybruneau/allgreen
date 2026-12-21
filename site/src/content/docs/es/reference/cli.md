---
title: Línea de comandos
description: Todos los comandos y opciones de allgreen.
sidebar:
  order: 3
---

Allgreen también funciona desde una terminal, con Node 22.18 o posterior. Ejecuta los comandos en la carpeta de tu proyecto, la que contiene (o contendrá) `allgreen/`. Todos empiezan por `npx allgreen`; aquí abajo se abrevia a `allgreen`.

`allgreen --help` lista los comandos, `allgreen <command> --help` las opciones de uno, y `allgreen --version` muestra la versión.

## `allgreen ui`

```sh
allgreen ui [--port <n>] [--no-open]
```

Inicia el editor y lo abre en tu navegador. Es el comando por defecto: `allgreen` solo hace lo mismo. Si la carpeta todavía no tiene proyecto, el editor te ofrece crear uno.

| Opción | Lo que hace |
| --- | --- |
| `--port <n>` | El puerto que usar. Sin ella, Allgreen usa el 4747, u otro puerto libre si ese está ocupado. |
| `--no-open` | No abre el navegador. Abre tú la dirección que se muestra. |

La dirección que se muestra lleva una clave: el editor solo responde a esa página, en este ordenador. `Ctrl-C` lo detiene.

## `allgreen demo`

```sh
allgreen demo [--no-open]
```

La prueba de un minuto. Copia un proyecto de demostración en una carpeta temporal, inicia una pequeña tienda de demostración en tu ordenador y abre el editor sobre ella. Se muestran las dos direcciones. `Ctrl-C` lo detiene todo y elimina la copia.

| Opción | Lo que hace |
| --- | --- |
| `--no-open` | No abre el navegador. |

## `allgreen init`

```sh
allgreen init [--name <name>] [--url <url>]
```

Crea `allgreen/` en la carpeta actual, con los ajustes del proyecto, un plan de ejemplo que comprueba que la página de inicio muestra un encabezado y un archivo de secretos vacío. Se niega si la carpeta ya tiene un proyecto.

| Opción | Lo que hace | Por defecto |
| --- | --- | --- |
| `--name <name>` | El nombre del proyecto. | El nombre de la carpeta |
| `--url <url>` | La dirección del sitio. | `http://localhost:3000` |

## `allgreen run`

```sh
allgreen run [plans...] [--every-step | --film [--no-pointer]] [--har] [--lang <language>]
```

Ejecuta todos los planes, o solo los que indiques, en cada navegador y dispositivo del proyecto, y luego muestra un resumen. Indica los planes por su nombre de archivo sin `.json`, por ejemplo `allgreen run checkout add-to-cart`. El plan de inicio de sesión también se ejecuta siempre, el primero.

Durante la ejecución, cada paso y cada resultado se muestran a medida que llegan, en la salida de errores: el resumen queda solo en la salida estándar.

| Opción | Lo que hace | Por defecto |
| --- | --- | --- |
| `--lang <language>` | El idioma de las frases de los pasos y de los mensajes de fallo: `en`, `fr`, `de`, `es` o `it`. | `en` |
| `--every-step` | Hace una captura después de cada paso, que se guarda en la ejecución y en su informe. Más lento. | Desactivado |
| `--film` | Graba cada plan en cada navegador y dispositivo, jugado como por una persona (desplazamiento suave, un ratón que se mueve, escritura letra a letra, una pausa tras cada paso). Los vídeos están en la ejecución y su informe en la app. Más lento. No con `--every-step`. | Desactivado |
| `--no-pointer` | Con `--film`: ningún puntero dibujado en los vídeos. | Puntero mostrado |
| `--har` | Guarda la red de cada plan en un archivo `.har`, también de los planes que pasan: un plan que falla siempre la guarda. Puede contener lo que se escribió, contraseñas incluidas. Funciona con `--every-step` y `--film`. | Solo los planes que fallan |

Códigos de salida:

| Código de salida | Significado |
| --- | --- |
| `0` | Todos los planes pasaron. |
| `1` | Un plan falló, o no se pudo ejecutar (por ejemplo, tras un inicio de sesión fallido). |
| `2` | Un problema con el proyecto, un secreto o los navegadores: no se pudo ejecutar nada. |

Cada ejecución se guarda en `.allgreen/runs/` en la carpeta de tu proyecto, con sus capturas y sus vídeos. Elimina las carpetas de ejecuciones antiguas para liberar espacio.

## `allgreen report`

```sh
allgreen report [run-id] [--pdf] [--out <dir>] [--failures-only] [--lang <language>]
```

Escribe el informe de una ejecución como página web, o como PDF con `--pdf`, y muestra la ruta del archivo. Sin identificador de ejecución, toma la última ejecución terminada. Mira [Compartir un informe](/allgreen/es/run/share-a-report/).

| Opción | Lo que hace | Por defecto |
| --- | --- | --- |
| `--pdf` | Escribe un PDF en lugar de una página web. Necesita Chromium: mira `allgreen install-browsers`. | Una página web |
| `--out <dir>` | La carpeta donde escribir el informe. | La carpeta actual |
| `--failures-only` | Muestra paso a paso solo los planes fallidos. Los demás siguen en el resumen, con su resultado. | Todos los planes |
| `--lang <language>` | El idioma del informe: `en`, `fr`, `de`, `es` o `it`. | `en` |

Para un informe con una captura en cada paso, ejecuta antes los planes con `--every-step`.

## `allgreen export`

```sh
allgreen export <outDir> [plans...] [--lang <language>]
```

Escribe los planes como un proyecto estándar de Playwright en la carpeta `<outDir>`, que debe ser nueva o estar vacía. Sin nombres de planes, se exportan todos; el plan de inicio de sesión, siempre. Consulta [Exportar para la integración continua](/allgreen/es/teams/export-ci/).

| Opción | Lo que hace | Por defecto |
| --- | --- | --- |
| `--lang <language>` | El idioma de los nombres de los pasos en las pruebas: `en`, `fr`, `de`, `es` o `it`. | `en` |

## `allgreen install-browsers`

```sh
allgreen install-browsers
```

Descarga Chromium, Firefox y WebKit para Allgreen, y el programa ffmpeg que graba los vídeos (de los intentos fallidos, y de cada plan de una ejecución grabada). Ejecútalo una vez antes de tu primera ejecución.

En Linux, no instala las bibliotecas del sistema que necesitan los navegadores. Para eso, ejecuta `npx playwright install-deps` (puede pedirte tu contraseña de administrador).

La aplicación de escritorio lo hace por ti, en su pantalla **Navegadores**.

## `allgreen mcp`

```sh
allgreen mcp [--project <dir>]...
allgreen mcp --app --data-dir <dir>
```

Permite que una aplicación de IA use Allgreen mediante MCP. No lo ejecutas tú: lo inicia tu aplicación de IA. Consulta [Conectar una IA](/allgreen/es/ai/overview/).

| Opción | Lo que hace |
| --- | --- |
| `--project <dir>` | Una carpeta de proyecto que puede usar la IA. Repítela para varias. Sin ella, el único proyecto es la carpeta actual. |
| `--app` | Trabaja en cambio con los proyectos de la aplicación de escritorio abierta. Necesita `--data-dir`, y ningún `--project`. |
| `--data-dir <dir>` | La carpeta de datos de la aplicación de escritorio. La página **Conectar una IA** de la aplicación da el comando completo, ya rellenado. |

## Comando oculto

`allgreen app` es la forma en que la aplicación de escritorio inicia Allgreen dentro de sí misma. No está pensado para ejecutarse a mano.
