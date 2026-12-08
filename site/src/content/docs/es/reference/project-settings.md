---
title: Ajustes del proyecto
description: Cada ajuste del proyecto, y lo que contiene una carpeta de proyecto.
sidebar:
  order: 4
---

Abre **Ajustes del proyecto** en la barra lateral. Los ajustes están en cinco tarjetas, cada una con una línea que dice para qué sirve. Cambia lo que necesites y haz clic en **Guardar** en la barra de la parte inferior de la página, siempre a la vista. Mientras haya cambios sin guardar, la barra dice **Cambios sin guardar**, y **Deshacer los cambios** vuelve a los ajustes guardados. Los ajustes se aplican a todos los planes del proyecto.

## El sitio

![La tarjeta El sitio: nombre del proyecto, dirección del sitio, plan de inicio de sesión y acceso protegido](../../../../assets/screens/es/settings-site.png)

| Ajuste | Qué es | Por defecto |
| --- | --- | --- |
| **Nombre del proyecto** | El nombre que se muestra en Allgreen, de 1 a 120 caracteres. | |
| **Dirección del sitio** | La dirección desde la que parte cada plan, por ejemplo `https://shop.example.com`. Debe empezar por `http://` o `https://`, y no debe contener nombre de usuario ni contraseña. Un paso **Ir a una página** le añade la dirección de su página: `/cart` abre `https://shop.example.com/cart`. | |
| **Plan de inicio de sesión** | Un plan que se ejecuta antes de los demás, para que empiecen con la sesión iniciada. | **Ninguno** |

En **Acceso protegido**, dos interruptores:

