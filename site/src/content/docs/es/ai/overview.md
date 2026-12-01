---
title: Lo que una IA puede hacer con Allgreen
description: Conecta Claude u otra aplicación de IA a Allgreen y pídele con tus palabras que escriba planes, los ejecute y te explique los resultados.
sidebar:
  order: 1
---

Puedes conectar una aplicación de IA, como Claude Desktop o Claude Code, a Allgreen. Luego le pides las cosas con tus propias palabras y hace el trabajo en Allgreen por ti: escribe los planes, los ejecuta, lee los informes y te dice qué falló y por qué.

La IA no decide qué pasó. Tus planes se ejecutan en navegadores reales, exactamente igual que cuando haces clic tú en **Ejecutar todo**, y el informe dice qué pasó.

## Lo que puede hacer

Una vez conectada, la IA puede:

- **listar tus proyectos**, con su carpeta, su nombre y la dirección del sitio;
- **crear un proyecto**, o añadir una carpeta que ya contiene uno (solo en la aplicación de escritorio);
- **ver los planes de un proyecto** y los nombres de sus secretos (nunca sus valores);
- **leer un plan**, con cada paso como una frase;
- **escribir un plan**, o cambiar uno, y guardarlo;
- **ejecutar planes**, todos o algunos, en cada navegador y dispositivo del proyecto;
- **detener una ejecución** en curso (solo en la aplicación de escritorio);
- **leer los resultados**: cada plan en cada navegador y dispositivo, correcto o fallido, el paso que falló y por qué;
- **mirar las capturas** de una ejecución, y la captura hecha cuando falló un paso;
- **listar las ejecuciones anteriores**, las 20 más recientes;
- **mostrarte** un proyecto, un plan o un informe en la ventana de Allgreen (solo en la aplicación de escritorio).

No puede eliminar un plan ni un proyecto, cambiar los ajustes del proyecto, leer ni establecer el valor de un secreto, ni instalar navegadores. Cuando necesita una de estas cosas, te lo pide.

La lista completa, herramienta por herramienta, está en [Las herramientas de la IA](/allgreen/es/ai/tools/).

## Cosas que puedes pedir

Escribe peticiones como estas en tu aplicación de IA, como se las pedirías a un compañero:

- «Lista mis proyectos de Allgreen».
- «Escribe un plan que compruebe que el formulario de contacto envía un mensaje».
- «Añade al plan de pago un paso que compruebe que el total muestra 42,00 €».
- «Ejecuta todos los planes de mi proyecto de la tienda y dime qué falló».
- «¿Por qué falló la última ejecución? Enséñame la captura».
- «Crea un proyecto para https://example.com en mi carpeta Documentos, con un plan que compruebe que la página de inicio tiene un encabezado».
- «El plan de inicio de sesión solo falla en Firefox. Léelo y propón una corrección».
- «Abre en Allgreen el informe de esa ejecución».

:::tip
Empieza por «Lista mis proyectos de Allgreen». Si la IA responde con tus proyectos, la conexión funciona.
:::

## Cómo funciona

Allgreen da a la IA un conjunto de **herramientas** mediante MCP, una forma estándar de que las aplicaciones de IA usen otros programas. Cada herramienta hace una sola cosa, como «leer un plan» o «ejecutar planes». La IA elige qué herramienta usar y cuándo; Allgreen hace el trabajo.

- **Allgreen sigue al mando.** Cada plan que escribe la IA se revisa igual que uno que escribes tú, y se ejecuta en tu ordenador. La IA solo llega a los proyectos que le diste: en la aplicación de escritorio, los proyectos de la lista de la aplicación; con la línea de comandos, las carpetas que indicaste.
- **Nunca sobrescribe tus cambios.** Cuando la IA cambia un plan, Allgreen rechaza el cambio si el plan cambió después de que la IA lo leyera. La IA vuelve entonces a leerlo.
- **En la aplicación de escritorio, ves lo que hace.** La ventana se recarga cuando la IA guarda un plan o termina una ejecución. Cuando la IA te muestra una página, la ventana pasa al frente. No te saca de una página con cambios sin guardar ni de una ejecución en curso: se lo dice a la IA, que te dice dónde mirar.
- **Mantén la aplicación abierta.** Con la aplicación de escritorio, la IA trabaja a través de la aplicación abierta. Si la aplicación está cerrada, la IA recibe el mensaje «The Allgreen app is not open» y te pide que la abras.

## Conecta tu aplicación de IA

Elige tu aplicación:

- [Claude Desktop](/allgreen/es/ai/claude-desktop/)
- [Claude Code](/allgreen/es/ai/claude-code/)
- [Otra aplicación de IA](/allgreen/es/ai/other-apps/)

Antes de empezar, lee [Lo que ve la IA](/allgreen/es/ai/what-the-ai-sees/): lo que dejas leer a la IA se envía a su proveedor.
