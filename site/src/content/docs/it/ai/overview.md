---
title: Cosa può fare un’IA con Allgreen
description: Collega Claude o un’altra app di IA ad Allgreen, e chiedile in parole semplici di scrivere piani, eseguirli e spiegarti i risultati.
sidebar:
  order: 1
---

Puoi collegare ad Allgreen un’app di IA, come Claude Desktop o Claude Code. Poi le chiedi le cose con parole tue, e lei fa il lavoro in Allgreen al posto tuo: scrive i piani, li esegue, legge i report e ti dice cosa non è riuscito e perché.

Non è l’IA a decidere cosa è riuscito. I tuoi piani vengono eseguiti in browser veri, esattamente come quando fai clic tu su **Esegui tutti**, ed è il report a dire cosa è riuscito.

## Cosa può fare

Una volta collegata, l’IA può:

- **elencare i tuoi progetti**, con la loro cartella, il nome e l’indirizzo del sito;
- **creare un progetto**, o aggiungere una cartella che ne contiene già uno (solo app desktop);
- **vedere i piani di un progetto** e i nomi dei suoi segreti (mai i loro valori);
- **leggere un piano**, con ogni passaggio come una frase;
- **scrivere un piano**, o modificarne uno, e salvarlo;
- **eseguire i piani**, tutti o alcuni, su ogni browser e dispositivo del progetto;
- **fermare un’esecuzione** in corso (solo app desktop);
- **leggere i risultati**: ogni piano su ogni browser e dispositivo, riuscito o no, il passaggio non riuscito e perché;
- **guardare gli screenshot** di un’esecuzione, e lo screenshot fatto quando un passaggio non è riuscito;
- **elencare le esecuzioni passate**, le 20 più recenti;
- **mostrarti** un progetto, un piano o un report nella finestra di Allgreen (solo app desktop).

Non può eliminare un piano o un progetto, cambiare le impostazioni del progetto, leggere o impostare il valore di un segreto, né installare i browser. Quando le serve una di queste cose, te lo chiede.

L’elenco completo, strumento per strumento, è in [Gli strumenti dell’IA](/allgreen/it/ai/tools/).

## Cosa puoi chiedere

Scrivi nella tua app di IA richieste come queste, come faresti con un collega:

- «Elenca i miei progetti Allgreen.»
- «Scrivi un piano che verifica che il modulo di contatto invii un messaggio.»
- «Aggiungi al piano del checkout un passaggio che verifica che il totale mostri 42,00 €.»
- «Esegui tutti i piani del mio progetto del negozio e dimmi cosa non è riuscito.»
- «Perché l’ultima esecuzione non è riuscita? Mostrami lo screenshot.»
- «Crea un progetto per https://example.com nella mia cartella Documenti, con un piano che verifica che la home page abbia un titolo.»
- «Il piano di accesso non riesce solo su Firefox. Leggilo e suggerisci una correzione.»
- «Apri in Allgreen il report di quell’esecuzione.»

:::tip
Inizia con «Elenca i miei progetti Allgreen». Se l’IA risponde con i tuoi progetti, il collegamento funziona.
:::

## Come funziona

Allgreen dà all’IA una serie di **strumenti** tramite MCP, un modo standard con cui le app di IA usano altri programmi. Ogni strumento fa una sola cosa, come «leggere un piano» o «eseguire i piani». L’IA sceglie quale strumento usare e quando; il lavoro lo fa Allgreen.

- **Allgreen resta al comando.** Ogni piano scritto dall’IA viene controllato come uno scritto da te, e viene eseguito sul tuo computer. L’IA raggiunge solo i progetti che le hai dato: nell’app desktop, i progetti nell’elenco dell’app; con la riga di comando, le cartelle che hai indicato.
- **Non sovrascrive mai le tue modifiche.** Quando l’IA modifica un piano, Allgreen rifiuta la modifica se il piano è cambiato da quando l’IA l’ha letto. L’IA allora lo rilegge.
- **Nell’app desktop, vedi cosa fa.** La finestra si ricarica quando l’IA salva un piano o quando un’esecuzione finisce. Quando l’IA ti mostra una pagina, la finestra passa in primo piano. Non ti porta via da una pagina con modifiche non salvate o con un’esecuzione in corso: lo dice all’IA, che ti dice dove guardare.
- **Tieni l’app aperta.** Con l’app desktop, l’IA lavora tramite l’app aperta. Se l’app è chiusa, l’IA riceve il messaggio «The Allgreen app is not open» (l’app Allgreen non è aperta) e ti chiede di aprirla.

## Collega la tua app di IA

Scegli la tua app:

- [Claude Desktop](/allgreen/it/ai/claude-desktop/)
- [Claude Code](/allgreen/it/ai/claude-code/)
- [Un’altra app di IA](/allgreen/it/ai/other-apps/)

Prima di iniziare, leggi [Cosa vede l’IA](/allgreen/it/ai/what-the-ai-sees/): ciò che permetti all’IA di leggere viene inviato al suo fornitore.
