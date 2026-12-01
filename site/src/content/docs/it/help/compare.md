---
title: Allgreen e gli altri strumenti senza codice
description: Allgreen è uno strato sopra Playwright, non un suo rivale. Come si confronta con gli altri strumenti senza codice basati su Playwright, secondo quello che ogni progetto dice di sé.
sidebar:
  order: 2
---

**Allgreen non è un’alternativa a Playwright: è costruito sopra di esso.** Ogni piano viene eseguito come un vero test Playwright, nei browser di Playwright, e si esporta come normale codice Playwright. Se scrivi già test Playwright, Allgreen non li sostituisce; permette anche alle persone intorno a te di scrivere e leggere test.

Il confronto giusto, quindi, è con gli altri strumenti che mettono uno strato senza codice sopra Playwright. Ogni riga qui sotto viene dalle pagine del progetto stesso; un «?» vuol dire che quelle pagine non lo dicevano, non che la risposta sia no.

## Fianco a fianco

<div class="compare">

| | Allgreen | WrightTest | Assuremind | INGenious |
| --- | --- | --- | --- | --- |
| Come si scrive un test | Passaggi scelti da elenchi o registrati in un browser | Senza codice | Passaggi in inglese semplice, trasformati in codice da un modello di IA | IDE «No Code/Low Code» |
| Dove gira | Il tuo computer: app desktop o riga di comando, senza account | Server self-hosted (Docker Compose), con account utente | Il tuo computer, senza account; serve un fornitore di IA (chiave cloud o Ollama in locale) | ? |
| Browser | Chromium, Firefox, WebKit, e il Chrome o Edge installato sul computer | Chromium indicato come motore di esecuzione | Chromium, Firefox, WebKit | Canali Chrome ed Edge indicati; gli altri non dichiarati |
| Telefoni e tablet | Ogni dispositivo che Playwright emula, e le dimensioni dello schermo del computer a tua scelta | Preimpostazioni (iPhone 15, Pixel 7, iPad, …) | iPhone, Pixel, iPad, Galaxy | Opzioni di emulazione (dimensione della finestra, touch, mobile, user agent) |
| Report per chi non sviluppa | Sì: riuscito o fallito per browser e dispositivo, passaggi come frasi, screenshot e video | ? (risultati dei passaggi, screenshot, trace, una dashboard) | ? (report nel suo Studio; report HTML Allure) | ? (report HTML ed Extent) |
| Esportazione come codice Playwright | Sì: uno zip dall’app, o `allgreen export` | Sì: `.spec.ts`, o un progetto Playwright come zip | ? (genera codice Playwright; esportazione non dichiarata) | ? |
| Guidabile da un’IA (MCP) | Sì | Sì (server MCP locale) | ? (usa Playwright MCP per scrivere codice; nessun server MCP dichiarato) | Sì (server MCP) |
| Lingue dell’interfaccia | Inglese, francese, tedesco, spagnolo, italiano | ? | ? | ? |
| Licenza | MIT | Source-available (WrightTest Source-Available License v1.0) | Apache-2.0 | MIT |

</div>

Verificato il 2026-11-28, da queste fonti:

- WrightTest: [README](https://github.com/AlexFilippov-it/wrighttest) e [LICENSE](https://github.com/AlexFilippov-it/wrighttest/blob/main/LICENSE).
- Assuremind: [README del pacchetto npm](https://www.npmjs.com/package/assuremind) e [sito web](https://assuremind.in/).
- INGenious: [README](https://github.com/ing-bank/INGenious), [configurazione dei browser](https://ing-bank.github.io/ingenious-doc/browsertesting/config/), [report](https://ing-bank.github.io/ingenious-doc/hiddengems/playwrightreporting/), [server MCP](https://ing-bank.github.io/ingenious-doc/ai/mcpserver/).

I progetti cambiano in fretta. Se una riga non è più aggiornata, [faccelo sapere](/allgreen/it/help/faq/#segnalare-un-problema).

## Dove gli altri sono più avanti

- **Un server condiviso per un team**: WrightTest gira su un server con account utente e una dashboard. Allgreen gira sul computer di ciascuno; un team condivide i piani tramite la cartella del progetto (per esempio in Git).
- **Scrivere a partire da una frase**: Assuremind trasforma una descrizione in inglese semplice in un test con un modello di IA. In Allgreen scegli ogni passaggio, oppure [chiedi a un’IA collegata](/allgreen/it/ai/overview/) di scrivere il piano per te.
- **Più impostazioni di emulazione**: INGenious indica canali Chrome ed Edge e opzioni di emulazione come il touch e lo user agent. Anche Allgreen gira nel vero Chrome o Edge e imposta lingua, fuso orario, modalità scura e dimensioni dello schermo del computer (vedi [Condizioni simulate](/allgreen/it/reference/project-settings/#condizioni-simulate)), ma ha meno opzioni di emulazione e non sa ancora impostare la posizione (vedi [Copertura di Playwright](/allgreen/it/reference/playwright-coverage/)).

## I limiti di Allgreen, onestamente

- «Safari» vuol dire WebKit guidato da Playwright, non il vero Safari.
- «iPhone» vuol dire emulazione in un browser desktop (dimensione dello schermo, touch, user agent), non un vero telefono.
- Il registratore funziona in Chromium alla dimensione Computer, registra le azioni ma non le verifiche, e può perdere un’azione molto rapida subito dopo il caricamento di una pagina.
- Allgreen non copre ancora tutto ciò che Playwright sa fare: [Copertura di Playwright](/allgreen/it/reference/playwright-coverage/) elenca ciò che è coperto e ciò che viene dopo.
