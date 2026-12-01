---
title: Mensajes de fallo
description: Cada mensaje que puede mostrar un paso fallido, qué significa y qué hacer.
sidebar:
  order: 2
---

Cuando un plan falla, su detalle indica el paso que falló y por qué, con una captura de la página en ese momento. Aquí tienes cada mensaje, qué significa y qué hacer.

![El detalle de un plan fallido](../../../../assets/screens/es/report-fail.png)

En **Primeras líneas del error**, el detalle muestra también el mensaje de Playwright, para un desarrollador.

## Encontrar el elemento

| Mensaje | Qué significa | Qué hacer |
| --- | --- | --- |
| Ningún elemento coincide: comprueba su texto o su tipo de elemento en la página. | Allgreen no encontró nada que encaje con la descripción del elemento en el tiempo de paciencia. | Compara el paso con la captura: puede que el texto se escriba de otra forma, o que el elemento sea de otro tipo (un enlace, no un botón). Prueba **Elegir en la página** para describirlo haciendo clic en él. Si el elemento aparece tarde, sube la **Paciencia** o añade **Esperar a que…**. |
| 3 elementos coinciden: indica cuál (su posición, o la zona en la que está). | Varios elementos encajan con la descripción, y Allgreen no va a adivinar. | Precísalo: **Cuál** (1 para el primero), **El último**, **Que contiene el texto**, o **Buscar solo dentro de una zona**. |
| El código del elemento en la página no es válido: revísalo, o reconoce el elemento de otra forma. | El elemento se reconoce por **Su código en la página (avanzado)**, y ese código no está bien escrito. | Corrígelo, o elige otra forma en **Reconocerlo por**. |

## Comprobaciones

| Mensaje | Qué significa |
| --- | --- |
| «Pedido confirmado» no se muestra en la página. | La comprobación **se muestra**: el elemento no está visible. |
| «Error» sigue mostrándose en la página. | La comprobación **no se muestra**: el elemento sigue visible. |
| La dirección de la página era /carrito: no contiene /gracias. | Falló la comprobación de la dirección de la página. El mensaje dice dónde estaba realmente el navegador. |
| El título de la página era «Carrito»: no contiene «Pago». | Falló la comprobación del título de la página. |
| El último cuadro de diálogo decía «Guardado»: eso no contiene «¿Estás seguro». | Falló la comprobación del cuadro de diálogo. |
| No apareció ningún cuadro de diálogo, así que ninguno decía «¿Estás seguro». | La comprobación del cuadro de diálogo esperaba uno, pero no apareció ninguno. |
| El campo contiene «28002» en lugar de «28001». | La comprobación **Comprobar un campo**: el valor es diferente. |
| «Total» muestra «40 €»: no contiene «42 €». | La comprobación **contiene un texto**. |
| «Total» muestra «40 €» en lugar de «42 €». | La misma, con **Exactamente este texto**. |
| «Total» sigue conteniendo «42 €». | Lo contrario de **contiene un texto**. |
| 2 elementos corresponden a «Producto» en lugar de 3. | La comprobación **cuántos hay**. |
| Exactamente 3 elementos corresponden a «Producto». | Lo contrario de **cuántos hay**. |
| «Inicio» tiene el atributo «href» con el valor «/en» en lugar de «/». | La comprobación **tiene un atributo**. |
| «Inicio» sigue teniendo el atributo «href» con el valor «/». | Lo contrario de **tiene un atributo**. |
| «Pagar» no está activado. / «Pagar» sigue activado. | **está activado**, o lo contrario. La misma forma se usa para desactivado, marcado, se puede editar, vacío, en la página y en pantalla sin desplazarse. |
| «Correo electrónico» no tiene el foco. / «Correo electrónico» sigue teniendo el foco. | **tiene el foco**, o lo contrario. |
| La comprobación no pasó: la página no está en el estado esperado. | Una comprobación falló, y Allgreen no pudo decir más. |

**Qué hacer:** mira la captura. Si el sitio está mal, encontraste un error: para eso sirve el plan. Si el sitio está bien y el plan se quedó desfasado, corrige el paso (haz clic en **Editar el paso** en el fallo para abrirlo). Si la página simplemente no estaba lista todavía, sube la **Paciencia**.

