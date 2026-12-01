---
title: Encontrar el elemento correcto
description: Indica a Allgreen en qué botón, enlace, campo o texto actúa un paso, para que lo encuentre siempre.
sidebar:
  order: 2
---

La mayoría de los pasos actúan sobre un **elemento** de la página: un botón en el que hacer clic, un campo que rellenar, un texto que comprobar. En **El elemento**, le dices a Allgreen cómo reconocerlo, igual que se lo describirías a un compañero: «el botón **Iniciar sesión**», «el campo con la etiqueta **Correo electrónico**».

![Un paso abierto con los campos de su elemento](../../../../assets/screens/es/step-fields.png)

## Deja que Allgreen lo rellene: «Elegir en la página»

La forma más rápida: elige **Elegir en la página**. Se abre una ventana del navegador en la página sobre la que actúa el paso (la página del último paso **Ir a una página** anterior). Haz clic en el elemento en esa ventana: Allgreen la cierra y rellena los campos por ti. Elige **Cancelar** para dejarlo.

El primer clic en esa ventana elige el elemento. Un elemento que solo aparece después de otros clics (un menú abierto, un formulario rellenado) es más fácil de describir tú mismo.

Si Allgreen dice que todavía no sabe designar este elemento, descríbelo tú en los campos, como se explica a continuación.

## Reconocerlo por

Elige una forma en **Reconocerlo por**:

| Forma | Para qué usarla | Ejemplo |
| --- | --- | --- |
| **Su tipo y su nombre** | Botones, enlaces, encabezados, casillas… En **Tipo de elemento**, elige el tipo; en **Nombre mostrado**, escribe su texto visible o su etiqueta. | Tipo **Botón**, nombre `Añadir al carrito` |
| **Su etiqueta** | Un campo de formulario, por la etiqueta que se ve junto a él. | `Correo electrónico` |
| **Su texto visible** | Cualquier texto de la página: un mensaje, un precio, un título. | `Pedido confirmado` |
| **Su texto indicativo (dentro del campo vacío)** | Un campo sin etiqueta, por el texto gris que muestra mientras está vacío. | `Buscar en la tienda` |
| **Su descripción de imagen (texto alternativo)** | Una imagen, por la descripción escrita para las personas que no pueden verla. | `Logotipo de la empresa` |
| **Su texto de ayuda emergente** | Un elemento, por el pequeño texto que aparece cuando el ratón se detiene sobre él. | `Cerrar` |
| **Su identificador de prueba (puesto por los desarrolladores)** | Un elemento que tus desarrolladores marcaron para las pruebas. Pídeles el identificador. | `checkout-button` |
| **Su código en la página (avanzado)** | El último recurso, cuando nada más nombra el elemento. Pregunta a un desarrollador. | `#cart .total` |

Los tipos más habituales aparecen primero en **Tipo de elemento**: Botón, Enlace, Campo de texto, Casilla de verificación, Botón de opción, Lista desplegable, Encabezado, Región, Ventana, Navegación, Imagen, Elemento de lista. **Más tipos** tiene los demás.

Con **Su tipo y su nombre**, puedes dejar **Nombre mostrado** vacío para aceptar cualquier nombre: por ejemplo, «la ventana de diálogo», sea cual sea su título.

### Solo el texto exacto

Por defecto, el texto que escribes solo tiene que ser **parte** del texto del elemento, y las mayúsculas no importan: `añadir al carrito` encuentra un botón llamado «Añadir al carrito (2)». Marca **Solo el texto exacto** cuando todo el texto deba coincidir, mayúsculas incluidas.

## Cuando coinciden varios elementos

Una página suele tener varios botones «Añadir al carrito». Si coincide más de un elemento, el paso falla y el informe dice cuántos coincidieron. Indica cuál quieres decir:

- **Cuál**: `1` para el primero, `2` para el segundo, en el orden de la página.
- **El último**: el último de ellos, haya los que haya.
- **Que contiene el texto**: el que contiene un texto en algún lugar. Útil para filas y tarjetas: el botón «Quitar» **en la fila que contiene** «Taza azul».
- **Buscar solo dentro de una zona**: buscar solo dentro de otro elemento, como una región, un formulario, una ventana o la tarjeta de un producto. La zona se describe igual que un elemento. Una zona puede estar a su vez dentro de otra zona, hasta tres niveles. **Quitar la zona** la elimina.

La frase del paso muestra tu elección, por ejemplo: Hacer clic en el 2.º botón «Añadir al carrito» en la región «Producto B».

## ¿Dónde está? (marcos integrados)

Algunas partes de una página son otra página integrada dentro: un formulario de pago, un mapa, un reproductor de vídeo. Allgreen no puede ver dentro de ellas a menos que se lo digas. En **¿Dónde está?**:

- **En la página**: el caso habitual.
- **En un marco integrado, por su título**: escribe el **Título del marco**.
- **En un marco integrado, por su posición**: escribe **Qué marco (1 = el primero de la página)**.

## Consejos para pasos que sigan funcionando

Un plan debería seguir pasando cuando el sitio cambia un poco. Elige la forma de reconocer un elemento que usaría un visitante, porque es la que menos cambia:

- Prefiere **Su tipo y su nombre** y **Su etiqueta**. Siguen lo que un visitante ve y lee.
- Usa **Su texto visible** para mensajes y contenido, no para botones (un texto puede aparecer en varios sitios).
- Usa **Su identificador de prueba** cuando tus desarrolladores los añadan: están hechos para no cambiar.
- Evita **Su código en la página (avanzado)**: se rompe cuando los desarrolladores cambian la disposición de la página, aunque no haya cambiado nada visible.
- Evita **Cuál** cuando puedas: las posiciones cambian cuando se añade contenido. **Que contiene el texto** o **Buscar solo dentro de una zona** suelen durar más.
- Usa nombres cortos y estables. `Añadir al carrito` dura más que `Añadir al carrito – ¡solo quedan 3!`.

:::tip
Si un paso falla con «Ningún elemento coincide», abre la captura del fallo: puede que el texto sea un poco distinto (una errata, otras palabras), o que el elemento esté en un marco integrado.
:::
