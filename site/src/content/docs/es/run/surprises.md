---
title: Avisos e imprevistos
description: Cierra los avisos de cookies y las ventanas emergentes cada vez que aparezcan, y haz fallar un plan cuando la página tiene un error.
sidebar:
  order: 3
---

Algunas cosas pueden pasar en cualquier página, en cualquier momento: un aviso de cookies, una ventana «Suscríbete a nuestro boletín», una burbuja de chat. Escribir un paso para ellas en cada plan sería pesado, y no siempre aparecen. La tarjeta **Avisos e imprevistos** de **Ajustes del proyecto** se ocupa de ellas una sola vez, para todos los planes.

## Cerrar un aviso cada vez que aparece

1. Abre **Ajustes del proyecto** y ve a **Avisos e imprevistos**.
2. Haz clic en **Añadir algo que cerrar en cuanto aparezca**.
3. En **Cuando aparece esto (un aviso de cookies, una ventana de boletín…)**, describe algo que solo aparece cuando el aviso está ahí, por ejemplo el encabezado «Usamos cookies», o el propio aviso.
4. En **Hacer clic aquí para cerrarlo**, describe el botón que lo cierra, por ejemplo el botón «Aceptar todo».
5. Haz clic en **Guardar**.

Los dos se describen igual que el elemento de un paso (consulta [la guía sobre los elementos](/allgreen/es/write/elements/)).

A partir de ahora, en cada plan, en cada navegador y dispositivo: siempre que ese aviso estorbe antes de que un paso actúe en la página, Allgreen hace clic primero en el botón de cierre y luego sigue con el paso. Si el aviso no aparece nunca, no pasa nada y el plan no falla. Esto también funciona en una pestaña que abrió un clic.

Cada uno aparece como una tarjeta, **Aviso 1**, **Aviso 2**… Puedes añadir hasta 10. Para quitar uno, haz clic en el botón de eliminar de su tarjeta.

:::tip
Elige un botón de cierre que esté siempre en el aviso, como «Aceptar todo» o «Cerrar». Si es ambiguo, los clics pueden fallar: precísalo con una zona o una posición, como en cualquier paso.
:::

:::note
No añadas además en tus planes un paso que haga clic en ese mismo aviso: una vez que Allgreen lo ha cerrado, ese paso ya no lo encontraría.
:::

![La tarjeta Avisos e imprevistos: un banner de cookies que cerrar, descrito por su texto y su botón Consent](../../../../assets/screens/es/settings-surprises.png)

## Fallar cuando la página tiene un error

Una página puede tener errores en su propio código: un botón que no hace nada, una parte de la página que nunca se carga. Los visitantes no ven el error en sí, solo que algo va mal.

Activa el interruptor **Fallar cuando la página tiene un error**, debajo de los avisos, para detectarlos. Así, cuando la página tiene un error mientras se ejecuta un paso, **ese paso falla**, con el mensaje:

> La página tuvo un error: «…el propio mensaje del error…».

Esto vale en todas las pestañas del plan. Está desactivado por defecto porque muchos sitios tienen errores sin consecuencias. Actívalo si tu sitio no debería tener ninguno.

:::tip
Si un plan empieza a fallar después de activarlo, enseña el mensaje de error a un desarrollador: a menudo es un problema real que había pasado desapercibido.
:::

:::note[Bajo el capó]
**Cerrar un aviso cada vez que aparece** es [`page.addLocatorHandler`](https://playwright.dev/docs/api/class-page#page-add-locator-handler): Playwright hace el clic de cierre siempre que el aviso bloquea un paso. **Fallar cuando la página tiene un error** escucha el [evento `weberror`](https://playwright.dev/docs/api/class-browsercontext#browser-context-event-web-error) del contexto del navegador.
:::
