---
title: Escribir pasos
description: Todos los tipos de paso que puedes añadir a un plan, y cómo editar, mover y eliminar pasos.
sidebar:
  order: 1
---

Un plan es una lista de pasos. Añades cada uno con **Añadir un paso**, que abre una ventana con todos los tipos de paso, en cuatro grupos. Escribe una palabra en el cuadro de búsqueda de arriba (como «clic», «comprobar» o «dirección») para encontrar uno rápidamente.

![La ventana «Añadir un paso»](../../../../assets/screens/es/add-step.png)

## Ir a algún sitio

| Paso | Qué hace |
| --- | --- |
| **Ir a una página** | Abre una página del sitio, por ejemplo `/cart`. Normalmente, el primer paso de un plan. |
| **Volver atrás** | Vuelve a la página anterior, como el botón Atrás del navegador. |
| **Avanzar** | Avanza de nuevo después de volver atrás. |
| **Recargar la página** | Carga la página otra vez, como el botón Recargar del navegador. |
| **Volver a la primera pestaña** | Tras un clic que abrió una pestaña nueva, vuelve a la pestaña donde empezó el plan. |
| **Esperar a que…** | Espera a que un elemento aparezca o desaparezca, hasta unos segundos (de 1 a 120). |
| **Esperar un momento** | Hace una pausa de un tiempo fijo, en milisegundos (1000 = 1 segundo, 30000 como máximo). |

:::tip[Evita las pausas fijas]
Cada paso ya espera a que la página esté lista. Usa **Esperar a que…** cuando algo lento deba aparecer o desaparecer (un indicador de carga), y **Esperar un momento** solo como último recurso.
:::

## Actuar en la página

| Paso | Qué hace |
| --- | --- |
| **Hacer clic** | Hace clic en un botón, un enlace, una pestaña o cualquier otro elemento. En **Tipo de clic**: **Clic simple**, **Doble clic** o **Clic derecho**. |
| **Pasar el ratón sobre un elemento** | Pasa el ratón sobre un elemento sin hacer clic: menús que se abren al pasar el ratón, textos de ayuda emergentes. |
| **Rellenar un campo** | Escribe un texto en un campo: correo electrónico, búsqueda, contraseña. Deja **Texto que escribir** vacío para vaciar el campo. |
| **Elegir en una lista** | Elige una opción en una lista desplegable, por ejemplo un país o una talla. Marca **Varias opciones** para una lista que admite varias. |
| **Marcar o desmarcar** | Marca o desmarca una casilla, o elige un botón de opción. En **Dejar la casilla**: **Marcada** o **Sin marcar**. |
| **Pulsar una tecla** | Pulsa una tecla como `Enter`, `Tab`, `Escape` o `ArrowDown`, en la página o, con **Pulsarla en un elemento concreto**, en un campo concreto. |
| **Subir un archivo** | Envía un archivo mediante un formulario, por ejemplo un currículum o una foto. |
| **Arrastrar y soltar** | Arrastra un elemento (**El elemento que arrastrar**) y lo suelta sobre otro (**Soltarlo sobre**). |
| **Desplazarse hasta un elemento** | Desplaza la página hasta que un elemento esté en pantalla. |
| **Desplazar la página** | Desplaza toda la página **Hacia abajo** o **Hacia arriba** de 1 a 20 pantallas: para cargar más resultados o llegar al final. |
| **Poner el foco en un elemento** | Pone el cursor en un elemento sin hacer clic. |
| **Tocar un elemento** | Toca un elemento con el dedo, en un teléfono o una tableta. En un ordenador, hace clic en él. |
| **Responder al próximo cuadro de diálogo** | Indica cómo responder al próximo cuadro de diálogo del navegador («¿Estás seguro?»): **Aceptar (OK)** o **Rechazar (Cancelar)**, con un **Texto que escribir (opcional)** cuando el cuadro de diálogo hace una pregunta. Ponlo **antes** del clic que muestra el cuadro de diálogo. |

:::note[Algunos campos reaccionan a cada tecla]
Un cuadro de búsqueda que hace sugerencias mientras escribes puede ignorar un texto rellenado de golpe. En **Rellenar un campo**, marca **Escribir tecla por tecla (para los campos que reaccionan a cada tecla)**.
:::

### Qué hace un clic después

Un paso **Hacer clic** tiene un ajuste **Qué hace el clic**:

- **Nada más**: el caso habitual.
- **Abre una pestaña nueva (los pasos siguientes ocurren allí)**: los pasos siguientes actúan en la pestaña nueva. Usa **Volver a la primera pestaña** para regresar.
- **Descarga un archivo**: el plan espera a la descarga. En **Su nombre contiene (opcional)**, puedes comprobar su nombre, por ejemplo `factura` o `.pdf`. El archivo se guarda en el informe.

