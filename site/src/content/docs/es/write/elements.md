---
title: Encontrar el elemento correcto
description: Indica a Allgreen sobre qué botón, enlace, campo o texto actúa un paso, para que lo encuentre siempre.
sidebar:
  order: 2
---

La mayoría de los pasos actúan sobre un **elemento** de la página: un botón en el que hacer clic, un campo que rellenar, un texto que comprobar. En **El elemento**, le dices a Allgreen cómo reconocerlo, igual que se lo describirías a un compañero: «el botón **Iniciar sesión**», «el campo con la etiqueta **Correo electrónico**».

![Un paso abierto con los campos de su elemento](../../../../assets/screens/es/step-fields.png)

## Deja que Allgreen lo rellene

Lo más rápido es hacer clic en el elemento en la página: elige **Elegir en la página** y haz clic en él. Consulta [Elegir en la página](/allgreen/es/write/recording/#elegir-en-la-página). Si Allgreen no sabe designar el elemento, descríbelo tú mismo, como se explica a continuación.

## Reconocerlo por

Elige una forma en **Reconocerlo por**:

| Forma | Para qué sirve | Ejemplo |
| --- | --- | --- |
| **Su tipo y su nombre** | Botones, enlaces, encabezados, casillas… En **Tipo de elemento**, elige el tipo; en **Nombre mostrado**, escribe su texto visible o su etiqueta. | Tipo **Botón**, nombre `Añadir al carrito` |
| **Su etiqueta** | Un campo de formulario, por la etiqueta que se muestra a su lado. | `Correo electrónico` |
| **Su texto visible** | Cualquier texto de la página: un mensaje, un precio, un título. | `Pedido confirmado` |
| **Su texto indicativo (dentro del campo vacío)** | Un campo sin etiqueta, por el texto gris que muestra mientras está vacío. | `Buscar en la tienda` |
| **Su descripción de imagen (texto alternativo)** | Una imagen, por la descripción escrita para quienes no pueden verla. | `Logotipo de la empresa` |
| **Su texto de ayuda emergente** | Un elemento, por el pequeño texto que aparece cuando el ratón se detiene sobre él. | `Cerrar` |
| **Su identificador de prueba (puesto por los desarrolladores)** | Un elemento que tus desarrolladores marcaron para las pruebas. Pídeles el identificador. | `checkout-button` |
| **Su código en la página (avanzado)** | El último recurso, cuando nada más designa el elemento. Pregunta a un desarrollador. | `#cart .total` |

Los tipos más habituales aparecen primero en **Tipo de elemento**: Botón, Enlace, Campo de texto, Casilla de verificación, Botón de opción, Lista desplegable, Encabezado, Región, Ventana, Navegación, Imagen, Elemento de lista. **Más tipos** tiene los demás.

Con **Su tipo y su nombre**, puedes dejar **Nombre mostrado** vacío para aceptar cualquier nombre: por ejemplo, «la ventana del cuadro de diálogo», sea cual sea su título.

### Solo el texto exacto

Por defecto, basta con que el texto que escribes sea **una parte** del texto del elemento, y las mayúsculas no importan: `añadir al carrito` encuentra un botón llamado «Añadir al carrito (2)». Marca **Solo el texto exacto** cuando todo el texto deba coincidir, mayúsculas incluidas.

## Cuando coinciden varios elementos

Una página tiene a menudo varios botones «Añadir al carrito». Si coincide más de un elemento, el paso falla y el informe dice cuántos coincidieron. Indica cuál quieres decir:

- **Cuál**: `1` para el primero, `2` para el segundo, en el orden de la página.
- **El último**: el último de ellos, haya los que haya.
- **Que contiene el texto**: el que contiene un texto en algún lugar. Útil para filas y tarjetas: el botón «Quitar» **en la fila que contiene** «Taza azul».
- **Buscar solo dentro de una zona**: busca solo dentro de otro elemento, como una región, un formulario, una ventana o la tarjeta de un producto. La zona se describe igual que un elemento. Una zona puede estar a su vez dentro de otra zona, hasta tres niveles. **Quitar la zona** la elimina.

La frase del paso muestra tu elección, por ejemplo: Hacer clic en el 2.º botón «Añadir al carrito» en la región «Producto B».

## ¿Dónde está? (marcos integrados)

Algunas partes de una página son otra página integrada dentro de ella: un formulario de pago, un mapa, un reproductor de vídeo. Allgreen no puede ver dentro de ellas a menos que se lo digas. En **¿Dónde está?**:

- **En la página**: el caso habitual.
- **En un marco integrado, por su título**: escribe el **Título del marco**.
- **En un marco integrado, por su posición**: escribe **Qué marco (1 = el primero de la página)**.

## Consejos para pasos que sigan funcionando

Un plan debería seguir pasando cuando el sitio cambia un poco. Elige la forma de reconocer un elemento que usaría un visitante, porque es la que menos cambia:

- Prefiere **Su tipo y su nombre** y **Su etiqueta**. Siguen lo que un visitante ve y lee.
- Usa **Su texto visible** para mensajes y contenido, no para botones (un texto puede aparecer en varios sitios).
- Usa **Su identificador de prueba** cuando tus desarrolladores los añadan: están hechos para no cambiar.
- Evita **Su código en la página (avanzado)**: se rompe cuando los desarrolladores cambian la estructura de la página, aunque no haya cambiado nada visible.
- Evita **Cuál** cuando puedas: las posiciones cambian cuando se añade contenido. **Que contiene el texto** o **Buscar solo dentro de una zona** suelen durar más.
- Usa nombres cortos y estables. `Añadir al carrito` dura más que `Añadir al carrito (¡solo quedan 3!)`.

:::tip
Si un paso falla con «Ningún elemento coincide», abre la captura del fallo: puede que el texto sea ligeramente distinto (una errata, otras palabras), o que el elemento esté en un marco integrado.
:::

:::note[Bajo el capó]
Cada forma de **Reconocerlo por** es un [locator](https://playwright.dev/docs/locators) de Playwright: [`getByRole`](https://playwright.dev/docs/api/class-locator#locator-get-by-role), [`getByLabel`](https://playwright.dev/docs/api/class-locator#locator-get-by-label), [`getByText`](https://playwright.dev/docs/api/class-locator#locator-get-by-text), [`getByPlaceholder`](https://playwright.dev/docs/api/class-locator#locator-get-by-placeholder), [`getByAltText`](https://playwright.dev/docs/api/class-locator#locator-get-by-alt-text), [`getByTitle`](https://playwright.dev/docs/api/class-locator#locator-get-by-title), [`getByTestId`](https://playwright.dev/docs/api/class-locator#locator-get-by-test-id) y [CSS](https://playwright.dev/docs/locators#locate-by-css-or-xpath). **Solo el texto exacto** es la opción [`exact`](https://playwright.dev/docs/locators#locate-by-text). **Cuál** y **El último** son [`nth`](https://playwright.dev/docs/api/class-locator#locator-nth) y [`last`](https://playwright.dev/docs/api/class-locator#locator-last); **Que contiene el texto** es [`filter`](https://playwright.dev/docs/api/class-locator#locator-filter); **Buscar solo dentro de una zona** [encadena locators](https://playwright.dev/docs/locators#matching-inside-a-locator). Los marcos integrados usan [`contentFrame`](https://playwright.dev/docs/api/class-locator#locator-content-frame) (consulta [Frames](https://playwright.dev/docs/frames)). Un locator falla cuando coinciden varios elementos: es el [modo estricto](https://playwright.dev/docs/locators#strictness) de Playwright.
:::
