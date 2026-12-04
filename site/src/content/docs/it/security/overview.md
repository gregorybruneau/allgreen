---
title: Sicurezza e privacy in breve
description: Cosa Allgreen tiene sul tuo computer, cosa ne esce e quando. Nessun account, nessun tracciamento.
sidebar:
  order: 1
---

Allgreen lavora sul tuo computer. Non c’è nessun account Allgreen, nessun server Allgreen e nessun cloud. I tuoi piani, i tuoi segreti e i tuoi report restano con te.

## Cosa resta sul tuo computer

- **I tuoi piani e le impostazioni del progetto:** file nella cartella `allgreen/` del tuo progetto.
- **I tuoi segreti:** nel portachiavi del tuo computer con l’app desktop, o in un file privato del tuo progetto con la riga di comando. Vedi [Segreti](/allgreen/it/security/secrets/).
- **Le tue esecuzioni:** report, screenshot, video e tracce. Con l’app desktop, sono conservate nella cartella dei dati dell’app; con la riga di comando, in `.allgreen/runs/` nella cartella del tuo progetto.
- **L’app stessa:** la sua finestra parla solo con il suo server locale, sul tuo computer. Vedi [Il server locale](/allgreen/it/security/local-server/).

## Cosa esce dal tuo computer, e quando

Solo quattro cose raggiungono internet, e solo quando le usi:

1. **Il sito che testi.** Quando un piano viene eseguito, o quando registri nel browser, un browser vero visita il tuo sito, come faresti tu. Carica anche tutto ciò che il tuo sito carica da altrove (caratteri, mappe, moduli di pagamento…).
2. **I download dei browser.** Quando installi i browser (la pagina **Browser** nell’app, o `allgreen install-browsers`), Playwright scarica Chromium, Firefox, WebKit e lo strumento che registra i video. Con la riga di comando, `npx allgreen` scarica anche Allgreen da npm.
3. **L’IA, se ne colleghi una.** Ciò che l’IA legge (piani, risultati, screenshot) va al suo fornitore. Non ci va niente se non colleghi un’IA. Vedi [Cosa vede l’IA](/allgreen/it/ai/what-the-ai-sees/).
4. **La ricerca di una nuova versione, nell’app desktop.** All’apertura, l’app chiede a GitHub qual è l’ultima versione di Allgreen, e ti avvisa se è più recente della tua. Non invia niente su di te né sui tuoi progetti.

Un link su cui fai clic in Allgreen, per esempio verso questa documentazione, si apre nel tuo browser abituale.

## Nessun tracciamento

:::note
Allgreen non ha telemetria, né statistiche, né segnalazione automatica dei crash. A parte la ricerca di una nuova versione da parte dell’app desktop all’apertura, non chiede niente a nessuno. Le icone e l’interfaccia dell’app fanno parte dell’app: non si scarica niente per mostrare una pagina.
:::

## I confini di fiducia

- **Il server locale** risponde solo alle pagine dell’app, su questo computer. Vedi [Il server locale](/allgreen/it/security/local-server/).
- **I segreti** non compaiono mai in piani, report o messaggi. Vedi [Segreti](/allgreen/it/security/secrets/).
- **L’IA** raggiunge solo i progetti che le hai dato, e non legge mai il valore di un segreto. Vedi [Cosa vede l’IA](/allgreen/it/ai/what-the-ai-sees/).

Hai trovato un problema? Vedi [Segnalare un problema di sicurezza](/allgreen/it/security/report-a-problem/).
