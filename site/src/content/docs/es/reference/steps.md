---
title: Todos los pasos
description: Cada paso y cada comprobación que puedes añadir a un plan, con la frase que muestra y lo que hace.
sidebar:
  order: 1
---

En el editor de planes, **Añadir un paso** abre un menú en cuatro grupos: **Ir a algún sitio**, **Actuar en la página**, **Comprobar** y **Dejar constancia**. También puedes buscar en él: escribe «clic», «comprobar», «dirección»…

Cada paso se muestra como una frase. Los ejemplos de abajo son esas frases. Un valor que viene de un secreto se muestra como `••••`.

## Ir a algún sitio

| Paso | Frase de ejemplo | Qué hace |
| --- | --- | --- |
| **Ir a una página** | Ir a /carrito | Abre una página del sitio. En **Dirección de la página**, indica la parte después de la dirección del sitio, empezando por `/`. Normalmente, el primer paso de un plan. |
| **Volver atrás** | Volver atrás | Vuelve a la página anterior, como el botón Atrás del navegador. |
| **Avanzar** | Avanzar | Avanza de nuevo después de volver atrás. |
| **Recargar la página** | Recargar la página | Carga la página otra vez. |
| **Volver a la primera pestaña** | Volver a la primera pestaña | Tras un clic que abrió una pestaña nueva, vuelve a la pestaña donde empezó el plan. |
| **Esperar a que…** | Esperar a que el elemento status «Cargando» desaparezca (10 s como máximo) | Espera a que un elemento **aparezca** o **desaparezca**, como máximo de 1 a 120 segundos. Mejor que esperar un tiempo fijo. |
| **Esperar un momento** | Esperar 2000 ms | Hace una pausa de un tiempo fijo, en milisegundos (1000 = 1 segundo, 30000 como máximo). Un último recurso: los demás pasos ya esperan a la página. |

## Actuar en la página

| Paso | Frase de ejemplo | Qué hace |
| --- | --- | --- |
| **Hacer clic** | Hacer clic en el botón «Añadir al carrito» | Hace clic en un elemento. **Tipo de clic**: **Clic simple**, **Doble clic** o **Clic derecho**. **Qué hace el clic**: **Nada más**, **Abre una pestaña nueva (los pasos siguientes ocurren allí)** o **Descarga un archivo** (consulta [Pestañas, cuadros de diálogo y descargas](/allgreen/es/write/tabs-dialogs-downloads/)). |
| | Hacer doble clic en «Producto B» | Un doble clic. |
| | Hacer clic en el enlace «Condiciones», que abre una pestaña nueva | Un clic que abre una pestaña. |
| | Hacer clic en el enlace «Factura» y descargar un archivo cuyo nombre contiene «.pdf» | Un clic que descarga un archivo. |
| **Pasar el ratón sobre un elemento** | Pasar el ratón sobre el botón «Cuenta» | Pasa el ratón por encima sin hacer clic: menús que se abren al pasar el ratón, textos de ayuda emergentes. |
| **Rellenar un campo** | Rellenar «Correo electrónico» con «ana@example.com» | Escribe un texto en un campo. Puede **Usar un secreto**. Activa **Escribir tecla por tecla (para los campos que reaccionan a cada tecla)** para los campos de búsqueda que proponen sugerencias mientras escribes. Si se deja vacío, vacía el campo. |
| | Escribir «par» en «Ciudad» tecla por tecla | Escrito tecla por tecla. |
| | Vaciar «Cupón» | Un valor vacío vacía el campo. |
| **Elegir en una lista** | Seleccionar «España» en «País» | Elige una opción en una lista desplegable. **Varias opciones** elige más de una en una lista que lo admite. Puede usar un secreto. |
| **Marcar o desmarcar** | Marcar «Acepto las condiciones» / Desmarcar «Boletín» | Marca o desmarca una casilla, o elige un botón de opción. |
| **Pulsar una tecla** | Pulsar «Enter» en «Buscar» | Pulsa una tecla como `Enter`, `Tab`, `Escape` o `ArrowDown`, en la página o en un elemento concreto (**Pulsarla en un elemento concreto**). |
| **Subir un archivo** | Subir «cv.pdf» en «Tu currículum» | Envía uno o varios archivos mediante un formulario. Los archivos se guardan en el proyecto, para que el plan los encuentre dondequiera que se ejecute. |
| **Arrastrar y soltar** | Arrastrar «Tarea 1» sobre la región «Hecho» | Arrastra un elemento y lo suelta sobre otro. |
| **Desplazarse hasta un elemento** | Desplazarse hasta el encabezado «Contacto» | Desplaza la página hasta que el elemento esté en pantalla. |
| **Desplazar la página** | Desplazar la página 3 pantallas hacia abajo | Desplaza **Hacia abajo** o **Hacia arriba** de 1 a 20 alturas de pantalla. |
| **Poner el foco en un elemento** | Poner el foco en «Correo electrónico» | Pone el cursor en un elemento sin hacer clic. |
| **Tocar un elemento** | Tocar el botón «Menú» | Toca un elemento con el dedo en un teléfono o una tableta. En un ordenador, hace clic. |
| **Responder al próximo cuadro de diálogo** | En el próximo cuadro de diálogo, aceptar respondiendo «París» | Indica cómo responder al próximo cuadro de diálogo del navegador: **Aceptar (OK)** (con un **Texto que escribir** opcional) o **Rechazar (Cancelar)**. Ponlo antes del clic que muestra el cuadro de diálogo. |