## Comprobar

Las comprobaciones son lo que hace útil un plan: pasan o fallan. La ventana ofrece tres familias:

- **Comprobar un elemento**: un elemento se muestra, está oculto, contiene un texto, está activado, marcado, vacío…
- **Comprobar la página**: su dirección, su título, su último cuadro de diálogo, o su apariencia.
- **Comprobar un campo**: el valor que contiene un campo.

Después de elegir una familia, elige la comprobación exacta en **Qué se comprueba**. Consulta [Comprobaciones](/allgreen/es/write/checks/) para verlas todas, y [Comprobaciones de apariencia](/allgreen/es/write/looks/) para comparar la apariencia de una página.

## Dejar constancia

| Paso | Qué hace |
| --- | --- |
| **Hacer una captura de pantalla** | Fotografía la página en ese punto del plan. Dale un **Nombre de la captura**, como `Carrito lleno`, para encontrarla en el informe. En **Qué capturar**: **Lo que está en pantalla**, **Toda la página** o **Un solo elemento**. |

## Editar, mover y eliminar pasos

Cada paso se muestra como una frase, por ejemplo: Hacer clic en el botón «Añadir al carrito».

- **Editar** abre los campos del paso; **Cerrar** lo vuelve a plegar en su frase. Solo hay un paso abierto a la vez.
- **Qué hacer**, arriba de un paso abierto, cambia su tipo. Se conserva lo que sigue teniendo sentido: el elemento, el texto escrito, la dirección.
- Los botones de flecha suben o bajan un paso.
- El botón de la papelera elimina un paso.

No se guarda nada hasta que eliges **Guardar**. Un paso con un problema muestra **Por corregir**, y el campo que corregir dice por qué.

![Un paso abierto con sus campos](../../../../assets/screens/es/step-fields.png)

## Usar un secreto

Una contraseña no debe escribirse en un plan: los planes son archivos que quizá compartas. Guárdala mejor como un **secreto**.

1. En un paso **Rellenar un campo** (o **Elegir en una lista**, o una comprobación del valor de un campo), marca **Usar un secreto**.
2. En **Secreto**, elige un secreto o escribe un nombre nuevo, en mayúsculas, por ejemplo `PASSWORD`.
3. Si el secreto todavía no tiene valor, aparece un campo **Valor de PASSWORD**: escribe el valor y elige **Establecer**. Se guarda al instante, solo en este ordenador, y nunca se vuelve a mostrar.

El paso se lee entonces con puntos en lugar del valor, por ejemplo: Rellenar «Password» con ••••.

También puedes añadir, cambiar o borrar secretos en la página **Secretos**.

![La página Secretos](../../../../assets/screens/es/secrets.png)

:::caution
Un secreto nunca aparece en el informe ni en el plan. Pero un secreto escrito en un campo normal (no un campo de contraseña) se puede leer en las capturas, los vídeos y las trazas de la ejecución.
:::

## Subir un archivo

En un paso **Subir un archivo**, elige **Elegir un archivo…** y selecciona el archivo en tu ordenador. Allgreen lo copia en el proyecto (en `allgreen/files/`), para que el plan lo encuentre en cualquier ordenador al que vaya el proyecto. Puedes elegir varios archivos.

:::note[Bajo el capó]
Cada paso se convierte en un [`test.step`](https://playwright.dev/docs/api/class-test#test-step), con su frase como nombre. **Ir a una página** es [`page.goto`](https://playwright.dev/docs/api/class-page#page-goto); las acciones son [`click`](https://playwright.dev/docs/api/class-locator#locator-click), [`fill`](https://playwright.dev/docs/api/class-locator#locator-fill) (o [`pressSequentially`](https://playwright.dev/docs/api/class-locator#locator-press-sequentially), tecla por tecla), [`selectOption`](https://playwright.dev/docs/api/class-locator#locator-select-option), [`setChecked`](https://playwright.dev/docs/api/class-locator#locator-set-checked), [`press`](https://playwright.dev/docs/api/class-locator#locator-press), [`setInputFiles`](https://playwright.dev/docs/api/class-locator#locator-set-input-files), [`dragTo`](https://playwright.dev/docs/api/class-locator#locator-drag-to), [`hover`](https://playwright.dev/docs/api/class-locator#locator-hover) y [`tap`](https://playwright.dev/docs/api/class-locator#locator-tap) de Playwright (consulta [Actions](https://playwright.dev/docs/input)). Los pasos esperan a la página por sí solos gracias a la [espera automática](https://playwright.dev/docs/actionability); **Esperar un momento** es [`page.waitForTimeout`](https://playwright.dev/docs/api/class-page#page-wait-for-timeout).
:::
