---
title: Tu primer plan
description: Crea un plan, añade unos pasos y una comprobación, y guárdalo.
sidebar:
  order: 3
---

Un **plan** es un escenario corto en tu sitio, escrito paso a paso: ir a una página, hacer clic en algo, rellenar un campo y luego comprobar que ha pasado lo que tenía que pasar.

En este ejemplo, compruebas que un visitante puede buscar en la tienda y encontrar un producto.

## Crear el plan

1. Abre **Planes** en el menú.
2. En **Nombre del nuevo plan**, escribe un nombre, por ejemplo `Buscar un producto`.
3. Elige **Crear el plan**.

![La lista de planes](../../../../assets/screens/es/plans.png)

El plan se abre en el editor. Ya tiene un paso: **Ir a /**, la página de inicio de tu sitio.

![Un plan abierto en el editor](../../../../assets/screens/es/editor.png)

Cada paso se lee como una frase. Elige **Editar** en un paso para ver sus campos, y **Cerrar** para plegarlo de nuevo.

## Paso 1: ir a una página

El primer paso va a la página de inicio. Para empezar en otro sitio, abre el paso y cambia la **Dirección de la página**: escribe el final de la dirección, empezando por `/`, por ejemplo `/tienda`. La dirección del sitio en sí viene de los [ajustes del proyecto](/allgreen/es/start/first-project/).

## Paso 2: rellenar un campo

1. Elige **Añadir un paso**. Una ventana muestra todos los tipos de paso.
2. Elige **Rellenar un campo**. También puedes escribir «rellenar» en el cuadro de búsqueda de arriba.

   ![La ventana «Añadir un paso»](../../../../assets/screens/es/add-step.png)

3. Indica qué campo. En **Reconocerlo por**, deja **Su etiqueta**, y en **Texto que buscar** escribe la etiqueta que se ve junto al campo, por ejemplo `Buscar`.
4. En **Texto que escribir**, escribe `taza azul`.

El paso ahora dice: Rellenar «Buscar» con «taza azul».

:::tip[¿No sabes cómo nombrar el elemento?]
Elige **Elegir en la página**. Se abre una ventana con tu sitio: haz clic allí en el elemento, y Allgreen rellena los campos por ti. Consulta [Encontrar el elemento correcto](/allgreen/es/guides/elements/).
:::

## Paso 3: hacer clic en un botón

1. Elige **Añadir un paso** y luego **Hacer clic**.
2. **Reconocerlo por** está en **Su tipo y su nombre**, con **Tipo de elemento** en **Botón**. En **Nombre mostrado**, escribe el texto del botón, por ejemplo `Buscar`.

El paso dice: Hacer clic en el botón «Buscar».

## Paso 4: comprobar el resultado

Un plan es útil cuando comprueba algo. Aquí, compruebas que el producto aparece.

1. Elige **Añadir un paso** y luego **Comprobar un elemento**.
2. **Qué se comprueba** está en **se muestra**. Déjalo así.
3. Indica qué elemento. Para un texto de la página, pon **Reconocerlo por** en **Su texto visible**, y en **Texto que buscar** escribe `Taza azul`.

El paso dice: Comprobar que «Taza azul» está visible.

:::note
Los pasos esperan a la página por sí solos: un clic espera a que aparezca el botón, y una comprobación espera unos segundos a que aparezca el texto. No necesitas añadir pausas.
:::

## Guardar

Elige **Guardar**. Verás **Plan guardado**.

Si falta algo, Allgreen te dice qué paso y qué campo, y no guarda. Corrígelo y vuelve a guardar. Si sales del editor sin guardar, Allgreen te pregunta si quieres salir sin guardar.

## Siguiente

[Ejecuta tu plan y lee el informe](/allgreen/es/start/run-and-report/).
