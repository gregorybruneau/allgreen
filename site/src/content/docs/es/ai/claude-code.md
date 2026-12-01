---
title: Conectar Claude Code
description: Añade Allgreen a Claude Code con un solo comando, desde la aplicación de escritorio o desde la carpeta de tu proyecto.
sidebar:
  order: 3
---

Claude Code añade Allgreen con un solo comando en una terminal.

## Con la aplicación de escritorio

1. En Allgreen, abre **Conectar una IA** en la barra lateral.
2. En **¿Qué aplicación usas?**, elige la pestaña **Claude Code**.
3. Haz clic en **Copiar**, luego pega y ejecuta el comando en una terminal. Se parece a esto, con las rutas de tu ordenador:

   ```sh
   claude mcp add --transport stdio allgreen -- "<the app's Node>" "<the app's Allgreen>" mcp --app --data-dir "<the app's data folder>"
   ```

4. En Claude Code, escribe `/mcp`: «allgreen» debe aparecer como conectado.

Claude Code trabaja entonces con los proyectos de la aplicación, con los secretos y el historial de ejecuciones que ves en ella. Mantén la aplicación abierta mientras tanto.

## Con la línea de comandos

Sin la aplicación de escritorio, Claude Code puede servir el proyecto de una carpeta. Ejecuta esto en la carpeta de tu proyecto (la que contiene `allgreen/`):

```sh
claude mcp add --transport stdio allgreen -- npx -y allgreen mcp
```

En Windows (fuera de WSL), Claude Code necesita `cmd /c` para iniciar `npx`:

```sh
claude mcp add --transport stdio allgreen -- cmd /c npx -y allgreen mcp
```

Claude Code solo llega a esa carpeta. Para darle varias carpetas, añade `--project <folder>` al final del comando una vez por carpeta, incluida esta: en cuanto indicas carpetas, la carpeta actual ya no se añade por ti.

### Compártelo con tu equipo

Para configurarlo para todos los que abran el proyecto en Claude Code, añade un archivo llamado `.mcp.json` en la raíz del proyecto:

```json
{ "mcpServers": { "allgreen": { "command": "npx", "args": ["-y", "allgreen", "mcp"] } } }
```

:::note
Con la línea de comandos, una ejecución que lanzó la IA se detiene cuando Claude Code cierra la conexión. En la aplicación de escritorio, las ejecuciones continúan: pertenecen a la aplicación.
:::

## Comprueba que funciona

1. Escribe `/mcp` en Claude Code: «allgreen» debe aparecer como conectado.
2. Pide: «Lista mis proyectos de Allgreen». Claude Code debe responder con tus proyectos, o con la carpeta que configuraste.

Consulta también la [referencia de la línea de comandos](/allgreen/es/reference/cli/).
