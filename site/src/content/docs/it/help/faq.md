---
title: Domande e problemi
description: Risposte ai problemi comuni, dove Allgreen conserva i tuoi file e come segnalare un problema.
sidebar:
  order: 1
---

## «Alcuni browser non sono installati»

Allgreen esegue i tuoi piani nelle sue copie di Chromium, Firefox e WebKit, scaricate una volta sola (circa 500 MB).

- **Nell’app desktop:** apri **Browser** nella barra laterale. Se un download non è riuscito, dice perché (niente internet, un disco pieno, un antivirus che lo blocca…); risolvi e fai clic su **Riprova**.
- **Con la riga di comando:** esegui `npx allgreen install-browsers`. Su Linux, esegui anche `npx playwright install-deps` una volta, per le librerie di sistema di cui hanno bisogno i browser.

## «Il sito non è raggiungibile»

Il browser non è riuscito ad aprire il tuo sito. Controlla che:

- l’**Indirizzo del sito** in **Impostazioni del progetto** sia giusto, con `http://` o `https://`;
- il sito sia attivo. Un sito sul tuo computer (`http://localhost:…`) deve essere avviato prima dell’esecuzione;
- tu riesca ad aprirlo da solo in un browser, da questo computer (alcuni siti di test richiedono una VPN).

Se il sito chiede una password in una finestra del browser prima di mostrare qualcosa, vedi [un sito che chiede subito una password](/allgreen/it/guides/secrets-and-sign-in/#un-sito-che-chiede-subito-una-password).

## «Nessun elemento corrisponde»

Allgreen non ha trovato l’elemento che descrive il passaggio. Guarda lo screenshot dell’errore:

- L’elemento c’è? Se no, forse la pagina non era ancora pronta, o il piano è andato da un’altra parte. Controlla i passaggi precedenti.
- Il testo è lo stesso? Ortografia, maiuscole e spazi contano quando **Solo il testo esatto** è attivo.
- È del tipo giusto? Un link «Compra» non è un pulsante «Compra».

Spesso la soluzione più semplice è **Scegli nella pagina**: fai clic sull’elemento nella finestra che si apre, e Allgreen compila i campi per te.

## «Più elementi corrispondono»

Allgreen ha trovato più di un elemento e non tira a indovinare quale intendi. Indica quale:

- **Quale**: 1 per il primo, 2 per il secondo;
- **L’ultimo**;
- **Che contiene il testo**: tra più righe o schede, quella con questo testo;
- **Cerca solo dentro una zona**: per esempio, il pulsante «Aggiungi al carrello» dentro la scheda «Prodotto B».

## Un passaggio è troppo lento

Un passaggio aspetta il suo elemento fino al tempo di **Pazienza** (per impostazione predefinita 10 secondi per un’azione e 5 per una verifica). Se il tuo sito è lento, aumenta **Pazienza (secondi)** in **Impostazioni del progetto**, sotto **Esecuzione**.

Se un passaggio aspetta qualcosa di preciso (un’icona di caricamento che sparisce, risultati che si caricano), aggiungi prima **Attendi che…**. Evita **Attendi un momento**: una pausa fissa è o troppo corta o sprecata.

## Un piano riesce solo a volte

Il report mostra **Riuscito, instabile** quando un piano non è riuscito, poi è riuscito a un nuovo tentativo. Vedi [risultati instabili](/allgreen/it/guides/running/#risultati-instabili). Per provare una correzione, apri il piano, fai clic su **Esegui in un altro modo…**, scegli **Ripetilo** ed eseguilo 10 volte.

## Windows: percorsi dei file e cartelle lunghe

- Quando Allgreen chiede un **Percorso della cartella**, dai il percorso completo con la lettera dell’unità, come `C:\Sites\shop`.
- I nomi dei piani e dei file devono funzionare su tutti i sistemi: niente `< > : " | ? *`, nessun nome che finisce con un punto o uno spazio, e nessun nome riservato di Windows come `CON` o `NUL`. I nomi che differiscono solo per le maiuscole (`CV.pdf` e `cv.pdf`) contano come lo stesso file.
- Esplora file di Windows non riesce a selezionare un file il cui percorso completo è lungo 260 caratteri o più. Quando mostri uno screenshot del genere nella sua cartella, Allgreen apre invece la cartella. Per evitare percorsi lunghi, tieni i tuoi progetti in una cartella breve, come `C:\Tests\shop`.

## Dove sono conservati i miei file?

**I tuoi piani** sono sempre nella cartella del progetto, in `allgreen/` (vedi [la cartella del progetto](/allgreen/it/reference/project-settings/#la-cartella-del-progetto)).

**Con l’app desktop:**

- i segreti sono nel portachiavi del tuo computer;
- le esecuzioni (report, screenshot, video, tracce), i browser e il registro dell’app sono nella sua cartella dei dati: `~/Library/Application Support/Allgreen` su macOS, `%LOCALAPPDATA%\Allgreen\data` su Windows.

**Con la riga di comando:**

- i segreti sono in `allgreen/secrets.local.json`;
- le esecuzioni sono in `.allgreen/runs/`, accanto a `allgreen/`. Elimina le vecchie cartelle delle esecuzioni per liberare spazio.

Se la cartella del progetto è sincronizzata (iCloud, Dropbox, OneDrive…), anche i tuoi piani lo sono. Le esecuzioni e i segreti restano su ogni computer. Se due computer cambiano lo stesso piano, potresti vedere una copia in conflitto nella pagina Piani: aprila per confrontare, poi elimina quella che non vuoi.

## Lingue

Allgreen parla inglese, francese, tedesco, spagnolo e italiano: l’interfaccia, le frasi dei passaggi e i messaggi di errore. Cambiala con il menu **Lingua** nella barra laterale, o con `--lang` nella riga di comando.

Tedesco, spagnolo e italiano sono stati scritti da una macchina e aspettano una revisione da parte di madrelingua. Se qualcosa suona strano, le correzioni sono benvenute: [apri una issue](https://github.com/gregorybruneau/allgreen/issues).

## Segnalare un problema

Apri una issue su [GitHub](https://github.com/gregorybruneau/allgreen/issues). Di’ cosa hai fatto, cosa ti aspettavi e cosa è successo, e aggiungi il messaggio e lo screenshot dell’errore se ci sono.

:::caution
Non allegare mai una traccia, la cartella `.allgreen/` o `secrets.local.json`: possono contenere le tue password. Controlla uno screenshot prima di condividerlo.
:::
