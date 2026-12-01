---
title: Esegui e leggi il report
description: Esegui un piano o tutti, poi leggi i risultati e capisci perché qualcosa non è riuscito.
sidebar:
  order: 4
---

Quando esegui un piano, Allgreen apre browser veri sul tuo computer e fa ogni passaggio, su ogni browser e dispositivo del progetto. Poi mostra un report in parole semplici.

## Esegui i tuoi piani

- **Un piano**: nell’editor, scegli **Esegui questo piano**. Oppure, nella pagina **Piani**, usa il pulsante di esecuzione sulla riga del piano.
- **Tutti i piani**: nella pagina **Piani**, scegli **Esegui tutti**.

Il report si apre subito e si aggiorna da solo mentre i piani girano. Per fermarti prima, scegli **Ferma l’esecuzione**.

:::note
Se il progetto ha un piano di accesso, gira sempre per primo, così gli altri piani partono con l’accesso già fatto.
:::

### Esegui in un altro modo

Nell’editor, **Esegui in un altro modo…** propone altri due modi di eseguire un piano:

- **Ripetilo**, da 2 a 10 volte: per vedere se riesce sempre, o solo a volte.
- **Guardalo in una finestra del browser**: su un browser e un dispositivo, al rallentatore, così vedi cosa succede. Spunta **Passo dopo passo** perché si fermi prima di ogni passaggio finché non scegli **Continua** (o **Esegui tutto**).

## I risultati

![Un report tutto verde](../../../../assets/screens/it/report-pass.png)

In alto, il report riassume:

- **Tutto verde**: ogni piano è riuscito su ogni browser e dispositivo.
- Altrimenti, quanti piani non sono riusciti, o non sono stati eseguiti.

Sotto, la griglia ha una riga per piano e una colonna per browser e dispositivo (per esempio Chromium · Computer, WebKit · iPhone 15). Ogni casella mostra uno stato:

| Stato | Cosa vuol dire |
| --- | --- |
| **Riuscito** | Ogni passaggio ha funzionato. |
| **Non riuscito** | Un passaggio non ha funzionato. Apri la casella per vedere perché. |
| **Riuscito, instabile** | Non è riuscito una volta, poi è riuscito a un nuovo tentativo. Funziona, ma non in modo affidabile. |
| **Non eseguito** | Il piano non è stato eseguito, per esempio perché l’esecuzione è stata fermata, o il piano di accesso non è riuscito. |
| **N/D** | Non disponibile: Firefox non emula i telefoni. |

:::tip[Piani instabili]
«Riuscito, instabile» spesso vuol dire che il sito era lento, o che un passaggio indica un elemento in modo troppo vago. Esegui il piano con **Ripetilo** per vedere quanto spesso non riesce.
:::

Ogni esecuzione viene conservata. Apri **Esecuzioni** nel menu per vedere quelle passate, dalla più recente.

## Capire perché non è riuscito

Scegli una casella **Non riuscito** nella griglia. Si apre il suo dettaglio.

![Un’esecuzione non riuscita con la sua spiegazione](../../../../assets/screens/it/report-fail.png)

Vedi:

- **Il passaggio non riuscito**, come frase: per esempio, Passaggio 3: Verificare che «Consegna gratuita» sia visibile.
- **Il perché**, in una frase: per esempio, «Consegna gratuita» non è visibile nella pagina. Oppure: Nessun elemento corrisponde: controlla il suo testo o il suo tipo di elemento nella pagina.
- **La pagina quando il passaggio non è riuscito**: uno screenshot della pagina in quel momento. Fai clic per vederlo più grande.
- **Video del tentativo non riuscito**: cosa ha fatto il browser, fino all’errore.
- **La traccia**: una registrazione completa dell’esecuzione, per uno sviluppatore. **Apri la traccia** per rivederla passaggio per passaggio, o **Scarica la traccia** per inviarla.

Da lì, **Modifica il passaggio 3** ti porta dritto al passaggio nell’editor, e **Esegui di nuovo questo piano** lo esegue ancora una volta. Per eseguire di nuovo tutti i piani non riusciti, usa **Esegui di nuovo i piani non riusciti** in cima al report.

:::caution[La traccia contiene quello che è stato digitato]
La traccia contiene tutto ciò che è stato digitato durante l’esecuzione, password comprese. Condividila solo con una persona di fiducia. Anche gli screenshot e i video mostrano quello che c’era sullo schermo: un campo password mostra dei pallini, ma un segreto digitato in un campo normale si può leggere.
:::

## Gli screenshot nel report

Un passaggio **Fai uno screenshot** scatta un’immagine della pagina in quel punto del piano. Il report le mostra sotto **Screenshot e file scaricati**, raggruppate per piano, con un’immagine per ogni browser e dispositivo. Una accanto all’altra, rendono facile notare una pagina che ha un aspetto sbagliato su uno di loro.

Anche i file che un piano scarica (con un clic che **Scarica un file**) sono elencati lì, e conservati nella cartella dell’esecuzione.

## Quando un’esecuzione non può partire

Allgreen ti dice perché, in parole semplici, con un link per risolvere. Per esempio:

- Un segreto non ha ancora un valore: dagliene uno nella pagina **Segreti**.
- Manca un browser: scaricalo dalla pagina **Browser** (o esegui `npx allgreen install-browsers`).
- Il sito non è raggiungibile: controlla che sia attivo, e controlla l’**Indirizzo del sito** in **Impostazioni del progetto**.
