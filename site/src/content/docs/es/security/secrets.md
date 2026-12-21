---
title: Cómo se guardan los secretos
description: Dónde guarda Allgreen los valores secretos, cómo los oculta, qué puede seguir mostrándolos y buenas costumbres.
sidebar:
  order: 2
---

Un secreto es un valor privado que usan tus planes, como una contraseña. Esta página explica cómo lo protege Allgreen. Para añadir y usar secretos, consulta [Secretos e inicio de sesión](/allgreen/es/write/sign-in-and-secrets/).

## Dónde se guardan los valores

**En la aplicación de escritorio**, los valores secretos se guardan en el llavero de tu ordenador, el almacén de contraseñas del sistema: el Administrador de credenciales en Windows, Llavero en macOS. Cada proyecto tiene su propia entrada, con el nombre «Allgreen». No se escribe nada sobre los secretos en la carpeta del proyecto.

**Con la línea de comandos**, los valores secretos se guardan en `allgreen/secrets.local.json`, en la carpeta de tu proyecto. En macOS y Linux, Allgreen escribe el archivo de modo que solo tu cuenta de usuario pueda leerlo; en Windows, lo protegen los permisos de tu carpeta. `allgreen init` también añade un `.gitignore` en `allgreen/` para que Git deje fuera el archivo.

:::caution
`secrets.local.json` contiene los valores en claro. No lo compartas, no lo envíes ni lo copies en una carpeta compartida. Si la carpeta de tu proyecto se sincroniza con una unidad en la nube, ese archivo también se sincroniza.
:::

Un valor secreto ocupa una sola línea de texto: Allgreen rechaza los saltos de línea, las tabulaciones y otros caracteres invisibles.

## Cómo se ocultan

- **En los planes**, un paso solo contiene el nombre del secreto, escrito `{{NAME}}`, nunca el valor.
- **En el editor y en los informes**, un paso que usa un secreto muestra `••••`, por ejemplo: Rellenar «Contraseña» con ••••.
- **En los informes, los mensajes y la salida de la línea de comandos**, Allgreen sustituye por `••••` el valor de cada secreto guardado que encuentra, incluso cuando un paso escribió ese valor en claro en lugar de usar el secreto. También detecta el valor escrito de las formas en que lo citan los mensajes de error y las direcciones web. Una contraseña que nunca se guardó como secreto no se oculta en ningún sitio.
- **En la página Secretos**, un valor guardado no se vuelve a mostrar nunca, ni siquiera a ti.
- **En las pruebas de Playwright exportadas**, un secreto se lee de una variable de entorno, `ALLGREEN_<NAME>`, y nunca se escribe en la prueba.
- **Para una IA**, ninguna herramienta lee ni define un valor. Consulta [Lo que ve la IA](/allgreen/es/ai/what-the-ai-sees/).

## Lo que puede seguir mostrando un secreto

La ocultación funciona sobre el texto que escribe Allgreen. Algunos archivos registran lo que pasó en el navegador, y pueden contener un valor en claro:

- **Las trazas.** Una traza registra todo lo que hizo el navegador, incluido lo que se escribió. Comparte una traza solo con alguien de confianza.
- **Las capturas y los vídeos.** Muestran lo que mostraba la página. Un campo de contraseña muestra puntos, pero un secreto escrito en un campo normal se puede leer.
- **Archivos de red.** Cada plan que falla guarda, en un archivo `.har`, todo lo que la página envió y recibió (cada plan, si lo pediste): lo que se escribió en un formulario, contraseñas incluidas, y las cookies de sesión. Compártelo solo con alguien de confianza.
- **Las sesiones iniciadas guardadas.** Después del plan de inicio de sesión, la ejecución conserva la sesión iniciada, para que los demás planes empiecen con la sesión iniciada. Quien tenga ese archivo puede actuar como la cuenta de prueba hasta que caduque la sesión. Solo se conserva la más reciente: cuando una ejecución inicia sesión, se borran las sesiones de las ejecuciones anteriores (sus informes se quedan).
- **Los archivos del propio Playwright**, como las notas de error que escribe junto a un fallo, y su informe en bruto si se interrumpe una ejecución.

Estos archivos se quedan en la carpeta de ejecuciones, en tu ordenador.

## La carpeta de ejecuciones

- **Con la línea de comandos**, las ejecuciones se guardan en `.allgreen/runs/` dentro de la carpeta de tu proyecto. Allgreen añade un `.gitignore` en `.allgreen/` que deja todo su contenido fuera de Git. No compartas la carpeta `.allgreen/`.
- **En la aplicación de escritorio**, las ejecuciones se guardan en la carpeta de datos de la aplicación, fuera de tu proyecto: `~/Library/Application Support/Allgreen` en macOS, `%LOCALAPPDATA%\Allgreen\data` en Windows.

Allgreen no elimina las ejecuciones antiguas por ti. Elimina las que ya no necesites, sobre todo aquellas cuyas trazas pueden mostrar un secreto.

## Buenas costumbres

- **Prueba con una cuenta de prueba**, no con la tuya ni con la de un cliente. Si un valor se filtra por una traza o una captura, el daño será pequeño.
- **Prueba un sitio de pruebas** (un sitio de preproducción) cuando lo tengas, en lugar del sitio real.
- **Usa un secreto para todo lo privado**, incluso una dirección de correo de prueba que prefieras no compartir: los planes se comparten a menudo, y una IA los lee enteros.
- **Borra un secreto** en la página Secretos cuando ya no lo necesites.
