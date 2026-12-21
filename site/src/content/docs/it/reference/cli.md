---
title: Riga di comando
description: Ogni comando e ogni opzione di allgreen.
sidebar:
  order: 3
---

Allgreen funziona anche da un terminale, con Node 22.18 o successivo. Esegui i comandi nella cartella del tuo progetto, quella che contiene (o conterrà) `allgreen/`. Ognuno inizia con `npx allgreen`; qui sotto è abbreviato in `allgreen`.

`allgreen --help` elenca i comandi, `allgreen <command> --help` le opzioni di uno di essi, e `allgreen --version` mostra la versione.

## `allgreen ui`

```sh
allgreen ui [--port <n>] [--no-open]
```

Avvia l’editor e lo apre nel tuo browser. È il comando predefinito: `allgreen` da solo fa la stessa cosa. Se la cartella non ha ancora un progetto, l’editor ti propone di crearne uno.

| Opzione | Cosa fa |
| --- | --- |
| `--port <n>` | La porta da usare. Senza, Allgreen usa la 4747, o un’altra porta libera se quella è occupata. |
| `--no-open` | Non apre il browser. Apri tu l’indirizzo mostrato. |

L’indirizzo mostrato contiene una chiave: l’editor risponde solo a quella pagina, su questo computer. `Ctrl-C` lo ferma.

## `allgreen demo`

```sh
allgreen demo [--no-open]
```

La prova di un minuto. Copia un progetto dimostrativo in una cartella temporanea, avvia un piccolo negozio dimostrativo sul tuo computer e ci apre sopra l’editor. Mostra entrambi gli indirizzi. `Ctrl-C` ferma tutto ed elimina la copia.

| Opzione | Cosa fa |
| --- | --- |
| `--no-open` | Non apre il browser. |

## `allgreen init`

```sh
allgreen init [--name <name>] [--url <url>]
```

Crea `allgreen/` nella cartella corrente, con le impostazioni del progetto, un piano di esempio che verifica che la home page mostri un titolo, e un file dei segreti vuoto. Si rifiuta se la cartella ha già un progetto.

| Opzione | Cosa fa | Predefinito |
| --- | --- | --- |
| `--name <name>` | Il nome del progetto. | Il nome della cartella |
| `--url <url>` | L’indirizzo del sito. | `http://localhost:3000` |

## `allgreen run`

```sh
allgreen run [plans...] [--every-step | --film [--no-pointer]] [--har] [--lang <language>]
```

Esegue tutti i piani, o solo quelli che indichi, su ogni browser e dispositivo del progetto, poi mostra un riepilogo. Indica i piani con il nome del loro file senza `.json`, per esempio `allgreen run checkout add-to-cart`. Il piano di accesso viene sempre eseguito anche lui, per primo.

Durante l’esecuzione, ogni passaggio e ogni risultato vengono mostrati man mano, sull’output degli errori: il riepilogo resta da solo sull’output standard.

| Opzione | Cosa fa | Predefinito |
| --- | --- | --- |
| `--lang <language>` | La lingua delle frasi dei passaggi e dei messaggi di errore: `en`, `fr`, `de`, `es` o `it`. | `en` |
| `--every-step` | Fa uno screenshot dopo ogni passaggio, conservato nell’esecuzione e nel suo rapporto. Più lento. | Disattivato |
| `--film` | Filma ogni piano su ogni browser e dispositivo, eseguito come da una persona (scorrimento morbido, un mouse che si muove, digitazione lettera per lettera, una pausa dopo ogni passaggio). I video sono nell’esecuzione e nel suo rapporto nell’app. Più lento. Non con `--every-step`. | Disattivato |
| `--no-pointer` | Con `--film`: nessun puntatore disegnato nei video. | Puntatore mostrato |
| `--har` | Conserva la rete di ogni piano in un file `.har`, anche dei piani riusciti: un piano che non riesce la conserva sempre. Può contenere ciò che è stato digitato, password comprese. Funziona con `--every-step` e `--film`. | Solo i piani non riusciti |

