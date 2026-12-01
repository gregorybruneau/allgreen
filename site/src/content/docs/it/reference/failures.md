---
title: Messaggi di errore
description: Ogni messaggio che un passaggio non riuscito può mostrare, cosa significa e cosa fare.
sidebar:
  order: 2
---

Quando un piano non riesce, il suo dettaglio indica il passaggio non riuscito e dice perché, con uno screenshot della pagina in quel momento. Ecco ogni messaggio, cosa significa e cosa fare.

![Il dettaglio di un piano non riuscito](../../../../assets/screens/it/report-fail.png)

Sotto **Prime righe dell’errore**, il dettaglio mostra anche il messaggio di Playwright, per uno sviluppatore.

## Trovare l’elemento

| Messaggio | Cosa significa | Cosa fare |
| --- | --- | --- |
| Nessun elemento corrisponde: controlla il suo testo o il suo tipo di elemento nella pagina. | Allgreen non ha trovato niente che corrisponda alla descrizione dell’elemento, entro il tempo di pazienza. | Confronta il passaggio con lo screenshot: il testo potrebbe essere scritto in modo diverso, o l’elemento potrebbe essere di un altro tipo (un link, non un pulsante). Prova **Scegli nella pagina** per descriverlo facendoci clic. Se l’elemento compare in ritardo, aumenta la **Pazienza** o aggiungi **Attendi che…**. |
| 3 elementi corrispondono: indica quale (la sua posizione, o la zona in cui si trova). | Diversi elementi corrispondono alla descrizione, e Allgreen non tira a indovinare. | Restringi: **Quale** (1 per il primo), **L’ultimo**, **Che contiene il testo**, o **Cerca solo dentro una zona**. |
| Il codice dell’elemento nella pagina non è valido: controllalo, o riconosci l’elemento in un altro modo. | L’elemento è riconosciuto da **Il suo codice nella pagina (avanzato)**, e quel codice non è scritto correttamente. | Correggilo, o scegli un altro modo in **Riconoscilo da**. |

## Verifiche

| Messaggio | Cosa significa |
| --- | --- |
| «Ordine confermato» non è visibile nella pagina. | La verifica **è visibile**: l’elemento non si vede. |
| «Errore» è ancora visibile nella pagina. | La verifica **non è visibile**: l’elemento si vede ancora. |
| L’indirizzo della pagina era /cart: non contiene /thanks. | La verifica dell’indirizzo della pagina non è riuscita. Il messaggio dice dove si trovava davvero il browser. |
| Il titolo della pagina era «Carrello»: non contiene «Cassa». | La verifica del titolo della pagina non è riuscita. |
| L’ultima finestra di dialogo diceva «Salvato»: non contiene «Sei sicuro». | La verifica della finestra di dialogo non è riuscita. |
| Non è comparsa nessuna finestra di dialogo, quindi nessuna diceva «Sei sicuro». | La verifica della finestra di dialogo se ne aspettava una, ma non ne è comparsa nessuna. |
| Il campo contiene «00185» invece di «00184». | La verifica **Verifica un campo**: il valore è diverso. |
| «Totale» mostra «40 €»: non contiene «42 €». | La verifica **contiene un testo**. |
| «Totale» mostra «40 €» invece di «42 €». | La stessa, con **Esattamente questo testo**. |
| «Totale» contiene ancora «42 €». | Il contrario di **contiene un testo**. |
| 2 elementi corrispondono a «Prodotto» invece di 3. | La verifica **quanti ce ne sono**. |
| Esattamente 3 elementi corrispondono a «Prodotto». | Il contrario di **quanti ce ne sono**. |
| «Home» ha l’attributo «href» con il valore «/it» invece di «/». | La verifica **ha un attributo**. |
| «Home» ha ancora l’attributo «href» con il valore «/». | Il contrario di **ha un attributo**. |
| «Paga» non è attivo. / «Paga» è ancora attivo. | **è attivo**, o il suo contrario. La stessa forma vale per disattivato, spuntato, modificabile, vuoto, nella pagina e sullo schermo senza scorrere. |
| «Email» non ha il focus. / «Email» ha ancora il focus. | **ha il focus**, o il suo contrario. |
| La verifica non è riuscita: la pagina non è nello stato atteso. | Una verifica non è riuscita, e Allgreen non ha saputo dire di più. |

**Cosa fare:** guarda lo screenshot. Se il sito è sbagliato, hai trovato un bug: il piano serve proprio a questo. Se il sito è giusto e il piano non è aggiornato, correggi il passaggio (fai clic su **Modifica il passaggio** sull’errore per aprirlo). Se la pagina semplicemente non era ancora pronta, aumenta la **Pazienza**.

