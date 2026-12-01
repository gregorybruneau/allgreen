---
title: Conectar Claude Desktop
description: Instala la extensión de Allgreen en Claude Desktop, o añade Allgreen a su configuración a mano.
sidebar:
  order: 2
---

Claude Desktop puede usar los proyectos de la aplicación de escritorio de Allgreen. La aplicación lo prepara todo: tú instalas un solo archivo.

## Con la extensión (recomendado)

1. En Allgreen, abre **Conectar una IA** en la barra lateral.
2. En **¿Qué aplicación usas?**, deja la pestaña **Claude Desktop**.
3. En **Extensión (recomendado)**, haz clic en **Guardar la extensión**. Allgreen guarda `Allgreen.mcpb` en tu carpeta Descargas y te dice dónde: **Guardada:** seguido de la ruta del archivo.
4. Haz doble clic en `Allgreen.mcpb`. O en Claude Desktop: Configuración, Aplicación de escritorio, Extensiones (Administrar), Configuración avanzada, Instalar extensión…, y elige el archivo.
5. Revisa lo que Claude Desktop muestra sobre ella y confirma la instalación.

:::note[Hecha para este ordenador]
La extensión inicia la copia de Allgreen de la propia aplicación, en este ordenador. No funciona en otro ordenador: vuelve a guardarla allí. Sigue las actualizaciones de la aplicación, así que no necesitas volver a guardarla después de una actualización.
:::

## A mano

Si prefieres no instalar una extensión:

1. En la página **Conectar una IA**, pestaña **Claude Desktop**, haz clic en **Otra forma: editar la configuración a mano**.
2. En Claude Desktop: Configuración, Desarrollador, Editar configuración.
3. Haz clic en **Copiar** en la página de Allgreen y añade el texto al archivo que se abre. Se parece a esto, con las rutas de tu ordenador:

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

   Si el archivo ya tiene una sección `mcpServers`, añade solo la parte `"allgreen": {…}` dentro de ella.
4. Reinicia Claude Desktop.

## Comprueba que funciona

Con la aplicación Allgreen abierta, pide a Claude: «Lista mis proyectos de Allgreen». Debe responder con los proyectos que ves en la aplicación.

Si Claude dice que la aplicación Allgreen no está abierta, ábrela y vuelve a pedírselo. Mantén la aplicación abierta mientras Claude la usa.

## Sin la aplicación de escritorio

Si usas Allgreen desde la línea de comandos, Claude Desktop puede usar directamente las carpetas de tus proyectos. Claude Desktop no se inicia en la carpeta de tu proyecto, así que indícala con `--project`. Añade esto a `claude_desktop_config.json` (Configuración, Desarrollador, Editar configuración):

```json
{
  "mcpServers": {
    "allgreen": {
      "command": "npx",
      "args": ["-y", "allgreen", "mcp", "--project", "/absolute/path/to/your/project"]
    }
  }
}
```

Repite `--project` con otra carpeta para darle a Claude varios proyectos. Claude no llega a ninguna otra carpeta. Luego reinicia Claude Desktop.

La línea de comandos le da a Claude menos herramientas que la aplicación: consulta [Las herramientas de la IA](/allgreen/es/ai/tools/).