Codici di uscita:

| Codice di uscita | Significato |
| --- | --- |
| `0` | Ogni piano è riuscito. |
| `1` | Un piano non è riuscito, o non è stato possibile eseguirlo (per esempio dopo un accesso non riuscito). |
| `2` | Un problema con il progetto, un segreto o i browser: non è stato possibile eseguire niente. |

Ogni esecuzione viene conservata in `.allgreen/runs/` nella cartella del tuo progetto, con i suoi screenshot e video. Elimina le cartelle delle vecchie esecuzioni per liberare spazio.

## `allgreen report`

```sh
allgreen report [run-id] [--pdf] [--out <dir>] [--failures-only] [--lang <language>]
```

Scrive il rapporto di un’esecuzione come pagina web, o come PDF con `--pdf`, e mostra il percorso del file. Senza id dell’esecuzione, prende l’ultima esecuzione terminata. Vedi [Condividere un rapporto](/allgreen/it/run/share-a-report/).

| Opzione | Cosa fa | Predefinito |
| --- | --- | --- |
| `--pdf` | Scrive un PDF invece di una pagina web. Serve Chromium: vedi `allgreen install-browsers`. | Una pagina web |
| `--out <dir>` | La cartella in cui scrivere il rapporto. | La cartella corrente |
| `--failures-only` | Mostra passaggio per passaggio solo i piani non riusciti. Gli altri restano nel riepilogo, con il loro risultato. | Tutti i piani |
| `--lang <language>` | La lingua del rapporto: `en`, `fr`, `de`, `es` o `it`. | `en` |

Per un rapporto con uno screenshot a ogni passaggio, esegui prima i piani con `--every-step`.

## `allgreen export`

```sh
allgreen export <outDir> [plans...] [--lang <language>]
```

Scrive i piani come un progetto Playwright standard nella cartella `<outDir>`, che deve essere nuova o vuota. Senza nomi di piani, vengono esportati tutti; il piano di accesso sempre. Vedi [Esportare per l’integrazione continua](/allgreen/it/teams/export-ci/).

| Opzione | Cosa fa | Predefinito |
| --- | --- | --- |
| `--lang <language>` | La lingua dei nomi dei passaggi nei test: `en`, `fr`, `de`, `es` o `it`. | `en` |

## `allgreen install-browsers`

```sh
allgreen install-browsers
```

Scarica Chromium, Firefox e WebKit per Allgreen, e il programma ffmpeg che registra i video (dei tentativi non riusciti, e di ogni piano di un’esecuzione filmata). Eseguilo una volta prima della tua prima esecuzione.

Su Linux, non installa le librerie di sistema di cui i browser hanno bisogno. Per quelle esegui `npx playwright install-deps` (potrebbe chiederti la password di amministratore).

L’app desktop lo fa per te, nella sua schermata **Browser**.

## `allgreen mcp`

```sh
allgreen mcp [--project <dir>]...
allgreen mcp --app --data-dir <dir>
```

Permette a un’app di IA di usare Allgreen tramite MCP. Non lo esegui tu: lo avvia la tua app di IA. Vedi [Collega un’IA](/allgreen/it/ai/overview/).

| Opzione | Cosa fa |
| --- | --- |
| `--project <dir>` | Una cartella di progetto che l’IA può usare. Ripetila per indicarne diverse. Senza, l’unico progetto è la cartella corrente. |
| `--app` | Lavora invece sui progetti dell’app desktop aperta. Richiede `--data-dir`, e nessun `--project`. |
| `--data-dir <dir>` | La cartella dei dati dell’app desktop. La pagina **Collega un’IA** dell’app ti dà il comando completo, già compilato. |

## Comando nascosto

`allgreen app` è il modo in cui l’app desktop avvia Allgreen al proprio interno. Non è pensato per essere eseguito a mano.