| Ajuste | Qué es | Por defecto | Playwright |
| --- | --- | --- | --- |
| **El sitio pide una contraseña antes de mostrar nada** | Para un sitio protegido por una ventana de inicio de sesión del navegador (autenticación HTTP «Basic»). Rellena entonces **Nombre de usuario**, y en **Contraseña** el nombre del secreto que contiene la contraseña. | Desactivado | [`httpCredentials`](https://playwright.dev/docs/api/class-testoptions#test-options-http-credentials) |
| **Aceptar un certificado en el que el navegador no confía** | Abre un sitio cuyo certificado rechaza el navegador, como un servidor de pruebas o preproducción con certificado autofirmado. Nunca para un sitio real: ahí, un certificado no fiable es un problema que hay que ver. | Desactivado | [`ignoreHTTPSErrors`](https://playwright.dev/docs/api/class-testoptions#test-options-ignore-https-errors) |

Consulta [Secretos e inicio de sesión](/allgreen/es/write/sign-in-and-secrets/).

## Navegadores y dispositivos

![La tarjeta Navegadores y dispositivos](../../../../assets/screens/es/settings-browsers.png)

| Ajuste | Qué es | Por defecto | Playwright |
| --- | --- | --- | --- |
| **Navegadores** | Chromium, Firefox y WebKit (el motor sobre el que está construido Safari). Al menos uno. | | |
| **Los planes Chromium se ejecutan en** | Se muestra cuando Chromium está marcado. **Chromium (descargado por Allgreen)**, **Google Chrome instalado en este ordenador** o **Microsoft Edge instalado en este ordenador**. Los planes Firefox y WebKit no cambian. Chrome o Edge debe estar instalado: si no, la ejecución falla y lo dice. | **Chromium (descargado por Allgreen)** | [`channel`](https://playwright.dev/docs/api/class-testoptions#test-options-channel) |
| **Dispositivos** | **Ordenador** (una ventana de escritorio) y cualquier teléfono o tableta que conozca Playwright. Al menos uno. Los teléfonos y las tabletas se emulan, no son reales. | | |
| **Tamaño de la pantalla del ordenador** | **Ancho** (de 320 a 3840) y **Alto** (de 320 a 2400) del dispositivo **Ordenador**, en píxeles. Rellena los dos, o ninguno. Los teléfonos y tabletas conservan el suyo. | Vacío: 1440 × 900 | [`viewport`](https://playwright.dev/docs/api/class-testoptions#test-options-viewport) |

Cada plan se ejecuta en cada navegador con cada dispositivo. Firefox no puede emular teléfonos: esos resultados muestran **N/A**. Consulta [Ejecutar tus planes](/allgreen/es/run/running/).

## Lo que el sitio ve del visitante

![La tarjeta de lo que el sitio ve del visitante: idioma, zona horaria, aspecto, movimiento reducido](../../../../assets/screens/es/settings-visitor.png)

Cómo se presenta el navegador a tu sitio, en todos los planes: en las ejecuciones y en el código Playwright que exportas.

| Ajuste | Qué es | Por defecto | Playwright |
| --- | --- | --- | --- |
| **Idioma del navegador** | El idioma que el navegador pide al sitio, y en el que se escriben las fechas y los números: `es-ES`, `en-US`, o solo `es`. | Vacío: el del navegador (inglés) | [`locale`](https://playwright.dev/docs/api/class-testoptions#test-options-locale) |
| **Zona horaria** | El lugar cuya hora sigue el navegador, elegido de una lista en la que puedes buscar, por ejemplo `Europe/Madrid`. | **La del ordenador** | [`timezoneId`](https://playwright.dev/docs/api/class-testoptions#test-options-timezone-id) |
| **Apariencia** | **Como lo elija el sitio**, **Clara** u **Oscura**: el navegador pide al sitio su apariencia clara u oscura, como cuando el sistema está configurado así. | **Como lo elija el sitio** | [`colorScheme`](https://playwright.dev/docs/api/class-testoptions#test-options-color-scheme) |
| **Reducir el movimiento** | Un interruptor: el navegador pide al sitio que quite sus animaciones, como quien desactiva las animaciones en los ajustes de su sistema. | Desactivado | [`reducedMotion: 'reduce'`](https://playwright.dev/docs/api/class-testoptions#test-options-reduced-motion) |

## Avisos e imprevistos

![La tarjeta Avisos e imprevistos: un banner de cookies que cerrar, descrito por su texto y su botón Consent](../../../../assets/screens/es/settings-surprises.png)

| Ajuste | Qué es |
| --- | --- |
| **Aviso 1**, **Aviso 2**… | Cada aviso es una tarjeta con **Cuando aparece esto (un aviso de cookies, una ventana de boletín…)** y **Hacer clic aquí para cerrarlo**: algo que puede aparecer en cualquier página, y el elemento que lo cierra. Allgreen lo cierra cada vez que estorba, en todos los planes. **Añadir algo que cerrar en cuanto aparezca** añade uno, hasta 10; el botón de eliminar de una tarjeta lo quita. |
| **Fallar cuando la página tiene un error** | Un interruptor: un error en el propio código de la página hace fallar el paso en el que ocurre. Desactivado por defecto. |

Consulta [Avisos e imprevistos](/allgreen/es/run/surprises/).

## Ejecución

![La tarjeta Ejecución: nuevos intentos tras un fallo, paciencia, parar tras tantos fallos](../../../../assets/screens/es/settings-running.png)

| Ajuste | Qué es | Por defecto |
| --- | --- | --- |
| **Nuevos intentos tras un fallo** | 0, 1 o 2. Un plan que falla se vuelve a intentar este número de veces antes de contar como fallido, o como **Correcto, inestable** si un nuevo intento pasa. | 1 |
| **Paciencia (segundos)** | Cuánto tiempo espera un paso a un elemento o una comprobación antes de fallar, de 1 a 60. | Vacío: 10 segundos para una acción, 5 para una comprobación |
| **Detenerse tras este número de fallos** | La ejecución se detiene tras este número de resultados fallidos. | Vacío: la ejecución llega hasta el final |

Algunos límites son fijos: abrir una página puede tardar hasta 30 segundos, y un intento de un plan hasta 2 minutos.

## La carpeta del proyecto

Un proyecto es una carpeta en tu ordenador. Allgreen guarda todo lo que necesita en una carpeta `allgreen` dentro de ella:

```
tu-proyecto/
└── allgreen/
    ├── project.json         los ajustes del proyecto
    ├── plans/               un archivo por plan, como checkout.json
    ├── files/               los archivos que suben tus planes
    ├── references/          las imágenes de referencia de las comprobaciones «tiene la misma apariencia»
    ├── secrets.local.json   los valores de los secretos (solo en la línea de comandos)
    └── .gitignore           deja secrets.local.json fuera de Git
```

- **`plans/`**: cada plan es un archivo `.json`. Su nombre de archivo (sin `.json`) es como lo nombra la línea de comandos, por ejemplo `allgreen run checkout`.
- **`files/`**: cuando un paso sube un archivo, Allgreen lo copia aquí, para que el plan lo encuentre en cualquier ordenador.
- **`references/`**: una imagen por comprobación, navegador, dispositivo y sistema, hecha por la primera ejecución de cada comprobación «tiene la misma apariencia».
- **`secrets.local.json`**: solo con la línea de comandos. La aplicación de escritorio guarda en cambio los secretos en el llavero de tu ordenador.

Puedes compartir la carpeta `allgreen` con tu equipo, por ejemplo en Git o en una carpeta sincronizada, pero **nunca compartas `secrets.local.json`**.

Las ejecuciones se guardan aparte de los planes: en `.allgreen/runs/` junto a `allgreen/` con la línea de comandos, o en la propia carpeta de datos de la aplicación con la aplicación de escritorio. Consulta [dónde se guardan los archivos](/allgreen/es/help/faq/#dónde-se-guardan-mis-archivos).

:::caution
`.allgreen/` contiene trazas, capturas y sesiones iniciadas guardadas, que pueden contener secretos tal cual. No lo compartas.
:::
