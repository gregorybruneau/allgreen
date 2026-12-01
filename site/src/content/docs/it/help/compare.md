---
title: Allgreen e gli altri strumenti
description: Come si confronta Allgreen con gli altri strumenti Playwright senza codice e con il codegen di Playwright, da ciò che ogni progetto dice di sé.
sidebar:
  order: 2
---

Allgreen non è l’unico modo di creare test Playwright senza scriverli a mano. Ecco come si confronta con i progetti aperti più vicini, e con il registratore di Playwright stesso. Ogni riga viene dalle pagine del progetto stesso; un «?» significa che quelle pagine non lo dicevano, non che la risposta è no.

## La tabella

| Progetto | Senza codice | In locale, senza account | Browser / dispositivi | Report per chi non sviluppa | Esportazione Playwright | Guidabile da un’IA (MCP) | Licenza |
| --- | --- | --- | --- | --- | --- | --- | --- |
| WrightTest | Sì | Self-hosted (Docker Compose); ha account utente | Chromium indicato come esecutore; dispositivi predefiniti (iPhone 15, Pixel 7, iPad, …) | ? (risultati dei passaggi, screenshot, tracce, una dashboard) | Sì (`.spec.ts` o un progetto Playwright `.zip`) | Sì (server MCP stdio locale) | Sorgente disponibile (WrightTest Source-Available License v1.0) |
| Assuremind | Sì (passaggi in inglese semplice, trasformati in codice da un modello di IA) | Sì («No accounts, no cloud setup»); serve un fornitore di IA (chiave API nel cloud o Ollama in locale) | Chromium, Firefox, WebKit; emulazione di dispositivi (iPhone, Pixel, iPad, Galaxy) | ? (report nel suo Studio; report HTML Allure) | ? (genera codice Playwright; esportazione non indicata) | ? (usa Playwright MCP per generare codice; nessun server MCP indicato) | Apache-2.0 |
| INGenious | «No Code/Low Code» (un IDE) | ? | Canali Chrome ed Edge indicati; altri non indicati; opzioni di emulazione (viewport, tocco, mobile, user agent) | ? (report HTML ed Extent integrati) | ? | Sì (server MCP) | MIT |
| Playwright codegen | No: registra le tue azioni come codice di test | Sì (una CLI locale, nessun account) | Chromium, Firefox, WebKit (`--browser`); emulazione di dispositivi (`--device`) | ? (genera codice) | Sì (JavaScript, Python, C#, Java) | ? | Apache-2.0 |
| Allgreen | Sì | Sì | Chromium, Firefox, WebKit; Computer e i dispositivi emulati di Playwright (Firefox non ha l’emulazione mobile) | Sì (riuscito/non riuscito per browser e dispositivo, passaggi come frasi, screenshot) | Sì (`allgreen export`) | Sì (`allgreen mcp`) | MIT |

«?» significa che le pagine del progetto non lo dicevano. Verificato il 28/11/2026, da queste fonti:

- WrightTest: [README](https://github.com/AlexFilippov-it/wrighttest) e [LICENSE](https://github.com/AlexFilippov-it/wrighttest/blob/main/LICENSE).
- Assuremind: [README del pacchetto npm](https://www.npmjs.com/package/assuremind) e [sito web](https://assuremind.in/).
- INGenious: [README](https://github.com/ing-bank/INGenious), [configurazione dei browser](https://ing-bank.github.io/ingenious-doc/browsertesting/config/), [report](https://ing-bank.github.io/ingenious-doc/hiddengems/playwrightreporting/), [server MCP](https://ing-bank.github.io/ingenious-doc/ai/mcpserver/).
- Playwright codegen: [documentazione](https://playwright.dev/docs/codegen), `npx playwright codegen --help` (Playwright 1.65.1), [licenza](https://github.com/microsoft/playwright/blob/main/LICENSE).

I progetti cambiano in fretta. Se una riga non è più aggiornata, per favore [diccelo](/allgreen/it/help/faq/#segnalare-un-problema).

## Allgreen e il codegen di Playwright

[Codegen](https://playwright.dev/docs/codegen) è il registratore incluso in Playwright: navighi nel tuo sito facendo clic, e lui scrive il codice del test per te. **Registra nel browser** in Allgreen usa esattamente lo stesso registratore, ma trasforma le tue azioni in passaggi in parole semplici invece che in codice.

Cosa cambia:

- **Cosa ottieni**: codegen ti dà del codice, che uno sviluppatore conserva e modifica. Allgreen ti dà un piano fatto di frasi che modifichi dai menu, e può [esportarlo](/allgreen/it/teams/export-ci/) come codice Playwright quando lo vuoi.
- **Verifiche**: il registratore di Allgreen registra solo le azioni; le verifiche le aggiungi nell’editor, da un elenco (vedi [Verifiche](/allgreen/it/write/checks/)).
- **Eseguire e leggere**: codegen si ferma al codice; lo esegui con Playwright e leggi il report di Playwright. Allgreen esegue i piani su ogni browser e dispositivo del progetto e mostra un report in parole semplici.
- **Password**: Allgreen conserva ciò che digiti in un campo password come [segreto](/allgreen/it/write/sign-in-and-secrets/), mai nel piano.

Cosa è uguale: entrambi girano sul tuo computer, non richiedono un account e usano i browser di Playwright.

## I limiti di Allgreen, detti onestamente

- «Safari» significa WebKit pilotato da Playwright, non il vero Safari.
- «iPhone» significa emulazione in un browser per computer (dimensioni dello schermo, tocco, user agent), non un telefono vero.
- Il registratore funziona in Chromium alla dimensione Computer, registra le azioni ma non le verifiche, e può perdere un’azione molto rapida subito dopo il caricamento di una pagina.
- Allgreen non copre ancora tutto ciò che Playwright sa fare: [Copertura di Playwright](/allgreen/it/reference/playwright-coverage/) elenca cosa è coperto e cosa arriva dopo.
