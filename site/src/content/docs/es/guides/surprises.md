---
title: Imprevistos
description: Cierra los avisos de cookies y las ventanas emergentes en cuanto aparecen, y haz fallar un plan cuando la página tiene un error.
sidebar:
  order: 8
---

Algunas cosas pueden pasar en cualquier página, en cualquier momento: un aviso de cookies, una ventana «Suscríbete a nuestro boletín», una burbuja de chat. Escribir un paso para ellas en cada plan sería pesado, y no siempre aparecen. La parte **Imprevistos** de **Ajustes del proyecto** se ocupa de ellas una sola vez, para todos los planes.

## Cerrar un aviso en cuanto aparece

1. Abre **Ajustes del proyecto** y ve a **Imprevistos**.
2. Haz clic en **Añadir algo que cerrar en cuanto aparezca**.
3. En **Cuando aparece esto (un aviso de cookies, una ventana de boletín…)**, describe algo que solo aparezca cuando el aviso está ahí, por ejemplo el encabezado «Usamos cookies», o el propio aviso.
4. En **Hacer clic aquí para cerrarlo**, describe el botón que lo cierra, por ejemplo el botón «Aceptar todo».
5. Haz clic en **Guardar**.

Los dos se describen igual que el elemento de un paso (consulta [la guía sobre los elementos](/allgreen/es/guides/elements/)).

A partir de ahí, en cada plan, en cada navegador y dispositivo: cada vez que ese aviso estorba antes de que un paso actúe en la página, Allgreen hace clic primero en el botón de cerrar y luego sigue con el paso. Si el aviso no aparece nunca, no pasa nada y el plan no falla. Esto también funciona en una pestaña que abrió un clic.

Puedes añadir hasta 10. Para quitar uno, haz clic en el botón de quitar que tiene al lado.

:::tip
Elige un botón de cerrar que esté siempre en el aviso, como «Aceptar todo» o «Cerrar». Si es ambiguo, los clics pueden fallar: precísalo con una zona o una posición, como en cualquier paso.
:::

:::note
No añadas además en tus planes un paso que haga clic en el mismo aviso: una vez que Allgreen lo ha cerrado, ese paso ya no lo encontraría.
:::

## Fallar cuando la página tiene un error

Una página puede tener errores en su propio código (JavaScript): un botón que no hace nada, una parte de la página que nunca se carga. Los visitantes no ven el error en sí, solo que algo va mal.

Activa **Fallar cuando la página tiene un error** para detectarlos. Así, cuando la página tiene un error mientras se ejecuta un paso, **ese paso falla**, con el mensaje:

> La página tuvo un error: «…el propio mensaje del error…».

Esto vale en todas las pestañas del plan. Está desactivado por defecto porque muchos sitios tienen errores sin consecuencias. Actívalo si tu sitio no debería tener ninguno.

:::tip
Si un plan empieza a fallar después de activarlo, enseña el mensaje de error a un desarrollador: a menudo es un problema real que había pasado desapercibido.
:::