## Comprobar

Elige **Comprobar un elemento**, **Comprobar la página** o **Comprobar un campo**, y luego elige **Qué se comprueba**.

### Comprobar un elemento

La mayoría tienen **Lo contrario (comprueba que no es así)**: la frase dice entonces «no está», «no tiene»…

| Qué se comprueba | Frase de ejemplo | Pasa cuando |
| --- | --- | --- |
| **se muestra** | Comprobar que «Pedido confirmado» está visible | El elemento está visible. La comprobación más habitual. |
| **no se muestra** | Comprobar que el elemento alert «Error» no está visible | El elemento no está o está oculto. |
| **está en la página, aunque esté oculto** | Comprobar que la región «Carrito» está en la página, aunque esté oculta | El elemento existe en la página, visible o no. |
| **contiene un texto** | Comprobar que el elemento status «Total» contiene el texto «42 €» | El texto del elemento contiene el texto indicado, o es exactamente ese (**Exactamente este texto**). |
| **cuántos hay** | Comprobar que 3 elementos corresponden al elemento article «Producto» | Corresponden exactamente ese número de elementos (**Cuántos**, 0 o más). |
| **está activado** | Comprobar que el botón «Pagar» está activado | El elemento se puede usar. |
| **está desactivado** | Comprobar que el botón «Pagar» está desactivado | El elemento está en gris. |
| **está marcado** | Comprobar que «Recordarme» está marcado | La casilla o el botón de opción está marcado. |
| **se puede editar** | Comprobar que «Nombre» se puede editar | Podrías escribir en el campo. |
| **está vacío** | Comprobar que «Buscar» está vacío | El campo, o el elemento, no contiene nada. |
| **tiene el foco** | Comprobar que «Correo electrónico» tiene el foco | El cursor está en este elemento. |
| **está en pantalla sin desplazarse** | Comprobar que el botón «Comprar» está en pantalla sin desplazarse | El elemento se ve sin desplazar la página. |
| **tiene un atributo** | Comprobar que el enlace «Inicio» tiene el atributo «href» con el valor «/» | Una de las propiedades ocultas del elemento (**Atributo**, por ejemplo `href` para la dirección de un enlace o `alt` para la descripción de una imagen) tiene **Su valor**. Puede usar un secreto. |
| **tiene la misma apariencia** | Comprobar que el elemento banner «Cabecera» tiene la misma apariencia que «Cabecera» | El elemento se ve como cuando se guardó la referencia (ver más abajo). |

### Comprobar la página

| Qué se comprueba | Frase de ejemplo | Pasa cuando |
| --- | --- | --- |
| **su dirección** | Comprobar que la dirección contiene /gracias | La dirección de la página contiene el texto, o es exactamente ese (**Exactamente esta dirección**). |
| **su título** | Comprobar que el título contiene «Pago» | El título (el nombre en la pestaña del navegador) contiene el texto, o es exactamente ese (**Exactamente este título**). |
| **su último cuadro de diálogo** | Comprobar que el mensaje del último cuadro de diálogo contiene «¿Estás seguro» | El mensaje del último cuadro de diálogo del navegador contiene el texto (**Su mensaje contiene**). |
| **tiene la misma apariencia** | Comprobar que la página tiene la misma apariencia que «Inicio» (ignorando 1 zona) | La página, **Lo que está en pantalla** o **Toda la página**, se ve como cuando se guardó la referencia. |

### Comprobar un campo

| Qué se comprueba | Frase de ejemplo | Pasa cuando |
| --- | --- | --- |
| **su valor** | Comprobar que «Código postal» tiene el valor «28001» | El campo contiene exactamente el **Valor esperado**. **Varios valores (una lista que admite varios)** comprueba cada opción de una lista. Puede usar un secreto. |

### Tiene la misma apariencia

La primera ejecución de una comprobación «tiene la misma apariencia» guarda una imagen como **referencia** (dale un **Nombre de la referencia**). Las siguientes ejecuciones comparan con ella. Puedes añadir una **Zona que ignorar** (una fecha, un anuncio, un carrusel) y elegir la **Exigencia**: **Estricta: exactamente igual**, **Normal** o **Flexible**. Cuando la apariencia cambió a propósito, abre el fallo y haz clic en **Aceptar la nueva apariencia** (o en **Aceptar todas las apariencias nuevas** en el informe). Consulta [Tiene la misma apariencia](/allgreen/es/write/looks/).

## Dejar constancia

| Paso | Frase de ejemplo | Qué hace |
| --- | --- | --- |
| **Hacer una captura de pantalla** | Hacer una captura de toda la página «Carrito lleno» | Toma una imagen, que se muestra en el informe para cada navegador y dispositivo. **Qué capturar**: **Lo que está en pantalla**, **Toda la página** o **Un solo elemento**. |

## El elemento sobre el que actúa un paso

La mayoría de los pasos actúan sobre un elemento. Lo describes con **Reconocerlo por** (su tipo y su nombre, su etiqueta, su texto visible…), y puedes precisarlo con **Cuál**, **El último**, **Que contiene el texto**, **Buscar solo dentro de una zona** o **¿Dónde está?** (un marco integrado). Consulta [la guía sobre los elementos](/allgreen/es/write/elements/).
