---
title: Capire un errore
description: Leggi un risultato non riuscito, trova cosa è andato storto e correggi il piano o segnala il bug.
sidebar:
  order: 2
---

Un piano non riuscito è una buona notizia una volta su due: ha trovato un bug. L’altra metà delle volte, il sito è cambiato e il piano deve seguirlo. Il report ti dà ciò che ti serve per capire quale dei due casi è.

## Apri il risultato non riuscito

Nella griglia del report, scegli una casella **Non riuscito**. Si apre il suo dettaglio.

![Il dettaglio di un piano non riuscito](../../../../assets/screens/it/report-fail.png)

Dall’alto in basso, vedi:

- **Il passaggio non riuscito**, come una frase: per esempio, Passaggio 3: Verificare che «Consegna gratuita» sia visibile.
- **Perché**, in una frase: per esempio, «Consegna gratuita» non è visibile nella pagina. Ogni frase è elencata in [Messaggi di errore](/allgreen/it/reference/failures/).
- **La pagina quando il passaggio non è riuscito**: uno screenshot della pagina in quel momento. Fai clic per vederlo più grande. Comincia da qui: la maggior parte degli errori salta all’occhio nell’immagine.
- **Video del tentativo non riuscito**: cosa ha fatto il browser, fino all’errore. Utile quando la pagina è cambiata in fretta (un messaggio comparso e poi sparito). **Scarica il video** ne conserva una copia.
- **Prime righe dell’errore**: il messaggio di Playwright stesso, per uno sviluppatore.
- **La traccia**: una registrazione completa dell’esecuzione. **Apri la traccia** la rivede passo dopo passo, con la pagina, i clic e la rete in ogni momento. **Scarica la traccia** la salva, per inviarla a uno sviluppatore.
- **Il file di rete**, se l’esecuzione ha registrato la rete (vedi [Opzioni di esecuzione](/allgreen/it/run/running/#registra-anche-la-rete)): **Scarica il file di rete** nella parte **File di rete** del report, da allegare a un ticket per uno sviluppatore.

Una casella che dice **Riuscito, instabile** non è riuscita una volta, poi è riuscita a un nuovo tentativo: vedi [risultati instabili](/allgreen/it/run/running/#risultati-instabili).

:::caution[La traccia contiene ciò che è stato digitato]
La traccia contiene tutto ciò che è stato digitato durante l’esecuzione, password comprese. Condividila solo con una persona di fiducia. Anche screenshot e video mostrano ciò che era sullo schermo: un campo password mostra dei puntini, ma un segreto digitato in un campo normale è leggibile.
:::

## Bug, o piano non aggiornato?

Guarda lo screenshot e chiediti: è sbagliato il sito, o è sbagliato il piano?

- **Il sito è sbagliato** (un pulsante mancante, un prezzo sbagliato, una pagina di errore): hai trovato un bug. Invia la frase del passaggio e lo screenshot a chi corregge il sito.
- **Il piano non è aggiornato** (un pulsante rinominato, una pagina spostata): correggi il passaggio. **Modifica il passaggio 3** (con il numero del passaggio) lo apre direttamente nell’editor.
- **La pagina non era ancora pronta** (lo screenshot mostra una rotellina di caricamento): aumenta la **Pazienza** nelle **Impostazioni del progetto**, o aggiungi prima un passaggio **Attendi che…**.

Poi eseguilo di nuovo: **Esegui di nuovo questo piano** dal dettaglio, o **Esegui di nuovo i piani non riusciti** in cima al report per eseguire ancora una volta ogni piano non riuscito.

## Gli errori più comuni

| Cosa dice il dettaglio | Cosa significa di solito | Cosa fare |
| --- | --- | --- |
| Nessun elemento corrisponde: controlla il suo testo o il suo tipo di elemento nella pagina. | Il testo è cambiato, è scritto in modo diverso, o l’elemento è di un altro tipo (un link, non un pulsante). | Confronta il passaggio con lo screenshot. Prova **Scegli nella pagina** per descriverlo [facendo clic su di esso](/allgreen/it/write/recording/#scegli-nella-pagina). Potrebbe anche essere in un [riquadro incorporato](/allgreen/it/write/elements/#dovè-riquadri-incorporati). |
| 3 elementi corrispondono: indica quale (la sua posizione, o la zona in cui si trova). | Diversi elementi vanno bene, e Allgreen non tira a indovinare. | Restringi: vedi [Quando più elementi corrispondono](/allgreen/it/write/elements/#quando-più-elementi-corrispondono). |
| «Ordine confermato» non è visibile nella pagina. | Una verifica non è riuscita: la pagina non è nello stato che ti aspettavi. | Se lo screenshot mostra la pagina giusta, il testo può essere diverso. Altrimenti, è probabilmente un bug. |
| L’aspetto è cambiato: il 4,2% della zona è diverso. | Una [verifica dell’aspetto](/allgreen/it/write/looks/) ha trovato una differenza con il suo riferimento. | Confronta le immagini. **Accetta il nuovo aspetto** se il cambiamento è voluto. |
| Il sito non è raggiungibile all’indirizzo https://…: controlla che sia attivo e che l’indirizzo sia giusto. | Il browser non è riuscito ad aprire il sito. | Avvia il sito, e controlla l’**Indirizzo del sito** nelle **Impostazioni del progetto**. |
| Il passaggio ha impiegato troppo tempo ed è stato interrotto. | Una pagina non ha mai finito di caricarsi, o il piano ha esaurito il tempo. | Controlla la velocità del sito. Aumenta la **Pazienza**. Evita lunghi passaggi **Attendi un momento**. |
| La pagina ha avuto un errore: «…». | **Passaggio non riuscito se la pagina ha un errore** è attivo, e il codice della pagina ha avuto un errore. | Mostralo a uno sviluppatore (vedi [Banner e imprevisti](/allgreen/it/run/surprises/)). |

[Messaggi di errore](/allgreen/it/reference/failures/) elenca ogni messaggio, con cosa fare.

## Quando un piano non riesce su un solo browser

Un piano può riuscire su Chromium e non riuscire su WebKit, o riuscire sul computer e non riuscire su un telefono. Confronta gli screenshot delle due caselle:

- Su un telefono, un menu è spesso nascosto dietro un pulsante «☰», e un pulsante può trovarsi più in basso nella pagina.
- Una differenza tra browser può essere un bug vero per chi usa quel browser.

Per vederlo succedere, usa **Opzioni di esecuzione…**, poi **Guardalo in una finestra del browser** su quel browser e dispositivo, con **Passo dopo passo** (vedi [Eseguire i tuoi piani](/allgreen/it/run/running/#guardalo-in-una-finestra-del-browser)).

:::note[Dietro le quinte]
Ogni tentativo non riuscito conserva lo [screenshot](https://playwright.dev/docs/api/class-testoptions#test-options-screenshot), il [video](https://playwright.dev/docs/api/class-testoptions#test-options-video) e la [traccia](https://playwright.dev/docs/api/class-testoptions#test-options-trace) dell’errore fatti da Playwright (vedi [Screenshots](https://playwright.dev/docs/screenshots), [Videos](https://playwright.dev/docs/videos)). **Apri la traccia** apre il [Trace Viewer](https://playwright.dev/docs/trace-viewer) di Playwright. Il passaggio non riuscito si trova dal [`test.step`](https://playwright.dev/docs/api/class-test#test-step) in cui è avvenuto, e «Riuscito, instabile» è lo stato flaky di Playwright dopo i [retries](https://playwright.dev/docs/test-retries).
:::
