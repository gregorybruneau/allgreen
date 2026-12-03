---
title: Eseguire i tuoi piani
description: Scegli browser e dispositivi, esegui tutti i piani o uno solo, guarda un’esecuzione, ripeti un piano e leggi la cronologia delle esecuzioni.
sidebar:
  order: 1
---

Un’esecuzione fa girare i tuoi piani in browser veri, sul tuo computer, e ti dà un report in parole semplici.

## Browser e dispositivi

Nelle **Impostazioni del progetto**, sotto **Browser e dispositivi**, scegli:

- **Browser**: Chromium (il motore di Chrome ed Edge), Firefox e WebKit (il motore su cui è costruito Safari). Scegline almeno uno.
- **Dispositivi**: **Computer** (una finestra desktop) e qualsiasi telefono o tablet che Playwright conosce, come iPhone 15 o Pixel 7. Scegline almeno uno.

Ogni piano viene eseguito su **ogni browser con ogni dispositivo**. Tre browser e due dispositivi danno sei risultati per piano.

:::note
Telefoni e tablet sono **emulati**: Allgreen dà al browser le dimensioni dello schermo, il tocco e l’identità del telefono. È vicino a un telefono vero, ma non lo è. Allo stesso modo, WebKit non è il vero Safari. Firefox non può emulare i telefoni: quei risultati mostrano **N/D**.
:::

## Esegui tutti i piani, o uno solo

- **Tutti:** nella pagina **Piani**, fai clic su **Esegui tutti**.
- **Uno solo:** nella pagina **Piani**, fai clic sul pulsante di esecuzione nella sua riga. Oppure apri il piano e fai clic su **Esegui questo piano**.

Se il progetto ha un piano di accesso, viene sempre eseguito per primo, anche quando esegui un solo piano (vedi [Segreti e accesso](/allgreen/it/write/sign-in-and-secrets/)).

Il report si apre e si aggiorna da solo mentre i piani sono in esecuzione. Puoi fare clic su **Ferma l’esecuzione** in qualsiasi momento. Si fa una sola esecuzione alla volta.

Durante l’esecuzione, una barra mostra quanti risultati sono terminati, e il **Registro** sotto mostra gli ultimi passaggi appena iniziano, poi ogni piano riuscito o non riuscito su ogni browser e dispositivo. Ogni passaggio mostra quanto è durato una volta terminato.

![Un report in cui ogni piano è riuscito](../../../../assets/screens/it/report-pass.png)

Il report ha una riga per piano e una colonna per browser e dispositivo. Ogni risultato dice **Riuscito**, **Non riuscito**, **Riuscito, instabile**, **Non eseguito** o **N/D**. Fai clic su un risultato non riuscito per vedere il passaggio non riuscito, uno screenshot della pagina in quel momento, il video del tentativo non riuscito e la traccia (per uno sviluppatore). Da lì puoi fare **Esegui di nuovo questo piano**, e dal report **Esegui di nuovo i piani non riusciti**. Vedi [Capire un errore](/allgreen/it/run/understand-a-failure/).

Dalla riga di comando, `allgreen run` fa la stessa cosa: vedi il [riferimento della riga di comando](/allgreen/it/reference/cli/).

Per inviare il risultato di un’esecuzione a qualcuno, vedi [Condividere un rapporto](/allgreen/it/run/share-a-report/).

## Esegui in un altro modo…

Nell’editor del piano, **Esegui in un altro modo…** offre altri tre modi di eseguire il piano aperto.

### Guardalo in una finestra del browser

Scegli **Guardalo in una finestra del browser**, poi un **Browser** e un **Dispositivo**. Il piano viene eseguito in una finestra che puoi vedere, rallentato, su quel solo browser e dispositivo, senza nuovi tentativi. Utile per capire cosa fa davvero un piano.

Attiva **Passo dopo passo** per fermarti prima di ogni passaggio. Il report mostra il passaggio che sta per essere eseguito; fai clic su **Continua** per eseguirlo, o su **Esegui tutto** per lasciar andare il resto. La finestra del browser ti aspetta tutto il tempo che vuoi.

### Ripetilo

Scegli **Ripetilo** e **Quante volte** (da 2 a 10). Il piano viene eseguito quel numero di volte su ogni browser e dispositivo, senza nuovi tentativi, così vedi se riesce sempre o solo a volte.

### Uno screenshot a ogni passaggio

Scegli **Per un rapporto da inviare: uno screenshot a ogni passaggio**. Il piano viene eseguito su ogni browser e dispositivo, un po’ più lentamente, con uno screenshot dopo ogni passaggio. Usalo prima di esportare un rapporto: vedi [Condividere un rapporto](/allgreen/it/run/share-a-report/).