## Ha lo stesso aspetto

| Messaggio | Cosa significa | Cosa fare |
| --- | --- | --- |
| L’aspetto è cambiato: il 4,2% della zona è diverso. | La pagina o l’elemento non ha lo stesso aspetto del suo riferimento. | Confronta **Riferimento**, **Ottenuto** e **Differenze**. Se il cambiamento è voluto, fai clic su **Accetta il nuovo aspetto**. Se no, è un bug. Se l’ha causato una piccola parte in movimento, aggiungi una **Zona da ignorare**, o rendi **Quanto rigoroso** più tollerante. |
| La pagina continuava a cambiare: aggiungi le zone che cambiano alle zone da ignorare. | Allgreen non è riuscito a ottenere due immagini identiche di fila: qualcosa si muove (un’animazione, un carosello, un orologio). | Aggiungi le parti in movimento come **Zone da ignorare**. |
| Le dimensioni non sono più le stesse: 1440×1200 invece di 1440×900. | L’immagine ha dimensioni diverse dal riferimento, per esempio perché la pagina si è allungata. | Se è previsto, accetta il nuovo aspetto. |

## Schede, download e la pagina

| Messaggio | Cosa significa | Cosa fare |
| --- | --- | --- |
| Il clic non ha aperto una nuova scheda. | Il clic è impostato su **Apre una nuova scheda**, ma non se n’è aperta nessuna. | Controlla che il link apra davvero una nuova scheda, o imposta **Cosa fa il clic** su **Nient’altro**. |
| Il clic non ha scaricato nessun file. | Il clic è impostato su **Scarica un file**, ma non è stato scaricato niente. | Controlla l’elemento, o l’impostazione del clic. |
| Il file scaricato si chiama «report.csv», senza «.pdf» nel nome. | È stato scaricato un file, ma il suo nome non contiene ciò che hai chiesto. | Correggi **Il suo nome contiene**, o segnala il file sbagliato. |
| La pagina ha avuto un errore: «…». | **Passaggio non riuscito se la pagina ha un errore** è attivo, e il codice della pagina ha avuto un errore durante questo passaggio. | Mostra il messaggio a uno sviluppatore. Se l’errore è innocuo, disattiva l’impostazione (vedi [Banner e imprevisti](/allgreen/it/run/surprises/)). |

## Il sito e il tempo

| Messaggio | Cosa significa | Cosa fare |
| --- | --- | --- |
| Il sito non è raggiungibile all’indirizzo https://…: controlla che sia attivo e che l’indirizzo sia giusto. | Il browser non è riuscito ad aprire il sito. | Controlla che il sito sia attivo e che l’**Indirizzo del sito** nelle Impostazioni del progetto sia giusto. Un server di prova sul tuo computer va avviato prima dell’esecuzione. |
| Microsoft Edge non è installato su questo computer: installalo, oppure scegli Chromium nelle impostazioni del progetto. | **I piani Chromium girano in** è impostato su Google Chrome o Microsoft Edge, e quel browser non è installato su questo computer. | Installalo, oppure rimetti **I piani Chromium girano in** su **Chromium (scaricato da Allgreen)** nelle Impostazioni del progetto (vedi [Browser e dispositivi](/allgreen/it/reference/project-settings/#browser-e-dispositivi)). |
| Il passaggio ha impiegato troppo tempo ed è stato interrotto. | Il passaggio, o l’intero piano, ha esaurito il tempo (per esempio una pagina che non finiva mai di caricarsi). | Controlla la velocità del sito. Aumenta la **Pazienza**. Evita i passaggi **Attendi un momento** lunghi. |
| L’elemento era ancora visibile allo scadere del tempo. | Un passaggio **Attendi che…** ha aspettato che un elemento scomparisse, e non è successo nel tempo previsto. | Dagli più secondi, o controlla perché resta. |
| Il passaggio non è riuscito per un errore imprevisto (dettagli qui sotto). | Qualcosa che Allgreen non riconosce è andato storto. | Leggi **Prime righe dell’errore**, o chiedi a uno sviluppatore. Se continua a succedere, [segnalalo](/allgreen/it/help/faq/#segnalare-un-problema). |

## Quando il passaggio non ha nome

«Non è stato possibile individuare il passaggio non riuscito.» significa che il piano non è riuscito fuori dai suoi passaggi, per esempio durante l’avvio del browser. Guarda **Prime righe dell’errore**.

Se il piano è cambiato dopo l’esecuzione, il dettaglio dice che il passaggio «non c’è più». Esegui di nuovo il piano per vedere il risultato attuale.