## Tiene la misma apariencia

| Mensaje | Qué significa | Qué hacer |
| --- | --- | --- |
| La apariencia cambió: el 4,2 % de la zona es diferente. | La página o el elemento no se ve como su referencia. | Compara **Referencia**, **Obtenida** y **Diferencias**. Si el cambio es buscado, haz clic en **Aceptar la nueva apariencia**. Si no, es un error. Si lo causó una pequeña parte que se mueve, añade una **Zona que ignorar**, o haz más flexible la **Exigencia**. |
| La página no dejó de moverse: añade las zonas que cambian a las zonas que ignorar. | Allgreen no consiguió dos imágenes idénticas seguidas: algo se mueve (una animación, un carrusel, un reloj). | Añade las partes que se mueven como **Zonas que ignorar**. |
| El tamaño ya no es el mismo: 1440×1200 en lugar de 1440×900. | La imagen tiene otro tamaño que la referencia, por ejemplo porque la página se hizo más larga. | Si es lo esperado, acepta la nueva apariencia. |

## Pestañas, descargas y la página

| Mensaje | Qué significa | Qué hacer |
| --- | --- | --- |
| El clic no abrió ninguna pestaña nueva. | El clic está configurado como **Abre una pestaña nueva**, pero no se abrió ninguna. | Comprueba que el enlace abre de verdad una pestaña nueva, o pon **Qué hace el clic** en **Nada más**. |
| El clic no descargó ningún archivo. | El clic está configurado como **Descarga un archivo**, pero no se descargó nada. | Comprueba el elemento, o el ajuste del clic. |
| El archivo descargado se llama «report.csv», sin «.pdf» en su nombre. | Se descargó un archivo, pero su nombre no contiene lo que pediste. | Corrige **Su nombre contiene**, o informa del archivo equivocado. |
| La página tuvo un error: «…». | **Fallar cuando la página tiene un error** está activado, y el código de la página tuvo un error durante este paso. | Enséñale el mensaje a un desarrollador. Si el error no tiene consecuencias, desactiva el ajuste (consulta [Avisos e imprevistos](/allgreen/es/run/surprises/)). |

## El sitio y el tiempo

| Mensaje | Qué significa | Qué hacer |
| --- | --- | --- |
| No se puede acceder al sitio en https://…: comprueba que está en marcha y que la dirección es correcta. | El navegador no pudo abrir el sitio. | Comprueba que el sitio está en marcha y que la **Dirección del sitio** en Ajustes del proyecto es correcta. Un servidor de pruebas en tu ordenador debe estar iniciado antes de la ejecución. |
| Microsoft Edge no está instalado en este ordenador: instálalo, o elige Chromium en los ajustes del proyecto. | **Los planes Chromium se ejecutan en** está en Google Chrome o Microsoft Edge, y ese navegador no está instalado en este ordenador. | Instálalo, o vuelve a poner **Los planes Chromium se ejecutan en** en **Chromium (descargado por Allgreen)** en Ajustes del proyecto (consulta [Navegadores y dispositivos](/allgreen/es/reference/project-settings/#navegadores-y-dispositivos)). |
| El paso tardó demasiado y se detuvo. | El paso, o el plan entero, se quedó sin tiempo (una página que nunca terminó de cargar, por ejemplo). | Comprueba la velocidad del sitio. Sube la **Paciencia**. Evita los pasos **Esperar un momento** largos. |
| El elemento seguía mostrándose cuando se acabó el tiempo. | Un paso **Esperar a que…** esperó a que un elemento desapareciera, y no lo hizo a tiempo. | Dale más segundos, o comprueba por qué se queda. |
| El paso falló por un error inesperado (detalles más abajo). | Algo que Allgreen no reconoce salió mal. | Lee **Primeras líneas del error**, o pregunta a un desarrollador. Si sigue pasando, [informa de ello](/allgreen/es/help/faq/#informar-de-un-problema). |

## Cuando el paso no tiene nombre

«No se pudo identificar el paso que falló.» significa que el plan falló fuera de sus pasos, por ejemplo al iniciar el navegador. Mira **Primeras líneas del error**.

Si el plan cambió desde la ejecución, el detalle dice que el paso «ya no está en él». Vuelve a ejecutar el plan para ver el resultado actual.
