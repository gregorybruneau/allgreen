---
title: Qué es Allgreen
description: "Las pocas palabras que usa Allgreen: proyecto, plan, paso, comprobación, ejecución, informe, secreto, plan de inicio de sesión."
sidebar:
  order: 1
---

Allgreen es una interfaz gráfica para Playwright: una aplicación para probar tu sitio web sin escribir código. Describes lo que hace un visitante; Allgreen lo hace en navegadores reales y te dice qué funcionó.

Por debajo, todo lo que creas es una prueba estándar de [Playwright](https://playwright.dev/). No necesitas conocer Playwright. Si eres desarrollador, [Para desarrolladores](/allgreen/es/teams/for-developers/) da la palabra de Playwright para cada una de estas.

## Las palabras, de un vistazo

- **[Proyecto](/allgreen/es/start/first-project/)**: tu sitio web, su dirección, y los navegadores y dispositivos en los que probarlo. Vive en una carpeta `allgreen` con tus planes.
  - **[Plan](/allgreen/es/start/first-plan/)**: un recorrido por el sitio, como «Comprar una taza» o «Iniciar sesión». Un archivo por plan.
    - **[Paso](/allgreen/es/write/steps/)**: una cosa que hace un visitante, como Hacer clic en el botón «Añadir al carrito». Actúa sobre un [elemento](/allgreen/es/write/elements/) de la página, nombrado como se lo dirías a un compañero.
    - **[Comprobación](/allgreen/es/write/checks/)**: una cosa que debe ser cierta, como Comprobar que «1 artículo» está visible. Sin comprobaciones, un plan solo demuestra que los clics funcionaron.
  - **[Plan de inicio de sesión](/allgreen/es/write/sign-in-and-secrets/#el-plan-de-inicio-de-sesión)**: el plan que inicia sesión. Se ejecuta primero, y los demás empiezan con la sesión iniciada.
  - **[Secretos](/allgreen/es/write/sign-in-and-secrets/)**: contraseñas y otros valores que los planes usan por su nombre. Su valor se queda en tu ordenador.
- **[Ejecución](/allgreen/es/run/running/)**: todos los planes, en cada navegador y dispositivo del proyecto, en navegadores reales de tu ordenador.
  - **[Informe](/allgreen/es/start/run-and-report/)**: el resultado de una ejecución, una línea por plan, una columna por navegador y dispositivo, cada fallo explicado en una frase.

## Siguiente

[Instalar Allgreen](/allgreen/es/start/install/).
