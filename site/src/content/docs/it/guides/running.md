---
title: Esegui i tuoi piani
description: Scegli browser e dispositivi, esegui tutti i piani o uno solo, guarda un’esecuzione, ripeti un piano e leggi la cronologia delle esecuzioni.
sidebar:
  order: 9
---

Un’esecuzione fa girare i tuoi piani in browser veri, sul tuo computer, e ti dà un report in parole semplici.

## Browser e dispositivi

In **Impostazioni del progetto**, scegli:

- **Browser**: Chromium (il motore di Chrome ed Edge), Firefox e WebKit (il motore su cui è costruito Safari). Scegline almeno uno.
- **Dispositivi**: **Computer** (una finestra da computer) e qualsiasi telefono o tablet che Playwright conosce, come iPhone 15 o Pixel 7. Scegline almeno uno.

Ogni piano gira su **ogni browser con ogni dispositivo**. Tre browser e due dispositivi danno sei risultati per piano.

:::note
Telefoni e tablet sono **emulati**: Allgreen dà al browser le dimensioni dello schermo, il tocco e l’identità del telefono. È simile a un telefono vero, ma non lo è. Allo stesso modo, WebKit non è il vero Safari. Firefox non può emulare i telefoni: quei risultati mostrano **N/D**.
:::

## Esegui tutti i piani, o uno

- **Tutti:** nella pagina **Piani**, fai clic su **Esegui tutti**.
- **Uno solo:** nella pagina **Piani**, fai clic sul pulsante di esecuzione sulla sua riga. Oppure apri il piano e fai clic su **Esegui questo piano**.

Se il progetto ha un piano di accesso, gira sempre per primo, anche quando esegui un solo piano (vedi [Segreti e accesso](/allgreen/it/guides/secrets-and-sign-in/)).

Il report si apre e si aggiorna da solo mentre i piani girano. Puoi scegliere **Ferma l’esecuzione** in qualsiasi momento. Gira una sola esecuzione alla volta.

![Un report in cui ogni piano è riuscito](../../../../assets/screens/it/report-pass.png)

Il report ha una riga per piano e una colonna per browser e dispositivo. Ogni risultato dice **Riuscito**, **Non riuscito**, **Riuscito, instabile**, **Non eseguito** o **N/D**. Fai clic su un risultato non riuscito per vedere il passaggio non riuscito, uno screenshot della pagina in quel momento, il video del tentativo non riuscito e la traccia (per uno sviluppatore). Da lì puoi scegliere **Esegui di nuovo questo piano**, e dal report **Esegui di nuovo i piani non riusciti**.

Dalla riga di comando, `allgreen run` fa la stessa cosa: vedi il [riferimento della riga di comando](/allgreen/it/reference/cli/).

## Esegui in un altro modo…

Nell’editor del piano, **Esegui in un altro modo…** propone altri due modi di eseguire il piano aperto.

### Guardalo in una finestra del browser

Scegli **Guardalo in una finestra del browser**, poi un **Browser** e un **Dispositivo**. Il piano gira in una finestra che puoi vedere, al rallentatore, su quel solo browser e dispositivo, senza nuovi tentativi. Utile per capire cosa fa davvero un piano.

Attiva **Passo dopo passo** per fermarti prima di ogni passaggio. Il report mostra il passaggio che sta per partire; fai clic su **Continua** per eseguirlo, o su **Esegui tutto** per lasciar andare il resto. La finestra del browser ti aspetta per tutto il tempo che vuoi.

### Ripetilo

Scegli **Ripetilo** e **Quante volte** (da 2 a 10). Il piano gira quel numero di volte su ogni browser e dispositivo, senza nuovi tentativi, così vedi se riesce sempre o solo a volte.

## Impostazioni di esecuzione

In **Impostazioni del progetto**, sotto **Esecuzione**:

| Impostazione | Cosa fa | Predefinito |
| --- | --- | --- |
| **Nuovi tentativi dopo un errore** | Un piano che non riesce viene riprovato questo numero di volte (0, 1 o 2). Se un nuovo tentativo riesce, il piano conta come **Riuscito, instabile**. | 1 |
| **Pazienza (secondi)** | Quanto aspetta un passaggio un elemento o una verifica prima di non riuscire, da 1 a 60. | **Predefinita**: 10 secondi per un’azione, 5 per una verifica |
| **Fermati dopo questo numero di errori** | L’esecuzione si ferma quando questo numero di risultati (un piano su un browser e un dispositivo) non è riuscito. | Vuoto: l’esecuzione arriva fino alla fine |

:::tip
Aumenta la **Pazienza** se il tuo sito è lento, per esempio un server di test. Non aggiungere invece passaggi **Attendi un momento**: ogni passaggio aspetta già che la pagina sia pronta.
:::

## Risultati instabili

Un piano che non è riuscito una volta, poi è riuscito a un nuovo tentativo, mostra **Riuscito, instabile**. Funziona, ma non in modo affidabile. Il report li conta: «1 piano è riuscito solo al secondo tentativo».

Cause comuni:

- Il sito a volte è lento. Aumenta la **Pazienza**.
- Un passaggio agisce troppo presto, prima che la pagina sia pronta. Aggiungi prima di quel passaggio **Attendi che…** un elemento compaia.
- Un passaggio indica un elemento in modo troppo vago, e a volte ne prende un altro. Rendilo più preciso.

Per verificare una correzione, usa **Esegui in un altro modo…**, poi **Ripetilo**, 10 volte.

## Cronologia delle esecuzioni

La pagina **Esecuzioni** elenca tutte le esecuzioni, dalla più recente: **Tutto verde**, **Non riuscita**, **In corso** o **Interrotta** (un’esecuzione fermata prima della fine, per esempio perché Allgreen è stato chiuso). Fai clic su un’esecuzione per aprire il suo report.

Anche la pagina Piani mostra, per ogni piano, quando è riuscito o non è riuscito l’ultima volta.

Ogni esecuzione viene conservata con i suoi screenshot, video e file scaricati. Con la riga di comando, le esecuzioni sono conservate in `.allgreen/runs/` nella cartella del progetto: elimina le vecchie cartelle delle esecuzioni per liberare spazio. Vedi [dove sono conservati i file](/allgreen/it/help/faq/#dove-sono-conservati-i-miei-file).
