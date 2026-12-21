---
title: Entender un fallo
description: Lee un resultado fallido, encuentra lo que salió mal y corrige el plan o informa del error.
sidebar:
  order: 2
---

Un plan fallido es una buena noticia la mitad de las veces: ha encontrado un error. La otra mitad, el sitio ha cambiado y el plan tiene que seguirlo. El informe te da lo que necesitas para saber cuál de las dos.

## Abrir el resultado fallido

En la cuadrícula del informe, elige una casilla **Fallido**. Se abre su detalle.

![El detalle de un plan fallido](../../../../assets/screens/es/report-fail.png)

De arriba abajo, ves:

- **El paso que falló**, como una frase: por ejemplo, Paso 3: Comprobar que «Envío gratuito» está visible.
- **Por qué**, en una frase: por ejemplo, «Envío gratuito» no se muestra en la página. Todas las frases están en [Mensajes de fallo](/allgreen/es/reference/failures/).
- **La página cuando falló el paso**: una captura de la página en ese momento. Haz clic en ella para verla más grande. Empieza por aquí: la mayoría de los fallos saltan a la vista en la imagen.
- **Vídeo del intento fallido**: lo que hizo el navegador, hasta el fallo. Útil cuando la página cambió deprisa (un mensaje que apareció y desapareció). **Descargar el vídeo** guarda una copia.
- **Primeras líneas del error**: el mensaje del propio Playwright, para un desarrollador.
- **La traza**: una grabación completa de la ejecución. **Abrir la traza** la repite paso a paso, con la página, los clics y la red en cada momento. **Descargar la traza** la guarda, para enviarla a un desarrollador.
- **El archivo de red**, si la ejecución grabó la red (consulta [Opciones de ejecución](/allgreen/es/run/running/#grabar-también-la-red)): **Descargar el archivo de red** en la parte **Archivos de red** del informe, para adjuntar a una incidencia para un desarrollador.

Una casilla que dice **Correcto, inestable** falló una vez y luego pasó en un nuevo intento: consulta [resultados inestables](/allgreen/es/run/running/#resultados-inestables).

:::caution[La traza contiene lo que se escribió]
La traza contiene todo lo que se escribió durante la ejecución, contraseñas incluidas. Compártela solo con alguien de confianza. Las capturas y los vídeos también muestran lo que había en pantalla: un campo de contraseña muestra puntos, pero un secreto escrito en un campo normal se puede leer.
:::

## ¿Error del sitio o plan desactualizado?

Mira la captura y pregúntate: ¿está mal el sitio, o está mal el plan?

- **El sitio está mal** (falta un botón, un precio incorrecto, una página de error): has encontrado un error. Envía la frase del paso y la captura a quien arregla el sitio.
- **El plan está desactualizado** (un botón con otro nombre, una página que se movió): corrige el paso. **Editar el paso 3** (con el número del paso) lo abre directamente en el editor.
- **La página aún no estaba lista** (la captura muestra un indicador de carga): sube la **Paciencia** en **Ajustes del proyecto**, o añade antes un paso **Esperar a que…**.

Después, vuelve a ejecutarlo: **Volver a ejecutar este plan** desde el detalle, o **Volver a ejecutar los planes con fallos** arriba del informe para ejecutar una vez más cada plan fallido.

## Los fallos más habituales

| Lo que dice el detalle | Lo que suele significar | Qué hacer |
| --- | --- | --- |
| Ningún elemento coincide: comprueba su texto o su tipo de elemento en la página. | El texto cambió, se escribe de otra forma, o el elemento es de otro tipo (un enlace, no un botón). | Compara el paso con la captura. Prueba **Elegir en la página** para describirlo [haciendo clic en él](/allgreen/es/write/recording/#elegir-en-la-página). También puede estar en un [marco integrado](/allgreen/es/write/elements/#dónde-está-marcos-integrados). |
| 3 elementos coinciden: indica cuál (su posición, o la zona en la que está). | Encajan varios elementos, y Allgreen no va a adivinar. | Precísalo: consulta [Cuando coinciden varios elementos](/allgreen/es/write/elements/#cuando-coinciden-varios-elementos). |
| «Pedido confirmado» no se muestra en la página. | Una comprobación falló: la página no está en el estado que esperabas. | Si la captura muestra la página correcta, quizá el texto es distinto. Si no, probablemente es un error. |
| La apariencia cambió: el 4,2 % de la zona es diferente. | Una [comprobación de apariencia](/allgreen/es/write/looks/) encontró una diferencia con su referencia. | Compara las imágenes. **Aceptar la nueva apariencia** si el cambio es intencionado. |
| No se puede acceder al sitio en https://…: comprueba que está en marcha y que la dirección es correcta. | El navegador no pudo abrir el sitio. | Pon en marcha el sitio y comprueba la **Dirección del sitio** en **Ajustes del proyecto**. |
| El paso tardó demasiado y se detuvo. | Una página no terminó nunca de cargarse, o el plan se quedó sin tiempo. | Comprueba la velocidad del sitio. Sube la **Paciencia**. Evita los pasos **Esperar un momento** largos. |
| La página tuvo un error: «…». | **Fallar cuando la página tiene un error** está activado, y el código de la página tuvo un error. | Enséñaselo a un desarrollador (consulta [Avisos e imprevistos](/allgreen/es/run/surprises/)). |

[Mensajes de fallo](/allgreen/es/reference/failures/) lista todos los mensajes, con qué hacer.

## Cuando un plan falla solo en un navegador

Un plan puede pasar en Chromium y fallar en WebKit, o pasar en el ordenador y fallar en un teléfono. Compara las capturas de las dos casillas:

- En un teléfono, un menú suele estar escondido tras un botón «☰», y un botón puede quedar más abajo en la página.
- Una diferencia entre navegadores puede ser un error real para quienes usan ese navegador.

Para verlo pasar, usa **Opciones de ejecución…** y luego **Verlo en una ventana del navegador** en ese navegador y dispositivo, con **Paso a paso** (consulta [Ejecutar tus planes](/allgreen/es/run/running/#verlo-en-una-ventana-del-navegador)).

:::note[Bajo el capó]
Cada intento fallido guarda la [captura](https://playwright.dev/docs/api/class-testoptions#test-options-screenshot), el [vídeo](https://playwright.dev/docs/api/class-testoptions#test-options-video) y la [traza](https://playwright.dev/docs/api/class-testoptions#test-options-trace) del fallo que hace Playwright (consulta [Screenshots](https://playwright.dev/docs/screenshots), [Videos](https://playwright.dev/docs/videos)). **Abrir la traza** abre el [Trace Viewer](https://playwright.dev/docs/trace-viewer) de Playwright. El paso que falló se identifica por el [`test.step`](https://playwright.dev/docs/api/class-test#test-step) en el que ocurrió, y «Correcto, inestable» es el estado *flaky* de Playwright tras los [reintentos](https://playwright.dev/docs/test-retries).
:::
