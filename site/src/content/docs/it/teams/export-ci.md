---
title: Esportare per l’integrazione continua
description: Trasforma i tuoi piani in un progetto Playwright standard che uno sviluppatore può eseguire a ogni modifica del sito.
sidebar:
  order: 1
---

Il tuo team potrebbe volere che i tuoi piani girino da soli ogni volta che il sito cambia, su un server, nell’ambito dell’«integrazione continua» (CI). Allgreen non gira lì direttamente. Invece **esporta** i tuoi piani come un progetto Playwright standard, che qualsiasi sviluppatore e qualsiasi servizio di CI sanno eseguire.

## Esporta i tuoi piani

Nella pagina **Piani**, scegli **Esporta in Playwright**. In un browser, fai clic su **Scarica**: lo zip, con il nome del tuo progetto (`demo-shop-playwright.zip`), arriva nei download del tuo browser. Nell’app desktop, fai clic su **Scegli una cartella…**, poi su **Esporta**: Allgreen vi salva lo zip, mai sopra un altro file, e **Mostra nella sua cartella** lo apre.

Puoi anche esportare dalla riga di comando. Nella cartella del tuo progetto (quella che contiene `allgreen/`), esegui:

```sh
npx allgreen export playwright-tests
```

Questo scrive ogni piano in una nuova cartella chiamata `playwright-tests`. La cartella deve essere nuova o vuota.

Per esportare solo alcuni piani, indicali per nome (il nome del file del piano, senza `.json`):

```sh
npx allgreen export playwright-tests checkout add-to-cart
```

Il piano di accesso viene sempre esportato anche lui. I nomi dei passaggi nei test sono in inglese; aggiungi `--lang it` (o `fr`, `de`, `es`) per un’altra lingua. Vedi il [riferimento della riga di comando](/allgreen/it/reference/cli/#allgreen-export).

## Cosa contiene l’esportazione

| File o cartella | Cos’è |
| --- | --- |
| `playwright.config.ts` | Le impostazioni del progetto: indirizzo del sito, browser e dispositivi, nuovi tentativi, pazienza, arresto dopo gli errori, password del sito. |
| `tests/` | Un file di test per piano, con ogni passaggio chiamato con la sua frase. Sono inclusi i banner da chiudere e gli errori della pagina di **Banner e imprevisti**. |
| `files/` | I file che i tuoi piani caricano, se ce ne sono. |
| `references/` | Le immagini di riferimento delle tue verifiche «ha lo stesso aspetto», se ce ne sono. |
| `README.md` | Come installare ed eseguire i test, e quali segreti impostare. |
| `.gitignore` | Lascia fuori da Git i risultati di Playwright. |

I **valori** dei segreti non vengono mai esportati. Ogni segreto diventa un’impostazione che lo sviluppatore fornisce quando esegue i test: il segreto `PASSWORD` diventa la variabile d’ambiente `ALLGREEN_PASSWORD`. Il `README.md` esportato li elenca.

## Come lo esegue uno sviluppatore

Consegna la cartella a uno sviluppatore. Gli serve Node, poi:

```sh
npm i -D @playwright/test@1.65.1
npx playwright install
npx playwright test
```

Nella CI, imposta le variabili `ALLGREEN_…` come segreti del servizio e aggiunge questi comandi alla pipeline.

:::note
Le verifiche «ha lo stesso aspetto» confrontano con immagini di riferimento create su un tipo di sistema. Su un sistema che non ne ha ancora (un server di CI Linux, per esempio), lo sviluppatore le crea una volta con `npx playwright test --update-snapshots`, poi le conserva.
:::

:::caution
Playwright conserva una traccia quando un test non riesce, e può registrare i valori digitati, segreti compresi. Tratta i risultati della CI come i segreti stessi.
:::

## Perché i report JUnit e HTML sono lasciati all’esportazione

Il report di Allgreen è scritto per le persone: parole semplici, una riga per piano, screenshot. Gli strumenti di CI vogliono altri formati, come i file JUnit o il report HTML di Playwright. Playwright li produce già molto bene, e il progetto esportato è Playwright puro: lo sviluppatore sceglie il formato che gli serve, per esempio `npx playwright test --reporter=junit`. Allgreen mantiene semplice il suo report invece di copiarli.

## Dopo l’esportazione

L’esportazione è una copia. Se modifichi un piano in Allgreen, esporta di nuovo in una nuova cartella e sostituisci i vecchi test. Le modifiche che uno sviluppatore fa ai file esportati non tornano in Allgreen.

:::note[Dietro le quinte]
L’esportazione è un progetto Playwright Test standard: una [configurazione](https://playwright.dev/docs/test-configuration) con un [project](https://playwright.dev/docs/test-projects) per browser e dispositivo, un test per piano, un [`test.step`](https://playwright.dev/docs/api/class-test#test-step) per passaggio. La guida di Playwright all’[integrazione continua](https://playwright.dev/docs/ci) spiega come eseguirlo su un servizio di CI, e i suoi [reporter](https://playwright.dev/docs/test-reporters) danno risultati JUnit o HTML.
:::
