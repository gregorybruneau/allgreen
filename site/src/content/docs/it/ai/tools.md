---
title: Gli strumenti dell’IA
description: Ogni strumento che Allgreen dà a un’app di IA, cosa fa e di cosa ha bisogno.
sidebar:
  order: 5
---

Un’IA collegata ad Allgreen lavora tramite degli **strumenti**: ognuno fa una sola cosa. Questa pagina li elenca tutti, così sai esattamente cosa l’IA può fare e cosa no.

L’app desktop dà 13 strumenti; la riga di comando (`allgreen mcp`) ne dà 9.

:::note
Nessuno strumento elimina un piano o un progetto, cambia le impostazioni del progetto, legge o imposta il valore di un segreto, né installa i browser. Per queste cose, l’IA te lo chiede.
:::

| Strumento | App desktop | Riga di comando |
| --- | --- | --- |
| [`list_projects`](#list_projects) | Sì | Sì |
| [`create_project`](#create_project) | Sì | No |
| [`add_project`](#add_project) | Sì | No |
| [`list_plans`](#list_plans) | Sì | Sì |
| [`read_plan`](#read_plan) | Sì | Sì |
| [`save_plan`](#save_plan) | Sì | Sì |
| [`run_plans`](#run_plans) | Sì | Sì |
| [`stop_run`](#stop_run) | Sì | No |
| [`get_run`](#get_run) | Sì | Sì |
| [`list_runs`](#list_runs) | Sì | Sì |
| [`get_image`](#get_image) | Sì | Sì |
| [`export_report`](#export_report) | Sì | Sì |
| [`show_in_app`](#show_in_app) | Sì | No |

## Scegliere il progetto

Ogni strumento che lavora su un progetto accetta un **progetto** facoltativo: la cartella del progetto, come la dà `list_projects`. L’IA può ometterlo quando c’è un solo progetto. Una cartella che non è uno dei progetti consentiti viene rifiutata, e il rifiuto non ripete il percorso della cartella.

## Progetti

### `list_projects`

Elenca i progetti che l’IA può usare: la cartella di ognuno (a partire da `~`, la tua cartella personale, se è lì dentro), il nome e l’indirizzo del sito. Nell’app desktop, dice anche quale progetto mostra ora la finestra.

- **Ha bisogno di:** niente. Dalla riga di comando, può accettare un **progetto** per elencare solo quello.

### `create_project`

*Solo app desktop.* Crea un progetto Allgreen in una cartella, con un primo piano di esempio, e lo aggiunge all’elenco dell’app. La cartella viene creata se non esiste; lo strumento viene rifiutato se la cartella contiene già un progetto. La finestra resta dov’è. Una cartella fuori dalla tua cartella personale, o dentro una cartella nascosta (il cui nome inizia con un punto, come `.ssh`), viene rifiutata con `outsideHome`: l’IA deve allora chiederti di aprire quella cartella nell’app.

- **Ha bisogno di:** la cartella del **progetto** (un percorso completo, o che inizia con `~`; solo nella tua cartella personale, fuori dalle cartelle nascoste), il **nome** del progetto, e l’**indirizzo del sito** da testare (per esempio `https://example.com`).
- **Facoltativo:** la **lingua** del piano di esempio.

### `add_project`

*Solo app desktop.* Aggiunge all’elenco dell’app una cartella che contiene già un progetto Allgreen. Come per `create_project`, una cartella fuori dalla tua cartella personale o dentro una cartella nascosta viene rifiutata con `outsideHome`.

- **Ha bisogno di:** la cartella del **progetto** (un percorso completo, o che inizia con `~`; solo nella tua cartella personale, fuori dalle cartelle nascoste).

## Piani

### `list_plans`

Descrive un progetto: l’indirizzo del sito, i browser, i dispositivi e il piano di accesso; i suoi piani (nome del file, nome, numero di passaggi, e perché un file di piano non è valido, se ce n’è uno); e i suoi segreti: ogni nome, e se ha un valore. I valori dei segreti non vengono mai mostrati.

- **Ha bisogno di:** solo il progetto.

### `read_plan`

Legge un piano: i suoi passaggi, un timbro di versione, e ogni passaggio come una frase in inglese.

- **Ha bisogno di:** lo **slug** del piano (il suo nome di file, da `list_plans`).

### `save_plan`

Crea un piano, o ne sostituisce uno con una sua nuova versione.

- **Per creare un piano:** l’IA dà un nuovo **slug** e il **piano**. Viene rifiutato se un piano ha già quello slug.
- **Per modificare un piano:** l’IA dà anche la **versione** che ha letto. Viene rifiutato se il piano è cambiato da allora, per esempio perché l’hai modificato tu nel frattempo. L’IA allora rilegge il piano e rifà la sua modifica, così le tue modifiche non vanno mai perse.

Il piano viene controllato come uno che scrivi nell’editor. Un segreto si scrive `{{NAME}}` in un passaggio, mai in chiaro. Nell’app desktop, la finestra che mostra il progetto si ricarica.

## Esecuzioni

### `run_plans`

Avvia un’esecuzione in sottofondo e risponde subito con l’id dell’esecuzione. L’IA poi la segue con `get_run`.

- **Facoltativo:** i **piani** da eseguire, per slug. Senza, vengono eseguiti tutti i piani. Il piano di accesso del progetto viene sempre eseguito anche lui.
- **Facoltativo:** **everyStep**, per fare uno screenshot dopo ogni passaggio, per un rapporto da inviare. Più lento.
- **Facoltativo:** **film**, con **pointer** vero o falso, per filmare ogni piano eseguito come da una persona (scorrimento morbido, un mouse che si muove, digitazione lettera per lettera, una pausa dopo ogni passaggio), anche quelli superati. Più lento. Non con **everyStep**.
- **Facoltativo:** **har**, per conservare la rete di ogni piano in un file `.har`, anche dei piani riusciti (un piano che non riesce la conserva sempre), per confrontare. Funziona con **film** ed **everyStep**.

Ogni piano viene eseguito su ogni browser e dispositivo del progetto. Una sola esecuzione alla volta per progetto: mentre una è in corso, una nuova viene rifiutata. Un’esecuzione non parte quando un segreto non ha valore, manca un browser o manca un file da caricare; all’IA viene allora detto cosa chiederti, come impostare il segreto nella pagina **Segreti**.

### `stop_run`

*Solo app desktop.* Ferma un’esecuzione in corso. Finisce come interrotta.

- **Ha bisogno di:** l’**id dell’esecuzione**.

### `get_run`

Dà lo stato di un’esecuzione: ancora in corso (con i secondi da quando è partita), non partita (e perché), interrotta, o finita. Quando è finita: il riepilogo, e per ogni piano su ogni browser e dispositivo, il suo risultato, i suoi screenshot e, se non è riuscito, il passaggio non riuscito e perché. Vengono dati anche i percorsi dello screenshot, del video e della traccia dell’errore. Un risultato non riuscito dà anche la posizione del suo file di rete (ogni risultato, con **har**): l’IA non lo legge mai, è per te, da allegare a un ticket.

- **Ha bisogno di:** l’**id dell’esecuzione**.

### `list_runs`

Elenca le 20 esecuzioni più recenti, dalla più recente: il loro id, l’ora di avvio, lo stato e il riepilogo.

- **Ha bisogno di:** solo il progetto.

### `get_image`

Dà all’IA uno screenshot di un’esecuzione finita, come un’immagine che può guardare: uno screenshot fatto da un passaggio «Fai uno screenshot» o dopo ogni passaggio, o lo screenshot di un errore.

- **Ha bisogno di:** l’**id dell’esecuzione** e il **percorso** dello screenshot, come l’ha dato `get_run`.

Si possono leggere solo gli screenshot indicati dal report. Video e tracce non vengono dati all’IA: ti dice dove sono, perché tu li apra.

### `export_report`

Scrive il rapporto di un’esecuzione terminata, come pagina web o come PDF, e dà il suo percorso. Il rapporto viene scritto nella cartella dell’esecuzione, e il suo contenuto non viene dato all’IA: sei tu ad aprire il file.

- **Serve:** l’**id dell’esecuzione** e il **formato**: `html` o `pdf`. Un PDF richiede che Chromium sia installato.
- **Facoltativo:** **failuresOnly**, per mostrare passaggio per passaggio solo i piani non riusciti. Gli altri restano nel riepilogo, con il loro risultato.

I segreti non compaiono mai nel rapporto. Vedi [Condividere un rapporto](/allgreen/it/run/share-a-report/).

## La finestra dell’app

### `show_in_app`

*Solo app desktop.* Ti mostra un progetto nella finestra di Allgreen e porta la finestra in primo piano: i piani del progetto, un piano, o il report di un’esecuzione.

- **Facoltativo:** lo slug di un **piano**, o l’**id di un’esecuzione** (non entrambi). Senza nessuno dei due, mostra i piani del progetto.

Risponde appena la finestra ha agito. Se sei su una pagina con modifiche non salvate o con un’esecuzione in corso, la finestra resta dov’è, e all’IA viene detto di dirti invece dove trovare la pagina.
