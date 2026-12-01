---
title: Installa Allgreen
description: Scarica l’app desktop, o usa Allgreen dalla riga di comando.
sidebar:
  order: 1
---

Puoi usare Allgreen in due modi:

- **L’app desktop**, per Windows e macOS. Non devi installare nient’altro.
- **La riga di comando**, su qualsiasi sistema con Node. Apre lo stesso editor nel tuo browser.

In entrambi i casi hai lo stesso editor, gli stessi piani e gli stessi report.

## L’app desktop

1. Apri la [pagina delle versioni di Allgreen](https://github.com/gregorybruneau/allgreen/releases).
2. Sotto l’ultima versione, scarica il file per il tuo sistema:
   - **Windows**: il programma di installazione, il cui nome finisce con `-setup.exe`.
   - **macOS**: l’app Allgreen.
3. Su Windows, fai doppio clic sul programma di installazione. Installa Allgreen solo per te, quindi non chiede la password dell’amministratore.
4. Apri Allgreen.

:::caution[All’inizio macOS potrebbe rifiutarsi di aprirla]
L’app per macOS non è ancora autenticata da Apple, quindi macOS può dire che non riesce a controllarla. Per aprirla comunque, vai in **Impostazioni di Sistema**, poi **Privacy e sicurezza**, e scegli **Apri comunque** accanto al messaggio su Allgreen.
:::

:::note
Non c’è ancora un’app desktop per Linux. Su Linux, usa la riga di comando qui sotto.
:::

### I browser, la prima volta

La prima volta che apri l’app, scarica i browser in cui girano i tuoi piani: Chromium, Firefox e WebKit (circa 500 MB). Lo fa una volta sola. Tieni l’app aperta finché il download non è finito.

Li trovi in qualsiasi momento nella pagina **Browser**, nel menu dell’app. Se un download non riesce, quella pagina dice perché (nessuna connessione, un disco pieno…) e propone **Riprova**.

## La riga di comando

Ti serve [Node](https://nodejs.org/) 22.18 o successivo.

### Prova prima la demo

In un terminale, esegui:

```sh
npx allgreen demo
```

Apre l’editor su un progetto demo e su un piccolo negozio demo, entrambi sul tuo computer. Premi `Ctrl-C` nel terminale per fermare tutto; la demo viene eliminata.

### Usalo sul tuo sito

1. Crea una cartella per i tuoi test, o apri la cartella del progetto del tuo sito.
2. In un terminale, in quella cartella, esegui:

   ```sh
   npx allgreen
   ```

3. Allgreen apre l’editor nel tuo browser. Se la cartella non ha ancora un progetto, ti chiede di crearne uno (vedi [Il tuo primo progetto](/allgreen/it/start/first-project/)).

Tieni il terminale aperto mentre lavori. `Ctrl-C` ferma Allgreen.

:::caution[La pagina ha perso il collegamento]
L’indirizzo che Allgreen apre contiene una chiave privata, così solo la tua pagina può parlarci. Se riavvii Allgreen, apri il nuovo indirizzo che mostra nel terminale.
:::

### I browser

Scarica i browser una volta sola con:

```sh
npx allgreen install-browsers
```

Installa Chromium, Firefox, WebKit e quello che serve ad Allgreen per registrare i video dei tentativi non riusciti.

Su Linux, i browser hanno bisogno anche di alcune librerie di sistema. Se un browser non si avvia, esegui `npx playwright install-deps` (potrebbe chiederti la password).

## E poi

[Crea il tuo primo progetto](/allgreen/it/start/first-project/).
