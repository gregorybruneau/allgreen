---
title: Pruebas de aceptación para un cliente
description: Revisa un sitio antes de entregarlo y envía después un informe al cliente como prueba.
sidebar:
  order: 1
---

Antes de entregar un sitio, ejecuta tus planes en él y envía el informe al cliente: qué se probó, dónde, en qué navegadores y dispositivos, y cómo fue.

## 1. Apunta al sitio correcto

En **Ajustes del proyecto**, pon en **Dirección del sitio** el sitio que revisará el cliente, por ejemplo el sitio de preproducción. El informe muestra esta dirección, así el cliente sabe qué sitio se probó.

## 2. Comprueba que tus planes comprueban

Un plan solo demuestra algo con **comprobaciones**: «se muestra el mensaje de confirmación», «el total es 41 €». Sin ellas, solo demuestra que los clics funcionaron. Mira [Comprobaciones](/allgreen/es/write/checks/).

## 3. Ejecuta todos los planes, con una captura en cada paso

En la página **Planes**, abre el menú junto a **Ejecutar todo** y elige **Para un informe que enviar: una captura en cada paso**. Cada plan se ejecuta en cada navegador y dispositivo, un poco más lento, y obtienes un informe para todos.

![El menú junto a Ejecutar todo: una captura en cada paso, o grabar cada plan](../../../../assets/screens/es/run-all-menu.png)

Para comprobar a simple vista, antes de enviar, que las páginas se muestran y se mueven como deben (animaciones, efectos al pasar el ratón), también puedes ejecutar con **Grabar cada plan, jugado como por una persona** desde el mismo menú. Los vídeos se ven en Allgreen: el informe enviado no los contiene, pero **Descargar el vídeo** guarda una copia para enviar. Mira [Grabar cada plan](/allgreen/es/run/running/#grabar-cada-plan-jugado-como-por-una-persona).

## 4. Envía el informe

En la página de la ejecución, elige **Exportar el informe** y luego **PDF**. Marca **Detallar solo los planes fallidos** para un informe corto. Mira [Compartir un informe](/allgreen/es/run/share-a-report/).

## Lo que el informe demuestra, y lo que no

- **Demuestra** que cada plan pasó, o cómo falló, en esa dirección, ese día, en Chromium, Firefox y WebKit.
- **Los teléfonos se emulan**, y WebKit no es el Safari real. Escribe «comprobado en una pantalla de iPhone 15», no «validado en iPhone». Mira [Navegadores y dispositivos](/allgreen/es/run/running/#navegadores-y-dispositivos).
- **Las capturas muestran lo que mostraba la página.** Una contraseña escrita en un campo de contraseña queda oculta, pero un secreto escrito en un campo normal se puede leer. Mira [Cómo se guardan los secretos](/allgreen/es/security/secrets/).

## Después de una corrección

Para comprobar una corrección, elige **Volver a ejecutar los planes con fallos** en el informe. Para el cliente, vuelve a ejecutar todos los planes como en el paso 3 y exporta: un informe solo contiene los planes de su ejecución.
