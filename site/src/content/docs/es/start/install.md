---
title: Instalar Allgreen
description: Descarga la aplicación de escritorio o usa Allgreen desde la línea de comandos.
sidebar:
  order: 1
---

Puedes usar Allgreen de dos formas:

- **La aplicación de escritorio**, para Windows y macOS. No hay que instalar nada más.
- **La línea de comandos**, en cualquier sistema con Node. Abre el mismo editor en tu navegador web.

Las dos te dan el mismo editor, los mismos planes y los mismos informes.

## La aplicación de escritorio

1. Abre la [página de versiones de Allgreen](https://github.com/gregorybruneau/allgreen/releases).
2. En la última versión, descarga el archivo para tu sistema:
   - **Windows**: el instalador, cuyo nombre termina en `-setup.exe`.
   - **macOS**: la aplicación Allgreen.
3. En Windows, haz doble clic en el instalador. Instala Allgreen solo para ti, así que no pide contraseña de administrador.
4. Abre Allgreen.

:::caution[Puede que macOS se niegue a abrirla la primera vez]
La aplicación para macOS todavía no está certificada por Apple, así que macOS puede decir que no puede comprobarla. Para abrirla de todos modos, ve a **Ajustes del Sistema**, luego a **Privacidad y seguridad**, y elige **Abrir igualmente** junto al mensaje sobre Allgreen.
:::

:::note
Todavía no hay aplicación de escritorio para Linux. En Linux, usa la línea de comandos que se explica más abajo.
:::

### Los navegadores, la primera vez

La primera vez que abres la aplicación, descarga los navegadores en los que se ejecutan tus planes: Chromium, Firefox y WebKit (unos 500 MB). Lo hace una sola vez. Mantén la aplicación abierta hasta que termine la descarga.

Puedes verlos en cualquier momento en la página **Navegadores**, en el menú de la aplicación. Si una descarga falla, esa página te dice por qué (sin conexión, disco lleno…) y te ofrece **Volver a intentarlo**.

## La línea de comandos

Necesitas [Node](https://nodejs.org/) 22.18 o posterior.

### Prueba primero la demo

En una terminal, ejecuta:

```sh
npx allgreen demo
```

Abre el editor con un proyecto de demostración y una pequeña tienda de demostración, las dos en tu ordenador. Pulsa `Ctrl-C` en la terminal para detenerlo todo; la demo se borra.

### Úsalo en tu propio sitio

1. Crea una carpeta para tus pruebas, o abre la carpeta del proyecto de tu sitio.
2. En una terminal, en esa carpeta, ejecuta:

   ```sh
   npx allgreen
   ```

3. Allgreen abre el editor en tu navegador web. Si la carpeta todavía no tiene proyecto, te pide que crees uno (consulta [Tu primer proyecto](/allgreen/es/start/first-project/)).

Mantén la terminal abierta mientras trabajas. `Ctrl-C` detiene Allgreen.

:::caution[La página perdió su conexión]
La dirección que abre Allgreen lleva una clave privada, para que solo tu página pueda hablar con él. Si reinicias Allgreen, abre la nueva dirección que muestra en la terminal.
:::

### Los navegadores

Descarga los navegadores una sola vez con:

```sh
npx allgreen install-browsers
```

Instala Chromium, Firefox, WebKit y lo que Allgreen necesita para grabar los vídeos de los intentos fallidos.

En Linux, los navegadores también necesitan algunas bibliotecas del sistema. Si un navegador no arranca, ejecuta `npx playwright install-deps` (puede pedirte tu contraseña).

## Siguiente

[Crea tu primer proyecto](/allgreen/es/start/first-project/).
