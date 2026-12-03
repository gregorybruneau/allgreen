---
title: Tu primer proyecto
description: Crea o abre un proyecto, dale la dirección de tu sitio y elige sus navegadores y dispositivos.
sidebar:
  order: 3
---

Un **proyecto** es una carpeta de planes para un sitio. Contiene la dirección del sitio, los navegadores y dispositivos en los que probarlo, y tus planes.

## Crear un proyecto

### En la aplicación de escritorio

1. En **Mis proyectos**, elige **Nuevo**.
2. Elige la carpeta donde va el proyecto: una carpeta vacía, o la propia carpeta de tu sitio.
3. Rellena:
   - **Nombre del proyecto**: cualquier nombre, por ejemplo «Mi tienda».
   - **Dirección del sitio**: la dirección desde la que parte cada plan, por ejemplo `https://shop.example.com`.
4. Elige **Crear**.

El proyecto se abre en la página **Planes**, con un primer plan que comprueba tu página de inicio. Edítalo, o elimínalo.

### Con la línea de comandos

Ejecuta `npx allgreen` en la carpeta donde va el proyecto. Si la carpeta todavía no tiene proyecto, ves **Crea tu proyecto**: rellena el **Nombre del proyecto** y la **Dirección del sitio**, y elige **Crear el proyecto**.

## Abrir un proyecto que ya tienes

En la aplicación de escritorio, en **Mis proyectos**, elige **Abrir una carpeta…** y elige la carpeta que contiene el proyecto (la que tiene una carpeta `allgreen` dentro). Se añade a tu lista. Solo hay un proyecto abierto a la vez: **Cambiar de proyecto**, en el menú, te lleva a otro.

Con la línea de comandos, ejecuta `npx allgreen` en esa carpeta.

:::tip
Un compañero puede usar los mismos planes: comparte la carpeta del proyecto (con una unidad compartida, un servicio de sincronización o git). Cada persona guarda sus propias ejecuciones y secretos en su propio ordenador.
:::

## Definir la dirección, los navegadores y los dispositivos

Abre **Ajustes del proyecto** en el menú. La dirección del sitio está en la primera tarjeta, **El sitio**; los navegadores y dispositivos, en la segunda, **Navegadores y dispositivos**.

![Los ajustes del proyecto](../../../../assets/screens/es/project-settings.png)

- **Dirección del sitio**: desde donde parte cada plan. Un paso «Ir a una página» solo necesita el final de la dirección, como `/cart`. Para probar los mismos planes en otra versión de tu sitio (un sitio de pruebas, una versión nueva), cambia esta dirección.
- **Navegadores**: Chromium (el motor de Chrome y Edge), Firefox y WebKit (el motor sobre el que está construido Safari). Cada plan se ejecuta en cada uno que elijas.
- **Dispositivos**: **Ordenador**, y teléfonos o tabletas como el iPhone 15. Un proyecto nuevo tiene Ordenador e iPhone 15.

Elige **Guardar**, en la barra de la parte inferior de la página, cuando termines.

:::note
Los teléfonos se emulan, y WebKit no es el Safari real: mira [Navegadores y dispositivos](/allgreen/es/run/running/#navegadores-y-dispositivos).
:::

La misma página tiene más ajustes: una contraseña que el sitio pide antes de mostrar nada, un plan de inicio de sesión que se ejecuta primero, cuántos nuevos intentos tiene un plan fallido, cuánto tiempo espera un paso, y avisos que cerrar en cuanto aparezcan (un aviso de cookies, una ventana de boletín).

## Qué se guarda dónde

Tus planes son archivos, en la carpeta `allgreen` de tu proyecto:

| Qué | Dónde |
| --- | --- |
| Los ajustes del proyecto | `allgreen/` en la carpeta del proyecto |
| Tus planes, un archivo cada uno | `allgreen/plans/` |
| Archivos que suben tus planes | `allgreen/files/` |
| Referencias para las comprobaciones de apariencia | `allgreen/references/` |
| Ejecuciones (informes, capturas, vídeos) | Solo en este ordenador |
| Secretos (contraseñas…) | Solo en este ordenador |

Así que puedes copiar, compartir o hacer una copia de seguridad de la carpeta del proyecto: tus planes van con ella, tus secretos no. Los lugares exactos: [¿Dónde se guardan mis archivos?](/allgreen/es/help/faq/#dónde-se-guardan-mis-archivos)

## Siguiente

[Escribe tu primer plan](/allgreen/es/start/first-plan/).
