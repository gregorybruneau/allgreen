---
title: Compartir un informe
description: Guarda el informe de una ejecución como PDF o página web, para enviarlo a un cliente o a un compañero.
sidebar:
  order: 4
---

Una ejecución terminada puede convertirse en un documento que envías por correo: un PDF para imprimir o leer, o una página web que se abre en cualquier navegador. Funciona también con una ejecución que ha fallado.

## Obtener el informe

1. Abre la ejecución en la página **Ejecuciones**.
2. Haz clic en **Exportar el informe**.
3. Elige el **Formato**: **PDF** (para imprimir o enviar por correo) o **Página web** (un solo archivo que se abre en cualquier navegador).
4. En la aplicación de escritorio, haz clic en **Elegir una carpeta…** para elegir dónde guardarlo y luego en **Exportar**. En un navegador, haz clic en **Descargar**: el archivo llega a las descargas de tu navegador.

Marca **Detallar solo los planes fallidos** para un informe más corto: cada plan sigue en el resumen con su resultado, y solo los planes fallidos se muestran paso a paso.

En la aplicación de escritorio, **Mostrar en su carpeta** abre después la carpeta con tu archivo.

:::note
Un PDF necesita Chromium. Si aún no está instalado, instálalo desde la página **Navegadores**. Mientras tanto, exporta como página web.
:::

## Añadir una captura en cada paso

Para un informe que enviar, ejecuta los planes con una captura en cada paso. En la página **Planes**, abre el menú junto a **Ejecutar todo** y elige **Para un informe que enviar: una captura en cada paso**. Para un solo plan, usa **Ejecutar de otra forma…** en el editor de planes. Es un poco más lento, porque se hace una captura después de cada paso.

En la línea de comandos, añade `--every-step` a `allgreen run`. Una IA puede pedir lo mismo.

## Qué contiene el informe

- El título **Informe de pruebas** con el nombre del proyecto, la fecha de la ejecución y su duración.
- La dirección del sitio probado.
- El veredicto primero: ¿ha pasado todo?
- Los navegadores y dispositivos, los totales y un índice.
- Cada plan en su propia página, con cada paso y su resultado en cada navegador y dispositivo (como máximo 4 por tabla, y luego otra tabla).
- Para un fallo, lo que ha pasado en palabras claras, con la captura.
- Las capturas hechas en cada paso, en pequeño y una al lado de otra.

Los secretos nunca se escriben en él. Pero una captura muestra lo que mostraba la página: un secreto escrito en un campo normal (que no sea de contraseña) se puede leer en ella. Para una entrega a un cliente, mira [Pruebas de aceptación para un cliente](/allgreen/es/teams/client-acceptance/).

:::note
Una ejecución hecha con una versión anterior de Allgreen también se puede exportar, pero sin el detalle de cada paso. El informe lo dice.
:::

## En la línea de comandos y con una IA

- `allgreen report` escribe el informe de la última ejecución terminada en la carpeta actual. Añade `--pdf` para un PDF, `--failures-only` para detallar solo los planes fallidos. Mira la [referencia de la línea de comandos](/allgreen/es/reference/cli/#allgreen-report).
- Una IA conectada a Allgreen puede usar `export_report`. Mira [las herramientas de la IA](/allgreen/es/ai/tools/#export_report).
