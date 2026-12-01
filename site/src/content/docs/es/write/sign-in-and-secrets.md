---
title: Secretos e inicio de sesión
description: Saca las contraseñas de tus planes, inicia sesión una sola vez para todos los planes y supera la contraseña de un sitio.
sidebar:
  order: 7
---

Muchos sitios te piden iniciar sesión. Allgreen te permite hacerlo sin escribir una contraseña en un plan, y sin volver a iniciar sesión en cada plan.

## Secretos

Un **secreto** es un valor privado que usan tus planes: una contraseña, un número de tarjeta, un código. Un plan nunca contiene el valor en sí, solo el **nombre** del secreto.

![La página Secretos](../../../../assets/screens/es/secrets.png)

### Nombres

El nombre de un secreto usa mayúsculas, cifras y guiones bajos, y empieza por una letra: `PASSWORD`, `SITE_PASSWORD`, `CARD_NUMBER`. Cuando escribes un nombre, los espacios se convierten en `_` automáticamente.

### Añadir un secreto

Puedes añadir un secreto en dos lugares:

- **En la página Secretos.** Abre **Secretos** en la barra lateral. En **Añadir un secreto**, escribe un **Nombre** y un **Valor**, y haz clic en **Añadir**.
- **Desde un paso.** En un paso que escribe o elige un valor, activa **Usar un secreto**. Elige un nombre en **Secreto**, o escribe uno nuevo. Si todavía no tiene valor, aparece un campo **Valor de …**: escribe el valor y haz clic en **Establecer**. Se guarda al instante, solo en este ordenador.

Estos pasos pueden usar un secreto: **Rellenar un campo**, **Elegir en una lista**, **Comprobar un campo** (su valor) y **Comprobar un elemento** (tiene un atributo).

En la página Secretos, cada secreto muestra **Valor guardado** o **Todavía sin valor**. Para cambiar un valor, escríbelo en su fila y haz clic en **Establecer**. **Borrar** elimina el valor.

:::note
Si un plan usa un secreto sin valor, la ejecución no empieza. Allgreen nombra los secretos que faltan y te ofrece **Abrir Secretos**.
:::

### Dónde se guardan los secretos

Los secretos nunca salen de tu ordenador, y Allgreen nunca los envía a ningún sitio.

- **En la aplicación de escritorio**, se guardan en el llavero de tu ordenador (el almacén de contraseñas del sistema).
- **Con la línea de comandos**, se guardan en `allgreen/secrets.local.json`, en la carpeta de tu proyecto. Allgreen marca ese archivo para que Git lo deje fuera. No lo compartas.

### Nunca se muestran

Una vez guardado, un valor no se vuelve a mostrar nunca, ni siquiera a ti. Si lo olvidas, establece uno nuevo.

En el editor de planes y en los informes, un paso que usa un secreto muestra `••••` en lugar del valor, por ejemplo: Rellenar «Password» con ••••. Los informes y la salida de la línea de comandos nunca contienen valores de secretos.

:::caution
Una captura muestra lo que muestra la página. Un campo de contraseña muestra puntos, pero un secreto escrito en un campo normal se puede leer en las capturas, en el vídeo de un intento fallido y en la traza. La traza contiene todo lo que se escribió durante la ejecución: compártela solo con alguien de confianza.
:::

### La grabación convierte las contraseñas en secretos

Cuando usas **Grabar en el navegador** y escribes en un campo de contraseña, Allgreen no escribe en el plan lo que tecleaste. Lo guarda como un secreto, con el nombre del campo (un campo llamado «Password» da `PASSWORD`), y el paso usa ese secreto. Al final, la grabación te dice qué secretos creó.

## El plan de inicio de sesión

La mayoría de los planes necesitan que tengas la sesión iniciada. En lugar de repetir los pasos de inicio de sesión en cada plan, escríbelos una sola vez, en un plan propio:

1. Crea un plan, por ejemplo «Iniciar sesión», que va a la página de inicio de sesión, rellena el correo y la contraseña (con un secreto), hace clic en el botón y comprueba que tienes la sesión iniciada.
2. Abre **Ajustes del proyecto** y, en **El sitio**, elígelo como **Plan de inicio de sesión**. Haz clic en **Guardar**.

Ahora el plan de inicio de sesión **se ejecuta primero**, en cada navegador y dispositivo. Allgreen guarda la sesión que abrió (las cookies que dicen «esta persona ha iniciado sesión») y **todos los demás planes empiezan con la sesión iniciada** gracias a ella. En la página Planes, el plan lleva la etiqueta **Inicio de sesión**.

- Cuando ejecutas un solo plan, el plan de inicio de sesión también se ejecuta, primero.
- Si el plan de inicio de sesión falla, los demás planes no pueden empezar con la sesión iniciada: aparecen como **No ejecutado**. Corrige primero el plan de inicio de sesión.
- **Grabar en el navegador** también empieza con la sesión iniciada, con la sesión de la última ejecución que guardó una. Si todavía no hay ninguna, ejecuta tus planes una vez antes.

:::tip
Termina tu plan de inicio de sesión con una comprobación, como «Comprobar que un elemento se muestra» sobre tu nombre o un enlace «Cerrar sesión». Así, un inicio de sesión fallido se detecta ahí mismo, y no más tarde en otro plan.
:::

## Un sitio que pide primero una contraseña

Algunos sitios de pruebas muestran una ventana de inicio de sesión del navegador antes que nada (se llama autenticación HTTP o «Basic»). Un plan no puede rellenar esa ventana, pero el proyecto puede responderla por ti:

1. Abre **Ajustes del proyecto**.
2. En **El sitio**, en **Acceso protegido**, activa **El sitio pide una contraseña antes de mostrar nada**.
3. Rellena el **Nombre de usuario**.
4. En **Contraseña**, elige o escribe el nombre de un secreto, por ejemplo `SITE_PASSWORD`.
5. Haz clic en **Guardar** y luego dale un valor al secreto en la página **Secretos**.

A partir de entonces, todos los planes, en cada navegador y dispositivo, superan esa ventana.

:::note
No pongas el nombre de usuario y la contraseña en la **Dirección del sitio** (como en `https://user:password@…`): Allgreen lo rechaza. Usa este ajuste en su lugar.
:::

:::note[Bajo el capó]
El plan de inicio de sesión es el patrón de [autenticación](https://playwright.dev/docs/auth) de Playwright: se ejecuta como un [proyecto de preparación](https://playwright.dev/docs/test-projects#dependencies) del que dependen los demás planes, y guarda la sesión iniciada con [`storageState`](https://playwright.dev/docs/api/class-testoptions#test-options-storage-state), con la que empieza después cada plan. La contraseña de un sitio es [`httpCredentials`](https://playwright.dev/docs/api/class-testoptions#test-options-http-credentials). Los secretos llegan a las pruebas como variables de entorno (`ALLGREEN_…`), nunca escritos en los archivos de prueba.
:::
