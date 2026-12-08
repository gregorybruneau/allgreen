---
title: Installare Allgreen
description: Scarica l’app desktop, o usa Allgreen dalla riga di comando.
sidebar:
  order: 2
---

Puoi usare Allgreen in due modi:

- **L’app desktop**, per Windows e macOS. Nient’altro da installare.
- **La riga di comando**, su qualsiasi sistema con Node. Apre lo stesso editor nel tuo browser web.

Entrambi ti danno lo stesso editor, gli stessi piani e gli stessi report.

## L’app desktop

1. Apri la [pagina delle versioni di Allgreen](https://github.com/gregorybruneau/allgreen/releases).
2. Sotto l’ultima versione, scarica il file per il tuo sistema:
   - **Windows**: il programma di installazione, il cui nome finisce con `-setup.exe`.
   - **macOS**: il file il cui nome finisce con `_macos-arm64.zip`, per i Mac con chip Apple (M1 e successivi). Aprilo, poi trascina Allgreen nella cartella Applicazioni.
3. Su Windows, fai doppio clic sul programma di installazione. Installa Allgreen solo per te, quindi non chiede una password di amministratore.
4. Apri Allgreen.

:::caution[Windows potrebbe avvisarti la prima volta]
Il programma di installazione per Windows non è ancora firmato, quindi Windows potrebbe mostrare «PC protetto da Windows». Scegli **Ulteriori informazioni**, poi **Esegui comunque**.
:::

:::caution[macOS potrebbe rifiutarsi di aprirla la prima volta]
L’app per macOS non è ancora autenticata da Apple, quindi macOS potrebbe dire che non può verificarla. Per aprirla comunque, vai in **Impostazioni di Sistema**, poi **Privacy e sicurezza**, e scegli **Apri comunque** accanto al messaggio su Allgreen.
:::

:::note
Non esiste ancora un’app desktop per Linux. Su Linux, usa la riga di comando qui sotto.
:::

### I browser, la prima volta

La prima volta che apri l’app, scarica i browser in cui vengono eseguiti i tuoi piani: Chromium, Firefox e WebKit (circa 500 MB). Lo fa una volta sola. Tieni l’app aperta finché il download non è finito.

Puoi vederli in qualsiasi momento nella pagina **Browser**, nel menu dell’app. Se un download non riesce, quella pagina dice perché (niente connessione, disco pieno…) e propone **Riprova**.

### Una nuova versione

All’apertura, l’app ti avvisa se è uscita una versione più recente di Allgreen, con un link per scaricarla. Installala come sopra: i tuoi progetti, piani ed esecuzioni restano.

## La riga di comando

Ti serve [Node](https://nodejs.org/) 22.18 o successivo.

### Prova prima la demo

In un terminale, esegui:

```sh
npx allgreen demo
```

Apre l’editor su un progetto demo e un piccolo negozio demo, entrambi sul tuo computer. Premi `Ctrl-C` nel terminale per fermare tutto; la demo viene eliminata.

### Usalo sul tuo sito

1. Crea una cartella per i tuoi test, o apri la cartella del progetto del tuo sito.
2. In un terminale, in quella cartella, esegui:

   ```sh
   npx allgreen
   ```

3. Allgreen apre l’editor nel tuo browser web. Se la cartella non ha ancora un progetto, ti chiede di crearne uno (vedi [Il tuo primo progetto](/allgreen/it/start/first-project/)).

Tieni il terminale aperto mentre lavori. `Ctrl-C` ferma Allgreen.

:::caution[La pagina ha perso il collegamento]
L’indirizzo che Allgreen apre contiene una chiave privata, così solo la tua pagina può parlargli. Se riavvii Allgreen, apri il nuovo indirizzo che mostra nel terminale.
:::

### I browser

Scarica i browser una volta con:

```sh
npx allgreen install-browsers
```

Installa Chromium, Firefox, WebKit, e quello che serve ad Allgreen per registrare i video (dei tentativi non riusciti, e di ogni piano di un’esecuzione filmata).

Su Linux, i browser hanno bisogno anche di alcune librerie di sistema. Se un browser non si avvia, esegui `npx playwright install-deps` (potrebbe chiederti la password).

## Avanti

[Crea il tuo primo progetto](/allgreen/it/start/first-project/).
