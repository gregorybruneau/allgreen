---
title: Comprobaciones
description: Todas las comprobaciones que un plan puede hacer sobre un elemento, sobre la página o sobre un campo.
sidebar:
  order: 4
---

Una **comprobación** es un paso que pasa o falla. Es la forma en que un plan te dice que tu sitio funciona: «se muestra el mensaje de confirmación», «el carrito indica 2 artículos», «la dirección termina en /gracias».

Para añadir una, elige **Añadir un paso** y luego una de las tres familias de **Comprobar**:

- **Comprobar un elemento**: algo de la página.
- **Comprobar la página**: su dirección, su título, su último cuadro de diálogo, su apariencia.
- **Comprobar un campo**: lo que contiene un campo.

Después elige la comprobación exacta en **Qué se comprueba**. Puedes cambiarla más tarde y el elemento se conserva.

:::note[Las comprobaciones esperan un poco]
Una comprobación no falla a la primera. Espera a pasar durante unos segundos (la **Paciencia** definida en **Ajustes del proyecto**) y luego falla. Así que no necesitas pausas antes de una comprobación.
:::

## Comprobar un elemento

Primero indica qué elemento, como en cualquier paso (consulta [Encontrar el elemento correcto](/allgreen/es/write/elements/)). Luego, en **Qué se comprueba**:

| Qué se comprueba | Pasa cuando |
| --- | --- |
| **se muestra** | El elemento está visible en la página. La comprobación más habitual. |
| **no se muestra** | El elemento no está o está oculto: un mensaje de error que desapareció, una ventana cerrada. |
| **está en la página, aunque esté oculto** | El elemento existe en la página, visible o no. |
| **contiene un texto** | El texto del elemento contiene el **Texto esperado**. |
| **cuántos hay** | Coinciden exactamente **Cuántos** elementos (`0` o más). Por ejemplo, 3 filas en el carrito. |
| **está activado** | Un botón o un campo se puede usar. |
| **está desactivado** | Un botón o un campo está en gris y no se puede usar. |
| **está marcado** | Una casilla o un botón de opción está marcado. |
| **se puede editar** | Puedes escribir en el campo (no es de solo lectura ni está desactivado). |
| **está vacío** | Un campo no contiene nada, o un elemento no tiene texto. |
| **tiene el foco** | El elemento tiene el cursor, por ejemplo el campo en el que escribes. |
| **está en pantalla sin desplazarse** | El elemento se ve en la pantalla tal como está, sin desplazarse. |
| **tiene un atributo** | Una de las propiedades ocultas del elemento tiene un valor dado (ver más abajo). |
| **tiene la misma apariencia** | El elemento tiene la misma apariencia que una imagen guardada. Consulta [Comprobaciones de apariencia](/allgreen/es/write/looks/). |

### Lo contrario

La mayoría de las comprobaciones de elemento tienen una casilla **Lo contrario (comprueba que no es así)**. Márcala para comprobar lo inverso: «no está activado», «no está marcado», «no contiene el texto», «el número no es 3».

**se muestra** y **no se muestra** ya son lo contrario la una de la otra, así que no tienen casilla. **tiene la misma apariencia** tampoco la tiene.

### Texto exacto

Con **contiene un texto**, basta con que el texto forme parte del texto del elemento: `2 artículos` pasa con «Tu carrito: 2 artículos». Marca **Exactamente este texto** cuando todo el texto deba ser ese texto.

### Recuentos

**cuántos hay** cuenta todos los elementos que coinciden con la descripción, por ejemplo todos los botones «Quitar», o todos los elementos de lista dentro de la región «Carrito». Úsalo para comprobar que añadir un producto añade una fila, o que una búsqueda no encuentra nada (`0`).

### Atributos

Algunas cosas no se ven como texto, pero la página las guarda: adónde lleva un enlace, la descripción de una imagen. **tiene un atributo** las comprueba:

- **Atributo**: su nombre, por ejemplo `href` para la dirección de un enlace, o `alt` para la descripción de una imagen.
- **Su valor**: el valor esperado.

Pregunta a un desarrollador si no estás seguro del nombre del atributo.

## Comprobar la página

| Qué se comprueba | Pasa cuando |
| --- | --- |
| **su dirección** | La **Dirección de la página** contiene el texto que indicas, por ejemplo `/gracias` después de un pedido. Marca **Exactamente esta dirección** para una coincidencia exacta. |
| **su título** | El **Título de la página** (el nombre en la pestaña del navegador) contiene el texto. Marca **Exactamente este título** para una coincidencia exacta. |
| **su último cuadro de diálogo** | El último cuadro de diálogo del navegador («¿Estás seguro?», «¡Guardado!») tenía un mensaje que contiene **Su mensaje contiene**. |
| **tiene la misma apariencia** | La página tiene la misma apariencia que una imagen guardada. Consulta [Comprobaciones de apariencia](/allgreen/es/write/looks/). |

### Mensajes de los cuadros de diálogo

Los cuadros de diálogo del navegador son las pequeñas ventanas grises que muestra el propio navegador, con un botón OK y a veces Cancelar. Para comprobar uno:

1. Antes del clic que lo muestra, añade **Responder al próximo cuadro de diálogo** y elige **Aceptar (OK)** o **Rechazar (Cancelar)**. Sin eso, el cuadro de diálogo se rechaza.
2. Añade el clic.
3. Añade **Comprobar la página**, con **su último cuadro de diálogo**, y escribe una parte del mensaje esperado.

El paso dice: Comprobar que el mensaje del último cuadro de diálogo contiene «¿Estás seguro».

:::note
Una ventana dibujada por el propio sitio (la mayoría de los avisos de cookies, las ventanas de inicio de sesión) no es un cuadro de diálogo del navegador: compruébala como un elemento.
:::

## Comprobar un campo

**su valor** pasa si un campo contiene exactamente el **Valor esperado**: por ejemplo un código postal ya rellenado, o la cantidad en el carrito.

- Para una lista que admite varias opciones, marca **Varios valores (una lista que admite varios)** e indica cada valor (**Añadir otro** añade uno más).
- El valor esperado puede ser un secreto: marca **Usar un secreto** (consulta [Escribir pasos](/allgreen/es/write/steps/#usar-un-secreto)).

:::note[Bajo el capó]
Cada comprobación es una [aserción](https://playwright.dev/docs/test-assertions) de Playwright, que se repite hasta que pasa o se le acaba el tiempo: por ejemplo [`toBeVisible`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-be-visible), [`toContainText`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-contain-text) y [`toHaveText`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-text), [`toHaveCount`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-count), [`toHaveAttribute`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-attribute), [`toHaveValue`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-value), [`toHaveURL`](https://playwright.dev/docs/api/class-pageassertions#page-assertions-to-have-url) y [`toHaveTitle`](https://playwright.dev/docs/api/class-pageassertions#page-assertions-to-have-title). «Lo contrario» es [`not`](https://playwright.dev/docs/test-assertions#negating-matchers); la comprobación del cuadro de diálogo usa [`expect.poll`](https://playwright.dev/docs/test-assertions#expectpoll).
:::