## Impostazioni di esecuzione

Nelle **Impostazioni del progetto**, sotto **Esecuzione**:

| Impostazione | Cosa fa | Predefinito |
| --- | --- | --- |
| **Nuovi tentativi dopo un errore** | Un piano che non riesce viene riprovato questo numero di volte (0, 1 o 2). Se un nuovo tentativo riesce, il piano conta come **Riuscito, instabile**. | 1 |
| **Pazienza (secondi)** | Quanto un passaggio aspetta un elemento o una verifica prima di non riuscire, da 1 a 60. | Vuoto: 10 secondi per un’azione, 5 per una verifica |
| **Fermati dopo questo numero di errori** | L’esecuzione si ferma appena questo numero di risultati (un piano su un browser e un dispositivo) non è riuscito. | Vuoto: l’esecuzione arriva fino alla fine |

:::tip
Aumenta la **Pazienza** se il tuo sito è lento, per esempio un server di prova. Non aggiungere invece dei passaggi **Attendi un momento**: ogni passaggio aspetta già che la pagina sia pronta.
:::

## Cosa vede il sito del visitatore

Per provare il tuo sito in un’altra lingua o un altro fuso orario, o in modalità scura, compila **Cosa vede il sito del visitatore** nelle **Impostazioni del progetto**. Per un grande schermo di computer, o il vero Google Chrome o Microsoft Edge, imposta **Dimensioni dello schermo del computer** o **I piani Chromium girano in** sotto **Browser e dispositivi**. Valgono per ogni piano. Vedi [Cosa vede il sito del visitatore](/allgreen/it/reference/project-settings/#cosa-vede-il-sito-del-visitatore).

## Risultati instabili

Un piano che non è riuscito una volta, poi è riuscito a un nuovo tentativo, mostra **Riuscito, instabile**. Funziona, ma non in modo affidabile. Il report li conta: «1 piano è riuscito solo al secondo tentativo».

Cause frequenti:

- Il sito a volte è lento. Aumenta la **Pazienza**.
- Un passaggio agisce troppo presto, prima che la pagina sia pronta. Aggiungi prima di quel passaggio un **Attendi che…** un elemento compaia.
- Un passaggio indica un elemento in modo troppo vago, e a volte ne prende un altro. Rendilo più preciso.

Per verificare una correzione, usa **Esegui in un altro modo…**, poi **Ripetilo**, 10 volte.

## Cronologia delle esecuzioni

La pagina **Esecuzioni** elenca ogni esecuzione, dalla più recente: **Tutto verde**, **Non riuscita**, **In corso** o **Interrotta** (un’esecuzione fermata prima della fine, per esempio perché Allgreen è stato chiuso). Fai clic su un’esecuzione per aprire il suo report.

Anche la pagina Piani mostra, per ogni piano, quando è riuscito o non è riuscito l’ultima volta.

Ogni esecuzione viene conservata con i suoi screenshot, video e file scaricati. Con la riga di comando, le esecuzioni sono conservate in `.allgreen/runs/` nella cartella del tuo progetto: elimina le cartelle delle vecchie esecuzioni per liberare spazio. Vedi [dove sono conservati i file](/allgreen/it/help/faq/#dove-sono-conservati-i-miei-file).

:::note[Dietro le quinte]
Un’esecuzione è [`playwright test`](https://playwright.dev/docs/test-cli) sul tuo computer. Ogni coppia browser e dispositivo è un [progetto](https://playwright.dev/docs/test-projects#configure-projects-for-multiple-browsers) Playwright, che usa i [browser](https://playwright.dev/docs/browsers) di Playwright e la sua [emulazione dei dispositivi](https://playwright.dev/docs/emulation#devices). **Nuovi tentativi dopo un errore** è [`retries`](https://playwright.dev/docs/api/class-testconfig#test-config-retries) (vedi [Retries](https://playwright.dev/docs/test-retries)), **Pazienza** imposta [`actionTimeout`](https://playwright.dev/docs/api/class-testoptions#test-options-action-timeout) e il [timeout di `expect`](https://playwright.dev/docs/test-timeouts#expect-timeout), **Fermati dopo questo numero di errori** è [`maxFailures`](https://playwright.dev/docs/api/class-testconfig#test-config-max-failures), e **Ripetilo** è [`repeatEach`](https://playwright.dev/docs/api/class-testconfig#test-config-repeat-each). **Guardalo in una finestra del browser** disattiva [`headless`](https://playwright.dev/docs/api/class-testoptions#test-options-headless).
:::
