---
title: Ajustes del proyecto
description: Todos los ajustes del proyecto, y lo que contiene la carpeta de un proyecto.
sidebar:
  order: 4
---

Abre **Ajustes del proyecto** en la barra lateral. Cambia lo que necesites y haz clic en **Guardar**. Los ajustes se aplican a todos los planes del proyecto.

![Ajustes del proyecto](../../../../assets/screens/es/project-settings.png)

## El sitio

| Ajuste | Qué es |
| --- | --- |
| **Nombre del proyecto** | El nombre que se muestra en Allgreen, de 1 a 120 caracteres. |
| **Dirección del sitio** | La dirección desde la que parte cada plan, por ejemplo `https://shop.example.com`. Debe empezar por `http://` o `https://`, y no debe contener un nombre de usuario ni una contraseña. Un paso **Ir a una página** le añade su dirección de página: `/cart` abre `https://shop.example.com/cart`. |

## Navegadores y dispositivos

| Ajuste | Qué es |
| --- | --- |
| **Navegadores** | Chromium, Firefox y WebKit (el motor sobre el que está construido Safari). Al menos uno. |
| **Dispositivos** | **Ordenador** (una ventana de escritorio, 1440×900) y cualquier teléfono o tableta que conozca Playwright. Al menos uno. Los teléfonos y las tabletas están emulados, no son reales. |

Cada plan se ejecuta en cada navegador con cada dispositivo. Firefox no puede emular teléfonos: esos resultados muestran **N/A**. Consulta [Ejecutar tus planes](/allgreen/es/guides/running/).

## Inicio de sesión

| Ajuste | Qué es |
| --- | --- |
| **El sitio pide una contraseña antes de mostrar nada** | Para un sitio detrás de una ventana de inicio de sesión del navegador (autenticación HTTP «Basic»). Luego rellena **Nombre de usuario**, y en **Contraseña** el nombre del secreto que contiene la contraseña. |
| **Plan de inicio de sesión** | Un plan que se ejecuta antes que los demás, para que empiecen con la sesión iniciada. **Ninguno** por defecto. |

Consulta [Secretos e inicio de sesión](/allgreen/es/guides/secrets-and-sign-in/).

## Ejecución

| Ajuste | Qué es | Por defecto |
| --- | --- | --- |
| **Nuevos intentos tras un fallo** | 0, 1 o 2. Un plan que falla se vuelve a intentar este número de veces antes de contar como fallido, o como **Correcto, inestable** si un nuevo intento pasa. | 1 |
| **Paciencia (segundos)** | Cuánto tiempo espera un paso a un elemento o una comprobación antes de fallar, de 1 a 60. | **Por defecto**: 10 segundos para las acciones, 5 para las comprobaciones |
| **Detenerse tras este número de fallos** | La ejecución se detiene tras este número de resultados fallidos. | Vacío: la ejecución llega hasta el final |

Algunos límites son fijos: abrir una página puede tardar hasta 30 segundos, y un intento de un plan hasta 2 minutos.

## Imprevistos

| Ajuste | Qué es |
| --- | --- |
| **Cuando aparece esto** / **Hacer clic aquí para cerrarlo** | Algo que puede aparecer en cualquier página (un aviso de cookies, una ventana de boletín), y el elemento que lo cierra. Allgreen lo cierra cada vez que estorba, en todos los planes. Hasta 10. |
| **Fallar cuando la página tiene un error** | Un error en el código de la página (JavaScript) hace fallar el paso en el que ocurre. Desactivado por defecto. |

Consulta [Imprevistos](/allgreen/es/guides/surprises/).

## La carpeta del proyecto

Un proyecto es una carpeta en tu ordenador. Allgreen guarda todo lo que necesita en una carpeta `allgreen` dentro de ella:

```
your-project/
└── allgreen/
    ├── project.json         the project settings
    ├── plans/               one file per plan, such as checkout.json
    ├── files/               the files your plans upload
    ├── references/          the reference images of "looks the same" checks
    ├── secrets.local.json   secret values (command line only)
    └── .gitignore           keeps secrets.local.json out of Git
```

- **`project.json`**: los ajustes del proyecto.
- **`plans/`**: cada plan es un archivo `.json`. Su nombre de archivo (sin `.json`) es como lo nombra la línea de comandos, por ejemplo `allgreen run checkout`.
- **`files/`**: cuando un paso sube un archivo, Allgreen lo copia aquí, para que el plan lo encuentre en cualquier ordenador.
- **`references/`**: una imagen por comprobación, navegador, dispositivo y sistema, hecha por la primera ejecución de cada comprobación «tiene la misma apariencia».
- **`secrets.local.json`**: solo con la línea de comandos. La aplicación de escritorio guarda en cambio los secretos en el llavero de tu ordenador.
- **`.gitignore`**: deja `secrets.local.json` fuera de Git.

Puedes compartir la carpeta `allgreen` con tu equipo, por ejemplo en Git o en una carpeta sincronizada, pero **no compartas nunca `secrets.local.json`**.

Las ejecuciones se guardan aparte de los planes: en `.allgreen/runs/` junto a `allgreen/` con la línea de comandos, o en la carpeta de datos propia de la aplicación con la aplicación de escritorio. Consulta [dónde se guardan los archivos](/allgreen/es/help/faq/#dónde-se-guardan-mis-archivos).

:::caution
`.allgreen/` contiene trazas, capturas y sesiones iniciadas guardadas, que pueden contener secretos sin cifrar. No lo compartas.
:::
