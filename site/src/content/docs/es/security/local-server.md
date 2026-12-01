---
title: El servidor local
description: Cómo el servidor local de la aplicación solo responde a sus propias páginas, cómo funciona el archivo de conexión de la IA y qué puede hacer la ventana de la aplicación de escritorio.
sidebar:
  order: 3
---

La interfaz de Allgreen es una página web que sirve un pequeño servidor en tu ordenador. La aplicación de escritorio lo inicia y lo muestra en su ventana; `allgreen ui` lo inicia y lo abre en tu navegador. Esta página explica cómo ese servidor deja fuera a los demás programas y a las demás páginas web.

## Solo en este ordenador

El servidor escucha únicamente en `127.0.0.1`, la dirección de tu propio ordenador: los demás ordenadores de tu red no pueden llegar a él. Usa el puerto 4747, u otro puerto libre si ese está ocupado.

## Un token de sesión

Cada vez que se inicia el servidor, crea un nuevo **token de sesión**: 32 bytes aleatorios. La página que abre la aplicación lo lleva en su dirección (`?token=…`), y cada solicitud de tus datos tiene que presentarlo. Una solicitud sin el token correcto se rechaza.

- Las solicitudes de datos (`/api/…`) envían el token en una cabecera.
- Las capturas, los vídeos y las trazas los carga la página directamente, y así no puede enviar una cabecera: solo para ellos, y solo para leer, el token puede ir en la dirección.
- La interfaz en sí (su página, sus scripts y sus estilos) no necesita token: no contiene ninguno de tus datos.

## Las demás páginas web se quedan fuera

Una página web que visitas en tu navegador podría intentar enviar solicitudes a `127.0.0.1`. El servidor las rechaza:

- **Comprobación del host.** Una solicitud tiene que ir dirigida a `127.0.0.1:<port>` o `localhost:<port>`. Esto frena el **DNS rebinding**, un truco con el que un sitio web hace que su propio nombre apunte a tu ordenador para llegar a los servidores locales.
- **Comprobación del origen.** Cuando una solicitud dice qué página la envió, esa página tiene que ser la del propio servidor. Una solicitud de cualquier otro sitio se rechaza, con token o sin él.

Las respuestas con datos nunca se guardan en caché, y una solicitud fallida se registra sin su mensaje, que podría contener un secreto.

## Los archivos de una ejecución

El servidor solo entrega los archivos que nombra el informe de una ejecución: sus capturas, vídeos y trazas. Los demás archivos de una ejecución, como la sesión iniciada guardada, no se entregan.

## El archivo de conexión de la IA

En la aplicación de escritorio, una aplicación de IA llega a la aplicación a través de un pequeño programa que ella misma inicia, `allgreen mcp --app` (el comando que da la página **Conectar una IA**). Ese programa encuentra la aplicación abierta gracias a un **archivo de conexión**, `mcp.json`, en la carpeta de datos de la aplicación.

- El archivo contiene la dirección del servidor, un token propio de la IA y el número de proceso de la aplicación. Se escribe cuando se inicia la aplicación y se elimina cuando se cierra.
- En macOS y Linux, solo tu cuenta de usuario puede leerlo. En Windows, lo protegen los permisos de tu carpeta de usuario.

:::note[El archivo solo abre la ruta de la IA]
El token del archivo es el de la IA, no el de la ventana: solo abre la ruta de la IA (`/api/app/mcp`), y el resto de la aplicación lo rechaza. El token de sesión de la ventana nunca sale de la aplicación. Así, un programa que puede leer el archivo, ejecutándose con tu usuario, solo puede hacer lo que la IA puede hacer con sus [herramientas](/allgreen/es/ai/tools/), que nunca dan el valor de un secreto.
:::

- Si la aplicación está cerrada, o su proceso ya no existe, a la IA se le dice «The Allgreen app is not open» (la aplicación Allgreen no está abierta).

Con la línea de comandos (`allgreen mcp` sin `--app`), no hay servidor ni archivo de conexión: la aplicación de IA inicia Allgreen y habla con él directamente, en tu ordenador.

## Lo que puede hacer la ventana de la aplicación de escritorio

La ventana de la aplicación de escritorio solo muestra dos tipos de páginas: las páginas de su propio servidor, en `127.0.0.1` en el puerto del servidor, y una página local que se muestra mientras arranca el servidor. Cualquier otro enlace se abre en tu navegador habitual, y allí solo se abren los enlaces web (`http` y `https`).

Las páginas de la aplicación solo pueden pedir tres cosas a la aplicación de escritorio:

- **elegir una carpeta**, con la ventana de elección de carpetas de tu sistema;
- **abrir un enlace web** en tu navegador habitual;
- **traer la ventana al frente**, cuando una IA te muestra una página.

Nada más: las páginas de la ventana no pueden ejecutar programas ni leer archivos por sí mismas. El servidor se ejecuta con tu cuenta de usuario, en su propio proceso, y se detiene cuando cierras la aplicación.

## La carpeta de datos

La aplicación de escritorio guarda sus datos en `~/Library/Application Support/Allgreen` en macOS, y en `%LOCALAPPDATA%\Allgreen\data` en Windows: su lista de proyectos, las ejecuciones, los navegadores que instaló, el archivo de conexión y un registro del servidor (`logs/allgreen.log`, que se reescribe en cada inicio). Tus secretos no están ahí: están en el llavero.
