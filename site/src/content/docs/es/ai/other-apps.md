---
title: Conectar otra aplicación de IA
description: Añade Allgreen a cualquier aplicación de IA que acepte servidores MCP locales.
sidebar:
  order: 4
---

Cualquier aplicación de IA que acepte servidores MCP locales («stdio») puede usar Allgreen. MCP es una forma estándar de que las aplicaciones de IA usen otros programas; «stdio» significa que la aplicación de IA inicia el programa en tu ordenador y habla con él directamente.

## Con la aplicación de escritorio

1. En Allgreen, abre **Conectar una IA** en la barra lateral.
2. En **¿Qué aplicación usas?**, elige la pestaña **Otra aplicación (MCP)**.
3. Abre los ajustes MCP de tu aplicación de IA.
4. Añade el servidor que muestra la página de Allgreen (usa **Copiar**). Se parece a esto, con las rutas de tu ordenador:

   ```json
   {
     "mcpServers": {
       "allgreen": {
         "command": "<the app's Node>",
         "args": ["<the app's Allgreen>", "mcp", "--app", "--data-dir", "<the app's data folder>"]
       }
     }
   }
   ```

5. Si tu aplicación pide el comando y sus argumentos por separado, usa los dos campos que hay debajo del texto: **Comando** y **Argumentos**. Cada uno tiene su propio botón para copiar (**Copiar el comando**, **Copiar los argumentos**).
6. Ponle un nombre al servidor si tu aplicación lo pide, por ejemplo `allgreen`.

Mantén la aplicación Allgreen abierta mientras la IA la usa.

:::tip
Cuando necesites el comando y sus argumentos por separado, cópialos con sus propios botones y no desde el texto: las rutas ya llevan comillas donde hace falta.
:::

## Con la línea de comandos

Sin la aplicación de escritorio, usa este servidor:

- **Comando:** `npx`
- **Argumentos:** `-y allgreen mcp --project /absolute/path/to/your/project`

Repite `--project` con otra carpeta para dar varios proyectos. Si tu aplicación inicia el servidor en la carpeta de tu proyecto, puedes omitir `--project`: la carpeta actual es entonces el único proyecto.

En Windows (fuera de WSL), si tu aplicación no puede iniciar `npx` (Claude Code es una de ellas), usa `cmd` como comando y `/c npx -y allgreen mcp --project …` como argumentos.

## Comprueba que funciona

Con la aplicación Allgreen abierta (si la usas), pide a tu IA: «Lista mis proyectos de Allgreen». Debe responder con tus proyectos.

Si la IA no ve ninguna herramienta de Allgreen, revisa los ajustes MCP de tu aplicación: la mayoría muestra si un servidor se inició, y sus errores. Con la línea de comandos, una carpeta que no contiene ningún proyecto de Allgreen detiene el servidor con un mensaje que nombra esa carpeta.
