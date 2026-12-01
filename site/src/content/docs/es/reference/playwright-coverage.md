---
title: Cobertura de Playwright
description: Cuánto de Playwright te deja usar Allgreen sin código, y cómo se mide.
sidebar:
  order: 5
---

El objetivo de Allgreen es que las personas que no escriben código puedan usar **todo Playwright**, la herramienta de pruebas sobre la que funciona. Para saber hasta dónde ha llegado, mantiene una lista de cada capacidad que Playwright ofrece a quien escribe pruebas, y marca cada una.

## Cómo se mide

Cada capacidad de Playwright 1.65 (sus páginas, elementos, comprobaciones y opciones de prueba) recibe una de cuatro marcas:

- **Cubierta**: puedes hacerlo en Allgreen.
- **Cubierta en parte**: puedes hacer una parte.
- **Todavía no**: prevista, todavía no está.
- **Excluida a propósito**: fontanería para desarrolladores, o contraria a la promesa de no escribir código. No se cuentan.

La puntuación es (cubiertas + la mitad de las cubiertas en parte) ÷ (cubiertas + cubiertas en parte + todavía no). Una prueba automática comprueba que el resumen coincide con la lista.

## Dónde está

**68 %** de Playwright hoy: 78 capacidades cubiertas, 6 cubiertas en parte, 36 todavía no, 20 excluidas.

| Área | Cobertura |
| --- | --- |
| Acciones | 100 % |
| Informes y depuración | 100 % |
| Encontrar elementos | 88 % |
| Ejecución | 88 % |
| Navegación | 80 % |
| Páginas, pestañas, marcos, cuadros de diálogo | 79 % |
| Comprobaciones | 74 % |
| Escribir pruebas | 70 % |
| Sesiones e inicio de sesión | 33 % |
| Datos de prueba y reutilización | 33 % |
| Navegador y dispositivo | 17 % |
| Red y API | 0 % |

## Qué significa para ti

- **Bien cubierto:** todo lo que haces en una página (hacer clic, escribir, elegir, arrastrar, subir…), encontrar elementos, la mayoría de las comprobaciones, pestañas, cuadros de diálogo, descargas, marcos, la ejecución y los informes.
- **Lo próximo:** ajustes del navegador como el idioma, la zona horaria, el modo oscuro o el tamaño de la ventana; varias personas con la sesión iniciada; cambiar lo que responde la red; ejecutar un plan para cada fila de una tabla.
- **Excluido:** cosas que solo tienen sentido en código, como mover el ratón por coordenadas o los formatos de informe personalizados. Para eso, [exporta tus planes](/allgreen/es/guides/export-ci/) y entrégaselos a un desarrollador.

La lista completa, capacidad por capacidad, con lo que ofrece Allgreen para cada una (en inglés): [docs/playwright-coverage.md en GitHub](https://github.com/gregorybruneau/allgreen/blob/main/docs/playwright-coverage.md).
