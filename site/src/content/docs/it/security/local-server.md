---
title: Il server locale
description: Come il server locale dell’app risponde solo alle sue pagine, come funziona il file di collegamento dell’IA e cosa può fare la finestra dell’app desktop.
sidebar:
  order: 3
---

L’interfaccia di Allgreen è una pagina web servita da un piccolo server sul tuo computer. L’app desktop lo avvia e lo mostra nella sua finestra; `allgreen ui` lo avvia e lo apre nel tuo browser. Questa pagina spiega come quel server tiene fuori gli altri programmi e le altre pagine web.

## Solo su questo computer

Il server ascolta solo su `127.0.0.1`, l’indirizzo del tuo computer: gli altri computer della tua rete non possono raggiungerlo. Usa la porta 4747, o un’altra porta libera se quella è occupata.

## Un token di sessione

A ogni avvio il server crea un nuovo **token di sessione**: 32 byte casuali. La pagina che l’app apre lo porta nel suo indirizzo (`?token=…`), e ogni richiesta dei tuoi dati deve presentarlo. Una richiesta senza il token giusto viene rifiutata.

- Le richieste di dati (`/api/…`) inviano il token in un’intestazione.
- Screenshot, video e tracce vengono caricati direttamente dalla pagina, che non può inviare un’intestazione: solo per loro, e solo in lettura, il token può stare nell’indirizzo.
- L’interfaccia stessa (la sua pagina, i suoi script e i suoi stili) non ha bisogno del token: non contiene nessuno dei tuoi dati.

## Le altre pagine web restano fuori

Una pagina web che visiti nel tuo browser potrebbe provare a inviare richieste a `127.0.0.1`. Il server le rifiuta:

- **Controllo dell’host.** Una richiesta deve essere indirizzata a `127.0.0.1:<port>` o `localhost:<port>`. Questo blocca il **DNS rebinding**, un trucco con cui un sito web fa puntare il proprio nome al tuo computer per raggiungere i server locali.
- **Controllo dell’origine.** Quando una richiesta dice quale pagina l’ha inviata, quella pagina deve essere del server stesso. Una richiesta da qualsiasi altro sito viene rifiutata, con o senza token.

Le risposte con dati non vengono mai messe in cache, e una richiesta non riuscita viene registrata senza il suo messaggio, che potrebbe contenere un segreto.

## I file di un’esecuzione

Il server fornisce solo i file citati nel report di un’esecuzione: i suoi screenshot, video e tracce. Gli altri file di un’esecuzione, come la sessione di accesso salvata, non vengono forniti.

## Il file di collegamento dell’IA

Nell’app desktop, un’app di IA raggiunge l’app tramite un piccolo programma che avvia, `allgreen mcp --app` (il comando indicato dalla pagina **Collega un’IA**). Quel programma trova l’app aperta grazie a un **file di collegamento**, `mcp.json`, nella cartella dei dati dell’app.

- Il file contiene l’indirizzo del server, un token proprio dell’IA e il numero di processo dell’app. Viene scritto all’avvio dell’app e rimosso quando la chiudi.
- Su macOS e Linux, può leggerlo solo il tuo account utente. Su Windows, è protetto dai permessi della tua cartella utente.

:::note[Il file apre solo il percorso dell’IA]
Il token nel file è quello dell’IA, non quello della finestra: apre solo il percorso dell’IA (`/api/app/mcp`), e il resto dell’app lo rifiuta. Il token di sessione della finestra non esce mai dall’app. Quindi un programma che può leggere il file, eseguito con il tuo utente, può fare solo ciò che l’IA può fare con i suoi [strumenti](/allgreen/it/ai/tools/), che non danno mai il valore di un segreto.
:::

- Se l’app è chiusa, o il suo processo non c’è più, all’IA viene detto «The Allgreen app is not open» (l’app Allgreen non è aperta).

Con la riga di comando (`allgreen mcp` senza `--app`), non ci sono né server né file di collegamento: l’app di IA avvia Allgreen e gli parla direttamente, sul tuo computer.

## Cosa può fare la finestra dell’app desktop

La finestra dell’app desktop mostra solo due tipi di pagine: quelle del suo server, su `127.0.0.1` alla porta del server, e una pagina locale mostrata mentre il server si avvia. Qualsiasi altro link si apre nel tuo browser abituale, e lì si aprono solo i link web (`http` e `https`).

Le pagine dell’app possono chiedere all’app desktop solo tre cose:

- **scegliere una cartella**, con la finestra di scelta delle cartelle del tuo sistema;
- **aprire un link web** nel tuo browser abituale;
- **portare la finestra in primo piano**, quando un’IA ti mostra una pagina.

Nient’altro: le pagine della finestra non possono avviare programmi né leggere file da sole. Il server gira con il tuo account utente, in un processo a parte, e si ferma quando chiudi l’app.

## La cartella dei dati

L’app desktop tiene i suoi dati in `~/Library/Application Support/Allgreen` su macOS, e in `%LOCALAPPDATA%\Allgreen\data` su Windows: il suo elenco di progetti, le esecuzioni, i browser che ha installato, il file di collegamento e un registro del server (`logs/allgreen.log`, riscritto a ogni avvio). I tuoi segreti non sono lì: sono nel portachiavi.
