---
title: Ejecutar y leer el informe
description: Ejecuta un plan o todos, lee los resultados y entiende un fallo.
sidebar:
  order: 4
---

Cuando ejecutas un plan, Allgreen abre navegadores reales en tu ordenador y hace cada paso, en cada navegador y dispositivo del proyecto. Luego muestra un informe con palabras sencillas.

## Ejecutar tus planes

- **Un plan**: en el editor, elige **Ejecutar este plan**. O, en la página **Planes**, usa el botón de ejecutar de la fila del plan.
- **Todos los planes**: en la página **Planes**, elige **Ejecutar todo**.

El informe se abre al momento y se actualiza solo mientras se ejecutan los planes. Para parar antes, elige **Detener la ejecución**.

:::note
Si el proyecto tiene un plan de inicio de sesión, siempre se ejecuta primero, para que los demás planes empiecen con la sesión iniciada.
:::

### Ejecutar de otra forma

En el editor, **Ejecutar de otra forma…** ofrece dos formas más de ejecutar un plan:

- **Repetirlo**, de 2 a 10 veces: para saber si pasa siempre, o solo a veces.
- **Verlo en una ventana del navegador**: en un navegador y un dispositivo, a cámara lenta, para que veas lo que pasa. Marca **Paso a paso** para que se detenga antes de cada paso hasta que elijas **Continuar** (o **Reproducir todo**).

## Los resultados

![Un informe todo en verde](../../../../assets/screens/es/report-pass.png)

Arriba, el informe lo resume:

- **Todo en verde**: cada plan pasó en cada navegador y dispositivo.
- Si no, cuántos planes fallaron o no se ejecutaron.

Debajo, la cuadrícula tiene una fila por plan y una columna por navegador y dispositivo (por ejemplo Chromium · Ordenador, WebKit · iPhone 15). Cada casilla muestra un estado:

| Estado | Qué significa |
| --- | --- |
| **Correcto** | Todos los pasos funcionaron. |
| **Fallido** | Un paso no funcionó. Abre la casilla para ver por qué. |
| **Correcto, inestable** | Falló una vez y luego pasó en un nuevo intento. Funciona, pero no de forma fiable. |
| **No ejecutado** | El plan no se ejecutó, por ejemplo porque se detuvo la ejecución o falló el plan de inicio de sesión. |
| **N/A** | No se aplica: Firefox no emula teléfonos. |

:::tip[Planes inestables]
«Correcto, inestable» suele significar que el sitio iba lento, o que un paso señala un elemento de forma demasiado vaga. Ejecuta el plan con **Repetirlo** para ver con qué frecuencia falla.
:::

Todas las ejecuciones se guardan. Abre **Ejecuciones** en el menú para ver las ejecuciones anteriores, la más reciente primero.

## Entender un fallo

Elige una casilla **Fallido** en la cuadrícula. Se abre su detalle.

![Una ejecución fallida con su explicación](../../../../assets/screens/es/report-fail.png)

Verás:

- **El paso que falló**, como una frase: por ejemplo, Paso 3: Comprobar que «Envío gratis» está visible.
- **Por qué**, en una frase: por ejemplo, «Envío gratis» no se muestra en la página. O bien: Ningún elemento coincide: comprueba su texto o su tipo de elemento en la página.
- **La página cuando falló el paso**: una captura de la página en ese momento. Haz clic en ella para verla más grande.
- **Vídeo del intento fallido**: lo que hizo el navegador, hasta el fallo.
- **La traza**: una grabación completa de la ejecución, para un desarrollador. **Abrir la traza** para repetirla paso a paso, o **Descargar la traza** para enviarla.

Desde ahí, **Editar el paso 3** te lleva directamente al paso en el editor, y **Volver a ejecutar este plan** lo ejecuta una vez más. Para volver a ejecutar todos los planes que fallaron, usa **Volver a ejecutar los planes con fallos** arriba del informe.

:::caution[La traza contiene lo que se escribió]
La traza guarda todo lo que se escribió durante la ejecución, contraseñas incluidas. Compártela solo con alguien de confianza. Las capturas y los vídeos también muestran lo que había en pantalla: un campo de contraseña muestra puntos, pero un secreto escrito en un campo normal se puede leer.
:::

## Las capturas en el informe

Un paso **Hacer una captura de pantalla** fotografía la página en ese punto del plan. El informe las muestra en **Capturas y archivos descargados**, agrupadas por plan, con una imagen para cada navegador y dispositivo. Una al lado de otra, permiten ver fácilmente una página que se ve mal en uno de ellos.

Los archivos que descarga un plan (con un clic que **Descarga un archivo**) también aparecen ahí, y se guardan en la carpeta de la ejecución.

## Cuando una ejecución no puede empezar

Allgreen te dice por qué, con palabras sencillas, con un enlace para solucionarlo. Por ejemplo:

- Un secreto todavía no tiene valor: dale uno en la página **Secretos**.
- Falta un navegador: consíguelo en la página **Navegadores** (o ejecuta `npx allgreen install-browsers`).
- No se puede acceder al sitio: comprueba que está en marcha, y revisa la **Dirección del sitio** en **Ajustes del proyecto**.
