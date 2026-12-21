---
title: Come vengono custoditi i segreti
description: Dove Allgreen tiene i valori dei segreti, come li maschera, cosa può ancora mostrarli e le buone abitudini.
sidebar:
  order: 2
---

Un segreto è un valore privato usato dai tuoi piani, come una password. Questa pagina spiega come Allgreen lo protegge. Per aggiungere e usare i segreti, vedi [Segreti e accesso](/allgreen/it/write/sign-in-and-secrets/).

## Dove sono conservati i valori

**Nell’app desktop**, i valori dei segreti sono conservati nel portachiavi del tuo computer, l’archivio di password del sistema: Gestione credenziali su Windows, Portachiavi su macOS. Ogni progetto ha la sua voce, con il nome «Allgreen». Nella cartella del progetto non viene scritto niente sui segreti.

**Con la riga di comando**, i valori dei segreti sono conservati in `allgreen/secrets.local.json`, nella cartella del tuo progetto. Su macOS e Linux, Allgreen scrive il file in modo che solo il tuo account utente possa leggerlo; su Windows, è protetto dai permessi della tua cartella. `allgreen init` aggiunge anche un `.gitignore` in `allgreen/` perché Git lasci fuori il file.

:::caution
`secrets.local.json` contiene i valori in chiaro. Non condividerlo, non inviarlo e non copiarlo in una cartella condivisa. Se la cartella del tuo progetto si sincronizza con un disco nel cloud, anche quel file si sincronizza.
:::

Il valore di un segreto è una riga di testo: Allgreen rifiuta gli a capo, le tabulazioni e gli altri caratteri invisibili.

## Come vengono mascherati

- **Nei piani**, un passaggio contiene solo il nome del segreto, scritto `{{NAME}}`, mai il valore.
- **Nell’editor e nei report**, un passaggio che usa un segreto mostra `••••`, per esempio: Compilare «Password» con ••••.
- **Nei report, nei messaggi e nell’output della riga di comando**, Allgreen sostituisce con `••••` il valore di ogni segreto salvato che trova, anche dove un passaggio ha digitato quel valore in chiaro invece di usare il segreto. Riconosce anche il valore scritto nei modi in cui lo citano i messaggi di errore e gli indirizzi web. Una password mai salvata come segreto non viene mascherata da nessuna parte.
- **Nella pagina Segreti**, un valore salvato non viene più mostrato, nemmeno a te.
- **Nei test Playwright esportati**, un segreto viene letto da una variabile d’ambiente, `ALLGREEN_<NAME>`, mai scritto nel test.
- **Per un’IA**, nessuno strumento legge o imposta un valore. Vedi [Cosa vede l’IA](/allgreen/it/ai/what-the-ai-sees/).

## Cosa può ancora mostrare un segreto

Il mascheramento funziona sul testo che scrive Allgreen. Alcuni file registrano ciò che è successo nel browser, e possono contenere un valore in chiaro:

- **Le tracce.** Una traccia registra tutto ciò che il browser ha fatto, compreso ciò che è stato digitato. Condividi una traccia solo con una persona di fiducia.
- **Screenshot e video.** Mostrano ciò che mostrava la pagina. Un campo password mostra dei puntini, ma un segreto digitato in un campo normale si può leggere.
- **File di rete.** Ogni piano che non riesce conserva, in un file `.har`, tutto ciò che la pagina ha inviato e ricevuto (ogni piano, se l’hai chiesto): ciò che è stato digitato in un modulo, password comprese, e i cookie di sessione. Condividilo solo con una persona di fiducia.
- **Le sessioni di accesso salvate.** Dopo il piano di accesso, l’esecuzione conserva la sessione con l’accesso fatto, così gli altri piani partono con l’accesso già fatto. Chi ha quel file può agire come l’account di prova finché la sessione non scade. Si tiene solo la più recente: quando un’esecuzione fa l’accesso, le sessioni delle esecuzioni precedenti vengono cancellate (i loro report restano).
- **I file di Playwright**, come le note di errore che scrive accanto a un errore, e il suo report grezzo se un’esecuzione viene interrotta.

Questi file restano nella cartella delle esecuzioni, sul tuo computer.

## La cartella delle esecuzioni

- **Con la riga di comando**, le esecuzioni sono conservate in `.allgreen/runs/` nella cartella del tuo progetto. Allgreen aggiunge un `.gitignore` in `.allgreen/` che lascia fuori da Git tutto ciò che contiene. Non condividere la cartella `.allgreen/`.
- **Nell’app desktop**, le esecuzioni sono conservate nella cartella dei dati dell’app, fuori dal tuo progetto: `~/Library/Application Support/Allgreen` su macOS, `%LOCALAPPDATA%\Allgreen\data` su Windows.

Allgreen non elimina le vecchie esecuzioni al posto tuo. Elimina quelle che non ti servono più, soprattutto quelle le cui tracce potrebbero mostrare un segreto.

## Buone abitudini

- **Testa con un account di prova**, non con il tuo o con quello di un cliente. Se un valore trapela da una traccia o da uno screenshot, può fare pochi danni.
- **Testa un sito di prova** (un sito di preproduzione) quando ne hai uno, invece del sito pubblico.
- **Usa un segreto per tutto ciò che è privato**, anche un indirizzo email di prova che preferisci non condividere: i piani vengono spesso condivisi, e un’IA li legge per intero.
- **Cancella un segreto** nella pagina Segreti quando non ti serve più.
