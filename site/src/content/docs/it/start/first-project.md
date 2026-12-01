---
title: Il tuo primo progetto
description: Crea o apri un progetto, dagli l’indirizzo del tuo sito, e scegli i suoi browser e dispositivi.
sidebar:
  order: 3
---

Un **progetto** è una cartella di piani per un sito. Contiene l’indirizzo del sito, i browser e i dispositivi su cui testare, e i tuoi piani.

## Crea un progetto

### Nell’app desktop

1. In **I miei progetti**, scegli **Nuovo**.
2. Scegli la cartella in cui va il progetto: una cartella vuota, o la cartella del tuo sito.
3. Compila:
   - **Nome del progetto**: un nome qualsiasi, per esempio «Il mio negozio».
   - **Indirizzo del sito**: l’indirizzo da cui parte ogni piano, per esempio `https://shop.example.com`.
4. Scegli **Crea**.

Il progetto si apre sulla pagina **Piani**, con un primo piano che verifica la tua home page. Modificalo, o eliminalo.

### Dalla riga di comando

Esegui `npx allgreen` nella cartella in cui va il progetto. Se la cartella non ha ancora un progetto, vedi **Crea il tuo progetto**: compila il **Nome del progetto** e l’**Indirizzo del sito**, poi scegli **Crea progetto**.

## Apri un progetto che hai già

Nell’app desktop, in **I miei progetti**, scegli **Apri una cartella…** e scegli la cartella che contiene il progetto (quella con dentro una cartella `allgreen`). Si aggiunge al tuo elenco. Si apre un progetto alla volta: **Cambia progetto**, nel menu, ti porta a un altro.

Dalla riga di comando, esegui `npx allgreen` in quella cartella.

:::tip
Un collega può usare gli stessi piani: condividi la cartella del progetto (con un disco condiviso, un servizio di sincronizzazione o git). Ognuno tiene le proprie esecuzioni e i propri segreti sul proprio computer.
:::

## Imposta indirizzo, browser e dispositivi

Apri **Impostazioni del progetto** nel menu. L’indirizzo del sito è nella prima scheda, **Il sito**; browser e dispositivi nella seconda, **Browser e dispositivi**.

![Le impostazioni del progetto](../../../../assets/screens/it/project-settings.png)

- **Indirizzo del sito**: dove parte ogni piano. Un passaggio «Vai a una pagina» ha bisogno solo della fine dell’indirizzo, come `/cart`. Per testare gli stessi piani su un’altra versione del tuo sito (un sito di prova, una nuova versione), cambia questo indirizzo.
- **Browser**: Chromium (il motore di Chrome ed Edge), Firefox, e WebKit (il motore su cui è costruito Safari). Ogni piano viene eseguito su ciascuno di quelli che scegli.
- **Dispositivi**: **Computer**, e telefoni o tablet come iPhone 15. Un nuovo progetto ha Computer e iPhone 15.

Scegli **Salva**, nella barra in fondo alla pagina, quando hai finito.

:::note[Telefoni e Safari]
Qui un telefono è **emulato**: un browser desktop prende le dimensioni dello schermo, il tocco e l’identità del telefono. È vicino a un telefono vero, ma non lo è. Allo stesso modo, WebKit non è il vero Safari. Firefox non può emulare i telefoni: i suoi risultati sui telefoni mostrano **N/D**.
:::

La stessa pagina ha altre impostazioni: una password che il sito chiede prima di mostrare qualcosa, un piano di accesso eseguito per primo, quanti nuovi tentativi ha un piano non riuscito, quanto aspetta un passaggio, e i banner da chiudere ogni volta che compaiono (un banner dei cookie, una finestra della newsletter).

## Cosa viene salvato e dove

I tuoi piani sono file, nella cartella `allgreen` del tuo progetto:

| Cosa | Dove |
| --- | --- |
| Le impostazioni del progetto | `allgreen/` nella cartella del progetto |
| I tuoi piani, un file ciascuno | `allgreen/plans/` |
| I file che i tuoi piani caricano | `allgreen/files/` |
| I riferimenti per le verifiche dell’aspetto | `allgreen/references/` |
| Le esecuzioni (report, screenshot, video) | Solo su questo computer |
| I segreti (password…) | Solo su questo computer |

Così puoi copiare, condividere o salvare la cartella del progetto: i tuoi piani vanno con lei, i tuoi segreti no.

- Nell’**app desktop**, le esecuzioni restano nella cartella dell’app, e i segreti nel portachiavi del tuo computer.
- Dalla **riga di comando**, le esecuzioni sono in `.allgreen/runs/` accanto alla cartella `allgreen`, e i segreti in `allgreen/secrets.local.json`. Non condividere né l’una né l’altro. Se usi git, il file dei segreti è già escluso; aggiungi anche `.allgreen/` al tuo `.gitignore`.

:::caution
Le esecuzioni occupano spazio: ogni tentativo non riuscito conserva un video. Dalla riga di comando, elimina le cartelle vecchie in `.allgreen/runs/` per liberare spazio.
:::

## Avanti

[Scrivi il tuo primo piano](/allgreen/it/start/first-plan/).
