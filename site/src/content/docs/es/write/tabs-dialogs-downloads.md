---
title: Pestañas, cuadros de diálogo y descargas
description: Sigue un enlace que abre una pestaña nueva, responde a las ventanas «¿Estás seguro?», comprueba un archivo descargado y llega a los marcos integrados.
sidebar:
  order: 6
---

Algunos clics hacen algo más que cambiar la página: abren una pestaña nueva, descargan un archivo o muestran un cuadro de diálogo del navegador. Esta página explica cómo decirle a Allgreen qué esperar.

## Qué hace el clic

Cada paso **Hacer clic** tiene un ajuste llamado **Qué hace el clic**:

- **Nada más**: el caso habitual.
- **Abre una pestaña nueva (los pasos siguientes ocurren allí)**: para un enlace que se abre en una pestaña o ventana nueva.
- **Descarga un archivo**: para un botón o enlace que descarga algo.

### Un clic que abre una pestaña nueva

Elige **Abre una pestaña nueva (los pasos siguientes ocurren allí)**. Allgreen espera a la pestaña nueva, y **todos los pasos siguientes ocurren en ella**. El paso se lee, por ejemplo: Hacer clic en el enlace «Condiciones», que abre una pestaña nueva.

Si no se abre ninguna pestaña, el paso falla con «El clic no abrió ninguna pestaña nueva.»

:::tip
**Grabar en el navegador** lo configura por ti cuando tu clic abre una pestaña. Solo se siguen la primera pestaña y una pestaña que abrió un clic: lo que hagas en cualquier otra pestaña no se graba.
:::

### Volver a la primera pestaña

Cuando termines en la pestaña nueva, añade el paso **Volver a la primera pestaña**. Los pasos siguientes vuelven a ocurrir en la pestaña donde empezó el plan. La pestaña nueva sigue abierta.

### Un clic que descarga un archivo

Elige **Descarga un archivo**. También puedes rellenar **Su nombre contiene (opcional)**, por ejemplo `factura` o `.pdf`, para comprobar el nombre del archivo. El paso se lee, por ejemplo: Hacer clic en el botón «Descargar» y descargar un archivo cuyo nombre contiene «.pdf».

- Si no se descarga nada, el paso falla con «El clic no descargó ningún archivo.»
- Si el nombre no coincide, falla con un mensaje que da el nombre real.

El archivo descargado **se guarda en el informe**: abre la ejecución y mira en **Capturas y archivos descargados**, donde cada archivo indica en qué navegador y dispositivo se descargó.

## Cuadros de diálogo del navegador

Un cuadro de diálogo del navegador es la pequeña ventana que abre un sitio con `alert`, `confirm` o `prompt`: «¿Estás seguro?», «Escribe tu nombre», «¡Guardado!». No forma parte de la página, así que no puedes hacer clic en él como en un botón.

### Responder al próximo cuadro de diálogo

Añade el paso **Responder al próximo cuadro de diálogo** **antes** del clic que muestra el cuadro de diálogo. Elige la **Respuesta**:

- **Aceptar (OK)** y, si el cuadro de diálogo hace una pregunta, el **Texto que escribir (opcional)**.
- **Rechazar (Cancelar)**.

El paso se lee, por ejemplo: En el próximo cuadro de diálogo, aceptar respondiendo «París».

:::note
Un cuadro de diálogo que no respondiste se rechaza, como si alguien hubiera hecho clic en Cancelar. Así que si el plan debe hacer clic en OK, pon **Responder al próximo cuadro de diálogo** antes del clic.
:::

### Comprobar el mensaje del cuadro de diálogo

Para comprobar lo que dijo el cuadro de diálogo, añade una comprobación después: **Comprobar la página** y luego **su último cuadro de diálogo** en **Qué se comprueba**. Rellena **Su mensaje contiene** con una parte del mensaje. El paso se lee: Comprobar que el mensaje del último cuadro de diálogo contiene «Estás seguro».

Si no apareció ningún cuadro de diálogo, o su mensaje era otro, el paso falla y dice lo que decía el cuadro de diálogo.

## Marcos integrados

Algunas partes de una página vienen de otro sitio y están en un marco dentro de la página: un formulario de pago, un mapa, un vídeo, una ventana de chat. Para actuar sobre un elemento que está ahí, abre el ajuste **¿Dónde está?** del elemento y elige **En un marco integrado, por su título** o **En un marco integrado, por su posición**.

La [guía sobre los elementos](/allgreen/es/write/elements/#dónde-está-marcos-integrados) explica cómo reconocer los elementos, marcos incluidos.

:::note[Bajo el capó]
Un clic que abre una pestaña nueva espera a [`context.waitForEvent('page')`](https://playwright.dev/docs/api/class-browsercontext#browser-context-wait-for-event) (consulta [Pages](https://playwright.dev/docs/pages)); un clic que descarga espera a [`page.waitForEvent('download')`](https://playwright.dev/docs/api/class-page#page-wait-for-event) (consulta [Downloads](https://playwright.dev/docs/downloads)). Los cuadros de diálogo se responden desde el [evento `dialog`](https://playwright.dev/docs/api/class-browsercontext#browser-context-event-dialog) del contexto (consulta [Dialogs](https://playwright.dev/docs/dialogs)). Los marcos integrados usan [`contentFrame`](https://playwright.dev/docs/api/class-locator#locator-content-frame) (consulta [Frames](https://playwright.dev/docs/frames)).
:::
