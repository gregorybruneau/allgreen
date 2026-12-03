---
title: Condividere un rapporto
description: Salva il rapporto di un’esecuzione come PDF o pagina web, da inviare a un cliente o a un collega.
sidebar:
  order: 4
---

Un’esecuzione terminata può diventare un documento da inviare per e-mail: un PDF da stampare o leggere, o una pagina web che si apre in qualsiasi browser. Funziona anche per un’esecuzione fallita.

## Ottenere il rapporto

1. Apri l’esecuzione nella pagina **Esecuzioni**.
2. Fai clic su **Esporta il rapporto**.
3. Scegli il **Formato**: **PDF** (per stampare o inviare per e-mail) o **Pagina web** (un solo file che si apre in qualsiasi browser).
4. Nell’app desktop, fai clic su **Scegli una cartella…** per scegliere dove salvarlo, poi su **Esporta**. In un browser, fai clic su **Scarica**: il file arriva nei download del tuo browser.

Spunta **Dettagliare solo i piani non riusciti** per un rapporto più breve: ogni piano resta nel riepilogo con il suo risultato, e solo i piani non riusciti sono mostrati passaggio per passaggio.

Nell’app per il desktop, **Mostra nella sua cartella** apre poi la cartella con il tuo file.

:::note
Un PDF richiede Chromium. Se non è ancora installato, installalo dalla pagina **Browser**. Nel frattempo, esporta come pagina web.
:::

## Aggiungere uno screenshot a ogni passaggio

Per un rapporto da inviare, esegui i piani con uno screenshot a ogni passaggio. Nella pagina **Piani**, apri il menu accanto a **Esegui tutti** e scegli **Per un rapporto da inviare: uno screenshot a ogni passaggio**. Per un solo piano, usa **Esegui in un altro modo…** nell’editor dei piani. È un po’ più lento, perché dopo ogni passaggio viene fatto uno screenshot.

Dalla riga di comando, aggiungi `--every-step` a `allgreen run`. Anche un’IA può chiedere lo stesso.

## Che cosa contiene il rapporto

- Il titolo **Rapporto dei test** con il nome del progetto, la data dell’esecuzione e la sua durata.
- L’indirizzo del sito testato.
- Prima il verdetto: è passato tutto?
- I browser e i dispositivi, i totali e un indice.
- Ogni piano in una pagina tutta sua, con ogni passaggio e il suo esito su ogni browser e dispositivo (al massimo 4 per tabella, poi un’altra tabella).
- Per un errore, che cosa è successo in parole semplici, con lo screenshot.
- Gli screenshot fatti a ogni passaggio, piccoli e uno accanto all’altro.

I segreti non vengono mai scritti nel rapporto. Ma uno screenshot mostra ciò che la pagina mostrava: un segreto digitato in un campo normale (non in un campo password) vi si può leggere. Per una consegna a un cliente, vedi [Test di accettazione per un cliente](/allgreen/it/teams/client-acceptance/).

:::note
Anche un’esecuzione fatta con una versione precedente di Allgreen si può esportare, ma senza il dettaglio di ogni passaggio. Il rapporto lo dice.
:::

## Dalla riga di comando e con un’IA

- `allgreen report` scrive il rapporto dell’ultima esecuzione terminata nella cartella corrente. Aggiungi `--pdf` per un PDF, `--failures-only` per dettagliare solo i piani non riusciti. Vedi il [riferimento della riga di comando](/allgreen/it/reference/cli/#allgreen-report).
- Un’IA collegata ad Allgreen può usare `export_report`. Vedi [gli strumenti dell’IA](/allgreen/it/ai/tools/#export_report).
