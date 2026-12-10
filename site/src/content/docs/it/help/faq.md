---
title: Domande e problemi
description: Risposte ai problemi frequenti, dove Allgreen tiene i tuoi file e come segnalare un problema.
sidebar:
  order: 1
---

## «Alcuni browser non sono installati»

Allgreen esegue i tuoi piani nelle sue copie di Chromium, Firefox e WebKit, scaricate una volta sola (circa 500 MB).

- **Nell’app desktop:** apri **Browser** nella barra laterale. Se un download non è riuscito, dice perché (niente internet, disco pieno, un antivirus che lo blocca…); risolvi e fai clic su **Riprova**.
- **Con la riga di comando:** esegui `npx allgreen install-browsers`. Su Linux, esegui anche una volta `npx playwright install-deps`, per le librerie di sistema di cui i browser hanno bisogno.

## «Il sito non è raggiungibile»

Il browser non è riuscito ad aprire il tuo sito. Controlla che:

- l’**Indirizzo del sito** in **Impostazioni del progetto** sia giusto, con `http://` o `https://`;
- il sito sia attivo. Un sito sul tuo computer (`http://localhost:…`) deve essere avviato prima dell’esecuzione;
- tu riesca ad aprirlo da solo in un browser, da questo computer (alcuni siti di prova richiedono una VPN).

Se il sito chiede una password in una finestra del browser prima di mostrare qualcosa, vedi [un sito che chiede una password prima di tutto](/allgreen/it/write/sign-in-and-secrets/#un-sito-che-chiede-subito-una-password).

## «Nessun elemento corrisponde»

Allgreen non ha trovato l’elemento che il passaggio descrive. Guarda lo screenshot dell’errore:

- L’elemento c’è? Se no, forse la pagina non è ancora pronta, o il piano è andato altrove. Controlla i passaggi precedenti.
- Il testo è lo stesso? Ortografia, maiuscole e spazi contano quando **Solo il testo esatto** è attivo.
- È del tipo giusto? Un link «Compra» non è un pulsante «Compra».

La soluzione più semplice spesso è **Scegli nella pagina**: fai clic sull’elemento nella finestra che si apre, e Allgreen compila i campi per te.

## «Più elementi corrispondono»

Allgreen ha trovato più di un elemento e non indovina quale intendi. Indica quale:

- **Quale**: 1 per il primo, 2 per il secondo;
- **L’ultimo**;
- **Che contiene il testo**: tra più righe o schede, quella con questo testo;
- **Cerca solo dentro una zona**: per esempio, il pulsante «Aggiungi al carrello» dentro la scheda «Prodotto B».

## Un passaggio è troppo lento

Un passaggio aspetta il suo elemento fino al tempo di **Pazienza** (per impostazione predefinita 10 secondi per un’azione e 5 per una verifica). Se il tuo sito è lento, aumenta **Pazienza (secondi)** in **Impostazioni del progetto**, sotto **Esecuzione**.

Se un passaggio aspetta qualcosa di preciso (una rotellina che sparisce, dei risultati che si caricano), aggiungi **Attendi che…** prima di lui. Evita **Attendi un momento**: una pausa fissa è troppo breve o tempo sprecato.

## Un piano riesce solo a volte

Il report mostra **Riuscito, instabile** quando un piano non è riuscito, poi è riuscito a un nuovo tentativo. Vedi [risultati instabili](/allgreen/it/run/running/#risultati-instabili). Per provare una correzione, apri il piano, fai clic su **Opzioni di esecuzione…**, scegli **Ripetilo** ed eseguilo 10 volte.

## Windows: percorsi dei file e cartelle lunghe

- Quando Allgreen chiede un **Percorso della cartella**, indica il percorso completo con la lettera dell’unità, come `C:\Sites\shop`.
- I nomi di piani e file devono funzionare su ogni sistema: niente `< > : " | ? *`, nessun nome che finisce con un punto o uno spazio, e nessun nome riservato di Windows come `CON` o `NUL`. Nomi che differiscono solo per le maiuscole (`CV.pdf` e `cv.pdf`) contano come lo stesso file.
- Esplora file di Windows non riesce a selezionare un file il cui percorso completo è di 260 caratteri o più. Quando mostri uno screenshot del genere nella sua cartella, Allgreen apre invece la cartella. Per evitare percorsi lunghi, tieni i tuoi progetti in una cartella dal percorso breve, come `C:\Tests\shop`.

## Dove sono conservati i miei file?

| Cosa | App desktop | Riga di comando |
| --- | --- | --- |
| **Piani** | `allgreen/`, nella [cartella del progetto](/allgreen/it/reference/project-settings/#la-cartella-del-progetto) | `allgreen/`, nella [cartella del progetto](/allgreen/it/reference/project-settings/#la-cartella-del-progetto) |
| **Segreti** | il portachiavi del tuo computer | `allgreen/secrets.local.json` |
| **Esecuzioni** (report, screenshot, video, tracce) | la cartella dei dati dell’app | `.allgreen/runs/`, accanto ad `allgreen/` |

La cartella dei dati dell’app contiene anche i browser e il suo registro: `~/Library/Application Support/Allgreen` su macOS, `%LOCALAPPDATA%\Allgreen\data` su Windows. Per liberare spazio, elimina le vecchie esecuzioni nella pagina Esecuzioni.

Se la cartella del tuo progetto è sincronizzata (iCloud, Dropbox, OneDrive…), anche i tuoi piani lo sono. Esecuzioni e segreti restano su ogni computer. Se due computer modificano lo stesso piano, potresti vedere una copia in conflitto nella pagina Piani: aprila per confrontare, poi elimina quella che non vuoi.

## Allgreen è gratuito?

Sì. È open source, con [licenza MIT](https://github.com/gregorybruneau/allgreen/blob/main/LICENSE): gratuito da usare, anche per il lavoro per i clienti. Gira sul tuo computer, senza account e senza abbonamento. Il supporto passa dalle [issue su GitHub](https://github.com/gregorybruneau/allgreen/issues).

## Lingue

Allgreen parla inglese, francese, tedesco, spagnolo e italiano: l’interfaccia, le frasi dei passaggi e i messaggi di errore. Cambia lingua con il menu **Lingua** nella barra laterale, o con `--lang` sulla riga di comando.

Tedesco, spagnolo e italiano sono stati scritti da una macchina e attendono la revisione di madrelingua. Se qualcosa suona strano, le correzioni sono benvenute: [apri una issue](https://github.com/gregorybruneau/allgreen/issues).

## Segnalare un problema

Apri una issue su [GitHub](https://github.com/gregorybruneau/allgreen/issues). Racconta cosa hai fatto, cosa ti aspettavi e cosa è successo, e aggiungi il messaggio e lo screenshot dell’errore se ce n’è uno.

:::caution
Non allegare mai una traccia, la cartella `.allgreen/` o `secrets.local.json`: possono contenere le tue password. Controlla uno screenshot prima di condividerlo.
:::
