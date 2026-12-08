---
title: Eseguire e leggere il report
description: Esegui un piano o tutti, poi leggi i risultati e capisci un errore.
sidebar:
  order: 5
---

Quando esegui un piano, Allgreen apre browser veri sul tuo computer e fa ogni passaggio, su ogni browser e dispositivo del progetto. Poi mostra un report in parole semplici.

## Esegui i tuoi piani

- **Un piano**: nell’editor, scegli **Esegui questo piano**. Oppure, nella pagina **Piani**, usa il pulsante di esecuzione sulla riga del piano.
- **Tutti i piani**: nella pagina **Piani**, scegli **Esegui tutti**.

Il report si apre subito e si aggiorna da solo mentre i piani vengono eseguiti. Per fermarti prima, scegli **Ferma l’esecuzione**.

:::note
Se il progetto ha un piano di accesso, viene sempre eseguito per primo, così gli altri piani partono con l’accesso già fatto.
:::

Per guardare un piano in una finestra del browser, ripeterlo, fare uno screenshot a ogni passaggio o filmare ogni piano eseguito come da una persona, vedi [Opzioni di esecuzione](/allgreen/it/run/running/#opzioni-di-esecuzione).

## I risultati

![Un report tutto verde](../../../../assets/screens/it/report-pass.png)

In alto, il report riassume:

- **Tutto verde**: ogni piano è riuscito su ogni browser e dispositivo.
- Altrimenti, quanti piani non sono riusciti, o non sono stati eseguiti.

Sotto, la griglia ha una riga per piano e una colonna per browser e dispositivo (per esempio Chromium · Computer, WebKit · iPhone 15). Ogni casella mostra uno stato:

| Stato | Cosa significa |
| --- | --- |
| **Riuscito** | Ogni passaggio ha funzionato. |
| **Non riuscito** | Un passaggio non ha funzionato. Apri la casella per vedere perché. |
| **Riuscito, instabile** | Non è riuscito una volta, poi è riuscito a un nuovo tentativo. Funziona, ma non in modo affidabile. |
| **Non eseguito** | Il piano non è stato eseguito, per esempio perché l’esecuzione è stata fermata, o il piano di accesso non è riuscito. |
| **N/D** | Non si applica: Firefox non emula i telefoni. |

:::tip[Piani instabili]
«Riuscito, instabile» spesso significa che il sito era lento, o che un passaggio indica un elemento in modo troppo vago. Esegui il piano con **Ripetilo** per vedere quanto spesso non riesce.
:::

Ogni esecuzione viene conservata. Apri **Esecuzioni** nel menu per vedere le esecuzioni passate, dalla più recente, con lo spazio occupato da ciascuna.

## Capire un errore

Scegli una casella **Non riuscito** nella griglia. Si apre il suo dettaglio.

![Un’esecuzione non riuscita con la sua spiegazione](../../../../assets/screens/it/report-fail.png)

Indica **il passaggio che non è riuscito**, come una frase, e dice **perché**, in una frase. Mostra anche uno screenshot della pagina in quel momento, un video del tentativo non riuscito e la traccia. Da lì, **Modifica il passaggio 3** ti porta dritto al passaggio nell’editor, e **Esegui di nuovo questo piano** lo esegue ancora una volta.

[Capire un errore](/allgreen/it/run/understand-a-failure/) spiega ogni parte, e cosa fare per gli errori più comuni.

## Gli screenshot nel report

Un passaggio **Fai uno screenshot** scatta un’immagine della pagina in quel punto del piano. Il report li mostra sotto **Screenshot e file scaricati**, raggruppati per piano, con un’immagine per ogni browser e dispositivo. Affiancati, rendono facile notare una pagina che ha un aspetto sbagliato su uno di essi.

Clicca su uno screenshot per vederlo intero, anche uno screenshot di telefono molto alto; **Ingrandisci** e **Rimpicciolisci** permettono di guardare da vicino, **Vedi tutto** torna all’immagine intera.

Anche i file che un piano scarica (con un clic che **Scarica un file**) sono elencati lì, e conservati nella cartella dell’esecuzione.

## Quando un’esecuzione non può partire

Allgreen ti dice perché, in parole semplici, con un link per risolvere. Per esempio:

- Un segreto non ha ancora un valore: assegnagliene uno nella pagina **Segreti**.
- Manca un browser: scaricalo dalla pagina **Browser** (o esegui `npx allgreen install-browsers`).
- Il sito non è raggiungibile: verifica che sia attivo, e controlla l’**Indirizzo del sito** in **Impostazioni del progetto**.
