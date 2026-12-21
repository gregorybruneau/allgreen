---
title: Las herramientas de la IA
description: Cada herramienta que Allgreen da a una aplicación de IA, lo que hace y lo que necesita.
sidebar:
  order: 5
---

Una IA conectada a Allgreen trabaja mediante **herramientas**: cada una hace una sola cosa. Esta página las enumera todas, para que sepas exactamente lo que la IA puede y no puede hacer.

La aplicación de escritorio da 13 herramientas; la línea de comandos (`allgreen mcp`) da 9 de ellas.

:::note
Ninguna herramienta elimina un plan o un proyecto, cambia los ajustes del proyecto, lee o establece el valor de un secreto, ni instala navegadores. Para eso, la IA te lo pide.
:::

| Herramienta | Aplicación de escritorio | Línea de comandos |
| --- | --- | --- |
| [`list_projects`](#list_projects) | Sí | Sí |
| [`create_project`](#create_project) | Sí | No |
| [`add_project`](#add_project) | Sí | No |
| [`list_plans`](#list_plans) | Sí | Sí |
| [`read_plan`](#read_plan) | Sí | Sí |
| [`save_plan`](#save_plan) | Sí | Sí |
| [`run_plans`](#run_plans) | Sí | Sí |
| [`stop_run`](#stop_run) | Sí | No |
| [`get_run`](#get_run) | Sí | Sí |
| [`list_runs`](#list_runs) | Sí | Sí |
| [`get_image`](#get_image) | Sí | Sí |
| [`export_report`](#export_report) | Sí | Sí |
| [`show_in_app`](#show_in_app) | Sí | No |

## Elegir el proyecto

Cada herramienta que trabaja sobre un proyecto acepta un **proyecto** opcional: la carpeta del proyecto, tal como la da `list_projects`. La IA puede omitirlo cuando solo hay un proyecto. Una carpeta que no es uno de los proyectos permitidos se rechaza, y el rechazo no repite la ruta de la carpeta.

## Proyectos

### `list_projects`

Lista los proyectos que puede usar la IA: la carpeta de cada uno (a partir de `~`, tu carpeta personal, si está dentro), su nombre y la dirección de su sitio. En la aplicación de escritorio, también dice qué proyecto muestra ahora la ventana.

- **Necesita:** nada. En la línea de comandos, puede recibir un **proyecto** para listar solo ese.

### `create_project`

*Solo en la aplicación de escritorio.* Crea un proyecto de Allgreen en una carpeta, con un primer plan de ejemplo, y lo añade a la lista de la aplicación. La carpeta se crea si no existe; la herramienta se rechaza si la carpeta ya contiene un proyecto. La ventana se queda donde está. Una carpeta fuera de tu carpeta personal, o dentro de una carpeta oculta (que empieza por un punto, como `.ssh`), se rechaza con `outsideHome`: la IA debe pedirte entonces que abras esa carpeta en la aplicación.

- **Necesita:** la carpeta del **proyecto** (una ruta completa, o que empiece por `~`; solo en tu carpeta personal, fuera de las carpetas ocultas), el **nombre** del proyecto y la **dirección del sitio** que probar (por ejemplo `https://example.com`).
- **Opcional:** el **idioma** del plan de ejemplo.

### `add_project`

*Solo en la aplicación de escritorio.* Añade a la lista de la aplicación una carpeta que ya contiene un proyecto de Allgreen. Como con `create_project`, una carpeta fuera de tu carpeta personal o dentro de una carpeta oculta se rechaza con `outsideHome`.

- **Necesita:** la carpeta del **proyecto** (una ruta completa, o que empiece por `~`; solo en tu carpeta personal, fuera de las carpetas ocultas).

## Planes

### `list_plans`

Describe un proyecto: la dirección de su sitio, los navegadores, los dispositivos y el plan de inicio de sesión; sus planes (nombre de archivo, nombre, número de pasos y, si un archivo de plan no es válido, por qué); y sus secretos: cada nombre, y si tiene valor. Los valores de los secretos nunca se muestran.

- **Necesita:** solo el proyecto.

### `read_plan`

Lee un plan: sus pasos, un sello de versión y cada paso como una frase en inglés.

- **Necesita:** el **slug** del plan (su nombre de archivo, de `list_plans`).

### `save_plan`

Crea un plan, o sustituye uno por una nueva versión.

- **Para crear un plan:** la IA da un **slug** nuevo y el **plan**. Se rechaza si ya hay un plan con ese slug.
- **Para cambiar un plan:** la IA da además la **versión** que leyó. Se rechaza si el plan cambió desde entonces, por ejemplo porque lo editaste mientras tanto. La IA vuelve entonces a leer el plan y rehace su cambio, así que tus cambios nunca se pierden.

El plan se revisa igual que uno que escribes en el editor. Un secreto se escribe como `{{NAME}}` en un paso, nunca tal cual. En la aplicación de escritorio, la ventana que muestra el proyecto se recarga.

## Ejecuciones

### `run_plans`

Lanza una ejecución en segundo plano y responde al instante con el identificador de la ejecución. La IA la sigue luego con `get_run`.

- **Opcional:** los **planes** que ejecutar, por slug. Sin esto, se ejecutan todos los planes. El plan de inicio de sesión del proyecto también se ejecuta siempre.
- **Opcional:** **everyStep**, para hacer una captura después de cada paso, para un informe que enviar. Más lento.
- **Opcional:** **film**, con **pointer** verdadero o falso, para grabar cada plan jugado como por una persona (desplazamiento suave, un ratón que se mueve, escritura letra a letra, una pausa tras cada paso), también los que pasan. Más lento. No con **everyStep**.
- **Opcional:** **har**, para guardar la red de cada plan en un archivo `.har`, también de los planes que pasan (un plan que falla siempre la guarda), para comparar. Funciona con **film** y **everyStep**.

Cada plan se ejecuta en cada navegador y dispositivo del proyecto. Una sola ejecución a la vez por proyecto: mientras hay una en curso, se rechaza una nueva. Una ejecución no empieza cuando un secreto no tiene valor, falta un navegador o falta un archivo para subir; se le dice entonces a la IA qué pedirte, como introducir el secreto en la página **Secretos**.

### `stop_run`

*Solo en la aplicación de escritorio.* Detiene una ejecución en curso. Termina como interrumpida.

- **Necesita:** el **identificador de la ejecución**.

### `get_run`

Da el estado de una ejecución: todavía en curso (con los segundos desde que empezó), no se pudo iniciar (y por qué), interrumpida o terminada. Cuando ha terminado: el resumen y, para cada plan en cada navegador y dispositivo, su resultado, sus capturas y, si falló, el paso que falló y por qué. También se dan las ubicaciones de la captura, el vídeo y la traza del fallo. Un resultado que falla da también el lugar de su archivo de red (cada resultado, con **har**): la IA nunca lo lee, es para ti, para adjuntarlo a una incidencia.

- **Necesita:** el **identificador de la ejecución**.

### `list_runs`

Lista las 20 ejecuciones más recientes, la más reciente primero: su identificador, su hora de inicio, su estado y su resumen.

- **Necesita:** solo el proyecto.

### `get_image`

Da a la IA una captura de una ejecución terminada, como una imagen que puede mirar: una captura hecha por un paso «Hacer una captura de pantalla» o después de cada paso, o la captura de un fallo.

- **Necesita:** el **identificador de la ejecución** y la **ruta** de la captura, tal como la dio `get_run`.

Solo se pueden leer las capturas que nombra el informe. Los vídeos y las trazas no se dan a la IA: te dice dónde están, para que los abras tú.

### `export_report`

Escribe el informe de una ejecución terminada, como página web o como PDF, y da su ruta. El informe se escribe en la carpeta de la ejecución, y su contenido no se da a la IA: tú abres el archivo.

- **Necesita:** el **identificador de la ejecución** y el **formato**: `html` o `pdf`. Un PDF necesita que Chromium esté instalado.
- **Opcional:** **failuresOnly**, para mostrar paso a paso solo los planes fallidos. Los demás siguen en el resumen, con su resultado.

Los secretos nunca aparecen en el informe. Mira [Compartir un informe](/allgreen/es/run/share-a-report/).

## La ventana de la aplicación

### `show_in_app`

*Solo en la aplicación de escritorio.* Te muestra un proyecto en la ventana de Allgreen y la pasa al frente: los planes del proyecto, un plan o el informe de una ejecución.

- **Opcional:** el slug de un **plan**, o un **identificador de ejecución** (no ambos). Sin ninguno, muestra los planes del proyecto.

Responde en cuanto la ventana ha actuado. Si estás en una página con cambios sin guardar o con una ejecución en curso, la ventana se queda donde está, y se le pide a la IA que te diga dónde encontrar la página.
