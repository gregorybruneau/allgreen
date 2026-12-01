---
title: Lo que ve la IA
description: Exactamente lo que Allgreen da a una aplicación de IA, lo que nunca le da y adónde va.
sidebar:
  order: 6
---

Allgreen solo da a la IA lo que devuelven sus [herramientas](/allgreen/es/ai/tools/). Esta página lo detalla, para que decidas qué conectar.

## Lo que recibe la IA

- **Tus proyectos:** la carpeta de cada proyecto, su nombre y la dirección de su sitio. La carpeta parte de tu carpeta personal, escrita `~` (por ejemplo `~/Documents/AllGreen/Tienda`, o `~\Documents\AllGreen\Tienda` en Windows), así que tu nombre de usuario no llega al proveedor de la IA. Una carpeta fuera de tu carpeta personal se muestra entera.
- **Los ajustes de un proyecto:** la dirección del sitio, los navegadores, los dispositivos y el plan de inicio de sesión.
- **Tus planes, completos:** cada paso, con lo que escribe, los elementos sobre los que actúa y las direcciones que visita, y cada paso como una frase en inglés.
- **Los nombres de tus secretos**, y si cada uno tiene valor.
- **Los resultados de las ejecuciones:** cada plan en cada navegador y dispositivo, correcto o fallido, el paso que falló y el motivo en lenguaje claro. Para un error inesperado, las primeras líneas de los detalles del error, sin la carpeta de tu proyecto ni tu carpeta personal en las rutas.
- **Las capturas**, cuando la IA las pide: las hechas por un paso «Hacer una captura de pantalla», y la captura hecha cuando falló un paso. Muestran la página tal como estaba, con lo que tu sitio mostrara.
- **Dónde están los vídeos y las trazas**, como rutas dentro de las ejecuciones del proyecto. No los archivos en sí.

Cuando la IA lee un plan, las frases de sus pasos están en inglés. Los motivos de los fallos también están en inglés; el nombre del paso fallido sigue el idioma en el que se lanzó la ejecución (en la aplicación de escritorio, el idioma de la aplicación).

## Lo que la IA nunca recibe

- **El valor de un secreto.** Ninguna herramienta lee ni establece uno. Un plan solo contiene el nombre del secreto, escrito `{{NAME}}`. Los motivos de los fallos y los mensajes de error se limpian de valores secretos antes de llegar a la IA. Cuando una ejecución necesita un secreto sin valor, se le dice a la IA que te pida que lo introduzcas en la página **Secretos**.
- **Los vídeos y las trazas.** La IA solo puede decirte dónde están.
- **Las sesiones iniciadas guardadas.** La carpeta de la ejecución también contiene la sesión iniciada del plan de inicio de sesión; la IA solo puede leer las capturas que nombra el informe.
- **Otras carpetas.** La IA solo llega a los proyectos que permitiste: la lista de proyectos de la aplicación de escritorio, o las carpetas que indicaste en la línea de comandos.

:::caution[Lo que los secretos no protegen]
- **Un valor escrito tal cual en un plan** forma parte del plan, y la IA lo lee. Usa un secreto para todo lo privado. Consulta [Secretos e inicio de sesión](/allgreen/es/write/sign-in-and-secrets/).
- **Una captura muestra lo que muestra la página.** Un campo de contraseña muestra puntos, pero un secreto escrito en un campo normal se puede leer en una captura, igual que cualquier otra cosa que muestre la página, como el nombre de un cliente.
:::

## En la aplicación de escritorio, la IA puede añadir carpetas

Con la aplicación de escritorio, la IA puede crear un proyecto (`create_project`), o añadir una carpeta que ya contiene un proyecto (`add_project`), pero solo en tu carpeta personal y fuera de las carpetas ocultas (las que empiezan por un punto, como `.ssh` o `.config`). Para cualquier otra carpeta, la IA debe pedirte que la abras en la aplicación; las carpetas que abres tú mismo en la aplicación no tienen límite. La carpeta aparece entonces en la lista de la aplicación, y la IA puede usarla como las demás. Revisa la lista de proyectos de la aplicación si no lo pediste.

## Adónde va

Allgreen por sí mismo no envía nada a internet: solo habla con la aplicación de IA de tu ordenador.

**Lo que lee la IA va a su proveedor.** Tu aplicación de IA envía lo que devuelven las herramientas (planes, resultados, capturas y rutas de carpetas) al servicio de IA que usa, según las condiciones de ese servicio, como con cualquier otra cosa que le enseñes. Si un proyecto no debe salir de tu ordenador, no le conectes una IA: en la línea de comandos, déjalo fuera de las carpetas `--project`; en la aplicación de escritorio, la IA llega a todos los proyectos de la lista de la aplicación.

Consulta también [Seguridad y privacidad](/allgreen/es/security/overview/).
