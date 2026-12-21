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

Per leggerlo, vedi [Eseguire e leggere il report](/allgreen/it/start/run-and-report/#i-risultati) e [Capire un errore](/allgreen/it/run/understand-a-failure/).

Dalla riga di comando, `allgreen run` fa la stessa cosa: vedi il [riferimento della riga di comando](/allgreen/it/reference/cli/).

Per inviare il risultato di un’esecuzione a qualcuno, vedi [Condividere un rapporto](/allgreen/it/run/share-a-report/).

![Il menu accanto a Esegui tutti: uno screenshot a ogni passaggio, o filmare ogni piano](../../../../assets/screens/it/run-all-menu.png)

## Opzioni di esecuzione…

Nell’editor del piano, **Opzioni di esecuzione…** offre altri quattro modi di eseguire il piano aperto, e di conservare la sua rete anche quando riesce.

![La finestra Opzioni di esecuzione, con filmare scelto e Mostrare il puntatore spuntato](../../../../assets/screens/it/run-options.png)

### Guardalo in una finestra del browser

Scegli **Guardalo in una finestra del browser**, poi un **Browser** e un **Dispositivo**. Il piano viene eseguito in una finestra che puoi vedere, rallentato, su quel solo browser e dispositivo, senza nuovi tentativi. Utile per capire cosa fa davvero un piano.

Attiva **Passo dopo passo** per fermarti prima di ogni passaggio. Il report mostra il passaggio che sta per essere eseguito; fai clic su **Continua** per eseguirlo, o su **Esegui tutto** per lasciar andare il resto. La finestra del browser ti aspetta tutto il tempo che vuoi.

### Ripetilo

Scegli **Ripetilo** e **Quante volte** (da 2 a 10). Il piano viene eseguito quel numero di volte su ogni browser e dispositivo, senza nuovi tentativi, così vedi se riesce sempre o solo a volte.

### Uno screenshot a ogni passaggio

Scegli **Per un rapporto da inviare: uno screenshot a ogni passaggio**. Il piano viene eseguito su ogni browser e dispositivo, un po’ più lentamente, con uno screenshot dopo ogni passaggio. Per tutti i piani insieme, apri il menu accanto a **Esegui tutti** nella pagina **Piani**. Vedi [Condividere un rapporto](/allgreen/it/run/share-a-report/).

### Filmare ogni piano, eseguito come da una persona

Per il movimento (animazioni, effetti al passaggio del mouse, scorrimento), filma. Per il dettaglio di una pagina ferma, meglio uno screenshot a ogni passaggio: un video è compresso, uno screenshot resta più nitido.

Scegli **Filmarlo, eseguito come da una persona** per guardare poi che tutto si mostri e si muova come deve. Il piano viene eseguito su ogni browser e dispositivo, come da una persona: la pagina scorre morbida fino a ogni elemento, il mouse ci si sposta, il testo è digitato lettera per lettera e ogni passaggio finisce con una pausa perché le animazioni si concludano. È più lento e senza nuovo tentativo. Per tutti i piani insieme, apri il menu accanto a **Esegui tutti** nella pagina **Piani** e scegli **Filmare ogni piano, eseguito come da una persona** (il puntatore viene allora mostrato).

**Mostrare il puntatore**, spuntato per impostazione predefinita, disegna un punto che segue il mouse e si ingrandisce a ogni clic. Su un telefono o un tablet, è un dito. Non appare mai negli screenshot né nei confronti dell’aspetto.

Il report ottiene una parte **Video**: ogni piano su ogni browser e dispositivo, anche quelli superati, alla dimensione dello schermo. I video sono più fluidi con Chromium; con Firefox e WebKit, un movimento rapido può sembrare a scatti. Si guardano in Allgreen, nella pagina dell’esecuzione: il report esportato non li contiene. **Scaricare il video** ne tiene una copia da inviare.

Ciò che viene digitato si vede nei video, lettera per lettera: un campo password mostra dei punti, ma un segreto digitato in un campo normale è leggibile. Vedi [Come vengono custoditi i segreti](/allgreen/it/security/secrets/).

Se il progetto ha **Riduci le animazioni** attivo, i video non mostreranno le animazioni; Allgreen lo dice all’avvio.

![La parte Video di un report: un lettore per browser e dispositivo](../../../../assets/screens/it/videos.png)

### La rete di ogni piano

Un piano che non riesce conserva sempre la sua rete: ogni richiesta inviata dalla pagina e ogni risposta ricevuta, con contenuto e durata, in un file `.har`. Nel dettaglio del fallimento, **Scarica il file di rete (.har)** è accanto alla traccia, pronto da allegare a un ticket per gli sviluppatori, anche per un fallimento che non si riesce a ripetere.

Spunta **Conserva anche la rete dei piani riusciti (file .har)** per conservarla per ogni piano, e confrontare un fallimento con un’esecuzione che funziona. Funziona con tutti i modi di esecuzione qui sopra: filma un piano e conserva la sua rete, e un ticket li ha entrambi. Per tutti i piani insieme, la stessa casella è nel menu accanto a **Esegui tutti** nella pagina **Piani**: spuntala, poi scegli **Esegui tutti** o un modo del menu.

La parte **File di rete** del report elenca tutti i file: un **Scarica il file di rete** per piano, browser e dispositivo. Gli strumenti per sviluppatori di un browser lo aprono (in Chrome, Firefox o Edge, la scheda **Rete**, poi importa), come la maggior parte degli strumenti di ticket e assistenza. Una pagina piena di foto pesa circa 7 MB per visita, quindi un piano può dare un file di qualche decina di MB; la pagina **Esecuzioni** mostra lo spazio di ogni esecuzione, ed elimina le vecchie. Nell’app desktop, ogni download (un video, un file di rete) va nella cartella Download, e un messaggio propone **Mostra nella sua cartella**.

:::caution[Un file di rete contiene ciò che è stato inviato]
Il file conserva tutto ciò che la pagina ha inviato e ricevuto, compreso ciò che è stato digitato in un modulo, password comprese, e i cookie di sessione. Condividilo solo con una persona di fiducia. Vedi [Come sono conservati i segreti](/allgreen/it/security/secrets/).
:::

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

Per verificare una correzione, usa **Opzioni di esecuzione…**, poi **Ripetilo**, 10 volte.

## Cronologia delle esecuzioni

La pagina **Esecuzioni** elenca ogni esecuzione, dalla più recente: **Tutto verde**, **Non riuscita**, **In corso** o **Interrotta** (un’esecuzione fermata prima della fine, per esempio perché Allgreen è stato chiuso). Fai clic su un’esecuzione per aprire il suo report.

![La pagina Esecuzioni: lo spazio occupato, poi ogni esecuzione con il suo peso e il cestino](../../../../assets/screens/it/runs-list.png)

Anche la pagina Piani mostra, per ogni piano, quando è riuscito o non è riuscito l’ultima volta.

Ogni esecuzione viene conservata con i suoi screenshot, video e file scaricati. La pagina **Esecuzioni** mostra lo spazio occupato da ciascuna: elimina quelle che non ti servono più con il cestino accanto. Nell’app desktop, **Apri la cartella** le mostra nel tuo gestore di file, una cartella per esecuzione. Con la riga di comando, le esecuzioni sono conservate in `.allgreen/runs/` nella cartella del tuo progetto: elimina le cartelle delle vecchie esecuzioni per liberare spazio. Vedi [dove sono conservati i file](/allgreen/it/help/faq/#dove-sono-conservati-i-miei-file).

Per le impostazioni di Playwright dietro a queste, vedi [Per gli sviluppatori](/allgreen/it/teams/for-developers/#impostazioni-in-playwright).
