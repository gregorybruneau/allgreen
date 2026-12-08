---
title: Comprobaciones de apariencia
description: Comprueba que una página o un elemento sigue teniendo la misma apariencia que antes, y acepta una nueva apariencia cuando cambia a propósito.
sidebar:
  order: 5
---

Una **comprobación de apariencia** compara una imagen de la página, o de un elemento, con una imagen guardada antes: la **referencia**. Detecta lo que otras comprobaciones no ven: una maquetación rota, una imagen que falta, un botón que cambió de color.

Una comprobación de apariencia compara imágenes fijas. Para el movimiento (animaciones, efectos al pasar el ratón), [graba cada plan](/allgreen/es/run/running/#grabar-cada-plan-jugado-como-por-una-persona) y mira el vídeo.

## Añadir una comprobación de apariencia

- **Toda la página, o lo que está en pantalla**: elige **Añadir un paso**, luego **Comprobar la página**, y en **Qué se comprueba**, elige **tiene la misma apariencia**.
- **Un solo elemento** (un encabezado, la tarjeta de un producto, un gráfico): elige **Comprobar un elemento**, luego **tiene la misma apariencia**, e indica qué elemento (consulta [Encontrar el elemento correcto](/allgreen/es/write/elements/)).

Después rellena:

- **Nombre de la referencia**: cada apariencia de un plan tiene su propio nombre, por ejemplo `Inicio` o `Carrito`.
- **Toda la página** (para la apariencia de una página): márcala para comparar toda la página, de arriba abajo. Sin marcar, solo se compara lo que está en pantalla.

El paso dice, por ejemplo: Comprobar que la página tiene la misma apariencia que «Inicio».

## La primera ejecución guarda la referencia

La primera vez, una comprobación de apariencia no tiene nada con lo que comparar. Así que la primera ejecución toma la imagen, la guarda como referencia y pasa. El informe lo dice: «Esta ejecución guardó 1 referencia nueva: las siguientes compararán con ella.»

A partir de entonces, cada ejecución compara con esa referencia.

Las referencias se guardan en el proyecto, en `allgreen/references/`, una imagen por apariencia, navegador, dispositivo y sistema. Una página nunca se ve exactamente igual en Chromium y en WebKit, en un ordenador y en un teléfono, o en Windows y en macOS: cada uno tiene su propia referencia. Así que la primera ejecución en otro sistema (macOS después de Windows, por ejemplo) también guarda referencias nuevas.

:::tip
Ejecuta el plan una vez cuando la página se vea bien, y revisa las referencias nuevas antes de fiarte de ellas.
:::

## Zonas que ignorar

Algunas partes de una página cambian en cada visita: la fecha de hoy, un carrusel, un anuncio, un contador de «3 personas están viendo esto». Harían fallar la comprobación cada vez. Déjalas fuera:

1. Elige **Añadir una zona que ignorar**.
2. Describe la zona como cualquier elemento (por ejemplo **Su tipo y su nombre**: tipo **Región**, nombre `Últimas noticias`).

Cada zona que ignorar se tapa con un recuadro liso antes de comparar. Puedes añadir varias; **Quitar la zona que ignorar** quita una.

Si una comprobación de apariencia falla con «La página no dejó de moverse», añade las partes que se mueven a las zonas que ignorar.

## Exigencia

**Exigencia** define cuánta diferencia se permite:

- **Estricta: exactamente igual**: no puede cambiar ni un solo punto.
- **Normal**: pasa una diferencia mínima, como el suavizado de las letras. La opción habitual.
- **Flexible**: pasa un poco más de diferencia. Para páginas que varían ligeramente de una ejecución a otra.

## Cuando la apariencia cambia

Cuando la página ya no se parece a su referencia, la comprobación falla. Abre el fallo en el informe: muestra tres imágenes una al lado de otra.

![Una apariencia que cambió: la referencia, la imagen obtenida, las diferencias y Aceptar la nueva apariencia](../../../../assets/screens/es/look-changed.png)

- **Referencia**: la imagen guardada.
- **Obtenida**: cómo se veía la página en esta ejecución.
- **Diferencias**: dónde difieren, resaltado.

La frase dice cuánto cambió, por ejemplo: La apariencia cambió: el 4,2 % de la zona es diferente.

Entonces decide:

- **Es un error**: corrige el sitio y vuelve a ejecutar.
- **El cambio es a propósito** (un diseño nuevo, una foto nueva): elige **Aceptar la nueva apariencia**. La imagen obtenida pasa a ser la referencia: «Aceptada: las próximas ejecuciones compararán con esta apariencia.»

Cuando muchas apariencias cambiaron a la vez, por ejemplo tras un rediseño, **Aceptar todas las apariencias nuevas**, arriba del informe, las acepta todas de una vez.

:::note
Si alguien aceptó una apariencia más reciente después de esta ejecución, Allgreen se niega a sustituirla por una más antigua. Vuelve a ejecutar el plan para comparar con la referencia más reciente.
:::

:::caution[Comparte las referencias con los planes]
Las referencias forman parte del proyecto, como los planes. Si compartes la carpeta del proyecto o la guardas en git, incluye `allgreen/references/`.
:::

:::note[Bajo el capó]
Una comprobación de apariencia es la [comparación visual](https://playwright.dev/docs/test-snapshots) de Playwright: [`expect(page).toHaveScreenshot`](https://playwright.dev/docs/api/class-pageassertions#page-assertions-to-have-screenshot-1) para la página, [`expect(locator).toHaveScreenshot`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-screenshot-1) para un elemento. Las **zonas que ignorar** son su opción `mask`, la **Exigencia** sus diferencias permitidas, y **Aceptar la nueva apariencia** hace lo mismo que `--update-snapshots`.
:::
