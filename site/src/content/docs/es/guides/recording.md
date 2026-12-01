---
title: Grabar en el navegador
description: Crea pasos haciendo clic por tu sitio y luego añade las comprobaciones.
sidebar:
  order: 5
---

En lugar de añadir los pasos uno a uno, puedes hacer tú mismo el recorrido en tu sitio: Allgreen convierte tus clics y lo que escribes en pasos.

## Grabar un recorrido

1. Abre un plan en el editor (uno nuevo, o uno que quieras continuar).
2. Elige **Grabar en el navegador**. Se abre una ventana del navegador en tu sitio, en la página a la que fue el plan por última vez (su último paso **Ir a una página**), o en la página de inicio.
3. Haz tu recorrido en esa ventana: haz clic, escribe, elige en listas, marca casillas.
4. Cada acción aparece en el editor en **Pasos hasta ahora**, como una frase, a medida que avanzas.
5. Cuando termines, elige **Terminar** en el editor, o simplemente cierra la ventana.

Los pasos se añaden al final del plan, **todavía sin guardar**. Léelos, corrige lo que haga falta, luego añade tus comprobaciones y elige **Guardar**.

:::caution[Añade tú las comprobaciones]
La grabación solo crea **acciones**, nunca comprobaciones. Un plan sin comprobaciones solo demuestra que los clics funcionaron. Después de grabar, añade al menos una comprobación, como «se muestra el mensaje de confirmación» (consulta [Comprobaciones](/allgreen/es/guides/checks/)).
:::

## Qué se convierte en un paso

| Haces esto en la ventana | Se convierte en |
| --- | --- |
| Clic (simple, doble o derecho) | **Hacer clic** |
| Un clic que abre una pestaña nueva | **Hacer clic**, con **Abre una pestaña nueva (los pasos siguientes ocurren allí)** |
| Un clic que descarga un archivo | **Hacer clic**, con **Descarga un archivo** |
| Escribir en un campo | **Rellenar un campo** |
| Elegir en una lista desplegable | **Elegir en una lista** |
| Marcar o desmarcar una casilla, elegir un botón de opción | **Marcar o desmarcar** |
| Pulsar una tecla (Enter, Tab, Escape…) | **Pulsar una tecla** |
| Ir a otra página del sitio por su dirección | **Ir a una página** |
| Elegir un archivo que el proyecto ya tiene | **Subir un archivo** |

Cada elemento se reconoce como lo describiría una persona, por ejemplo: Hacer clic en el botón «Añadir al carrito».

### Las contraseñas se convierten en secretos

El texto escrito en un campo de contraseña nunca se escribe en el plan. Allgreen lo guarda como [secreto](/allgreen/es/guides/writing-steps/#usar-un-secreto), con el nombre del campo (por ejemplo `PASSWORD`), y el paso usa ese secreto. Al final, el editor muestra los secretos que creó. Puedes cambiar sus valores en la página **Secretos**.

## Empezar con la sesión iniciada

Si el proyecto tiene un plan de inicio de sesión (indicado en **Ajustes del proyecto**), la ventana se abre con la sesión ya iniciada, con la sesión de la última ejecución que inició sesión. El editor lo dice: «Con la sesión iniciada de la ejecución del…».

Si todavía ninguna ejecución ha iniciado sesión, dice «Sin sesión: lanza primero una ejecución para empezar con la sesión iniciada.» Ejecuta tus planes una vez y vuelve a grabar.

## Pestañas

Un plan sigue una pestaña a la vez: la primera, y una pestaña que abrió un clic. Cuando vuelves a la primera pestaña y actúas en ella, Allgreen añade por ti un paso **Volver a la primera pestaña**.

Lo que haces en cualquier otra pestaña no se añade.

## Qué no se añade, y por qué

Algunas acciones no se pueden convertir en un paso. Aparecen en **No añadidos**, con el motivo:

- **Subida de archivo** de un archivo que el proyecto todavía no tiene: añade este paso a mano, para elegir el archivo. Luego se guarda en el proyecto.
- **Clic con otro botón del ratón**, o con una tecla pulsada (Ctrl, Mayús…): no compatible.
- **Elemento sin nombre visible**: Allgreen no puede describirlo de una forma que dure. Añade este paso a mano y consulta [Encontrar el elemento correcto](/allgreen/es/guides/elements/).
- **Hecho en una pestaña que el plan no sigue**: solo sigue la primera y la que abrió un clic.
- **Página de otro sitio**: un plan se queda en el sitio del proyecto. Los inicios de sesión a través de otro sitio (una página de pago, «Iniciar sesión con…») no se pueden grabar.
- **Acción no compatible**: añade este paso a mano.

## Límites

- La ventana es Chromium, con el tamaño de una pantalla de ordenador. El plan se sigue ejecutando en todos los navegadores y dispositivos del proyecto.
- Una sola grabación a la vez.
- Justo después de cargar una página, una acción muy rápida puede perderse sin aparecer en la lista. Si falta un paso, añádelo a mano.
