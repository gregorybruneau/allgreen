---
title: Conectar una IA
description: Deja que Claude u otra aplicación de IA escriba tus planes, los ejecute y lea los informes.
sidebar:
  order: 11
---

Una aplicación de IA compatible con MCP (una forma estándar de que las aplicaciones de IA usen otros programas) puede trabajar con Allgreen por ti: escribir planes a partir de una descripción, ejecutarlos, leer los informes y explicar qué falló. Son los planes, no la IA, los que deciden qué pasó.

## En la aplicación de escritorio

Abre **Conectar una IA** en la barra lateral. En **¿Qué aplicación usas?**, elige la tuya y sigue los pasos que aparecen.

### Claude Desktop

**Extensión (recomendado):**

1. Haz clic en **Guardar la extensión**. Allgreen guarda `Allgreen.mcpb` en tu carpeta Descargas. Está hecha para este ordenador.
2. Haz doble clic en `Allgreen.mcpb`. O en Claude Desktop: Configuración, Aplicación de escritorio, Extensiones (Administrar), Configuración avanzada, Instalar extensión…, y elige el archivo.
3. Revisa lo que Claude Desktop muestra sobre ella y confirma la instalación.

**Otra forma: editar la configuración a mano.** En Claude Desktop, abre Configuración, Desarrollador, Editar configuración. Añade el texto que muestra la página (usa **Copiar**) y luego reinicia Claude Desktop.

### Claude Code

Copia el comando que muestra la página y ejecútalo en una terminal. Luego, en Claude Code, escribe `/mcp`: «allgreen» debe aparecer como conectado.

### Otra aplicación (MCP)

Funciona cualquier aplicación que acepte servidores MCP locales («stdio»). Abre los ajustes MCP de tu aplicación y añade el servidor que muestra la página. Si tu aplicación pide el **Comando** y sus **Argumentos** por separado, copia cada uno con su propio botón.

### Pruébalo

Con la aplicación Allgreen abierta, pide a tu IA: «Lista mis proyectos de Allgreen».

:::note
Mantén la aplicación Allgreen abierta mientras la IA la usa.
:::

## Con la línea de comandos

Sin la aplicación de escritorio, `allgreen mcp` sirve el proyecto de la carpeta actual. En Claude Code, ejecuta esto en la carpeta de tu proyecto (la que contiene `allgreen/`):

```sh
claude mcp add --transport stdio allgreen -- npx -y allgreen mcp
```

En Windows (fuera de WSL), usa `claude mcp add --transport stdio allgreen -- cmd /c npx -y allgreen mcp`.

Para Claude Desktop u otra aplicación que no arranque en la carpeta de tu proyecto, indica la carpeta con `--project`, como en `npx -y allgreen mcp --project /path/to/your/project`. Consulta la [referencia de la línea de comandos](/allgreen/es/reference/cli/#allgreen-mcp).

## Qué puede hacer la IA

| La IA puede… | Cómo |
| --- | --- |
| Ver tus proyectos | Su carpeta, su nombre y la dirección del sitio |
| Ver los planes y los secretos de un proyecto | Los planes, y el nombre de cada secreto y si tiene valor |
| Leer un plan | Sus pasos, cada uno con su frase |
| Escribir un plan | Crear un plan, o cambiar uno. Se rechaza si el plan cambió desde que la IA lo leyó, así que nunca sobrescribe tus cambios |
| Ejecutar planes | Todos o algunos, en segundo plano, una ejecución a la vez |
| Leer los resultados | Cada plan, navegador y dispositivo: correcto o fallido, el paso que falló y por qué |
| Ver las capturas | Las capturas de una ejecución, y las de un fallo |
| Ver las ejecuciones anteriores | Las 20 más recientes |

En la aplicación de escritorio, también puede:

- crear un proyecto, o añadir una carpeta que ya contiene uno;
- detener una ejecución;
- **mostrarte** un proyecto, un plan o un informe en la ventana de Allgreen, que pasa al primer plano. No te saca de una página con cambios sin guardar ni de una ejecución en curso.

Los vídeos y las trazas no se dan a la IA: te indica dónde están, para que los abras tú.

## Privacidad

- **Allgreen en sí se queda en tu ordenador.** Solo habla con la aplicación de IA de tu ordenador; no abre ninguna conexión a internet para esto. En la aplicación de escritorio, la IA solo llega a los proyectos de la aplicación. Con `allgreen mcp`, solo llega a las carpetas que indicaste (o a la actual), y a ninguna otra carpeta.
- **La IA nunca ve ni establece el valor de un secreto.** Cuando un secreto no tiene valor, te pide que lo introduzcas en la página **Secretos**.
- **Lo que lee la IA va a su proveedor.** Tus planes, los resultados y las capturas que abre la IA se envían al servicio de IA, como todo lo que le enseñas. Una captura muestra lo que muestra la página: un campo de contraseña muestra puntos, pero un secreto escrito en un campo normal se puede leer en ella.
