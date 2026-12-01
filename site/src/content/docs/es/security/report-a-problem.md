---
title: Informar de un problema de seguridad
description: Cómo informar de una vulnerabilidad en privado, qué versiones están cubiertas y cómo se firma hoy la aplicación de escritorio.
sidebar:
  order: 4
---

## Informar de una vulnerabilidad

Por favor, no abras una incidencia pública para un problema de seguridad. Usa el botón **Report a vulnerability** de GitHub, en la [pestaña Security del repositorio](https://github.com/gregorybruneau/allgreen/security), para enviar un informe privado.

Cuenta lo que hiciste, lo que pasó y lo que esperabas. Lo que más ayuda son los pasos para reproducirlo.

## Lo que cuenta

La política de seguridad nombra tres ámbitos:

- **El servidor local** (`allgreen ui`, y el de la aplicación de escritorio): solo debe responder a la página que abrió, en este ordenador. Consulta [El servidor local](/allgreen/es/security/local-server/).
- **Los secretos:** sus valores nunca deben llegar a los informes, a la salida de la línea de comandos ni a las pruebas exportadas. Consulta [Cómo se guardan los secretos](/allgreen/es/security/secrets/).
- **La conexión con la IA** (`allgreen mcp`): no debe leer ni escribir fuera de los proyectos que se le dieron. Consulta [Lo que ve la IA](/allgreen/es/ai/what-the-ai-sees/).

## Versiones cubiertas

Solo se cubre la última versión: una corrección llega en una versión nueva, no en una anterior.

Cada versión se publica en npm desde el flujo de trabajo de GitHub del proyecto con la procedencia (provenance) de npm, que te permite comprobar que se construyó a partir de este repositorio. Los instaladores de la aplicación de escritorio se adjuntan a la [versión de GitHub](https://github.com/gregorybruneau/allgreen/releases) con el mismo número.

## Cómo se comprueba el propio proyecto

- Cada cambio se comprueba con pruebas automáticas, y en las dependencias que incluye Allgreen se buscan vulnerabilidades conocidas de gravedad alta (`pnpm audit`).
- Dependabot propone actualizaciones de dependencias cada semana.
- La construcción de la aplicación de escritorio descarga Node y lo comprueba con una huella SHA-256 fija: si no coincide, la construcción se detiene.

## La firma de la aplicación de escritorio hoy

:::caution[Todavía sin firmar para su distribución]
- **macOS:** la aplicación está firmada «ad hoc», sin certificado de desarrollador, y Apple no la ha notarizado. Todavía no es apta para su distribución: macOS puede negarse a abrirla, o avisarte.
- **Windows:** el instalador no está firmado. Windows puede avisarte de que el editor es desconocido.
:::

- **De dónde salen las compilaciones:** la aplicación de escritorio la construye el flujo de trabajo de GitHub del proyecto, que guarda el instalador de Windows como archivo de compilación durante 14 días. No se publica nada como versión.

Consigue la aplicación solo desde el propio repositorio de GitHub del proyecto.
