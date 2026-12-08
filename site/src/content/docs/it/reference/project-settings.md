---
title: Impostazioni del progetto
description: Ogni impostazione del progetto, e cosa contiene la cartella di un progetto.
sidebar:
  order: 4
---

Apri **Impostazioni del progetto** nella barra laterale. Le impostazioni sono in cinque schede, ognuna con una riga che dice a cosa serve. Cambia ciò che ti serve, poi fai clic su **Salva** nella barra in fondo alla pagina, sempre visibile. Finché le modifiche non sono salvate, la barra dice **Modifiche non salvate**, e **Annulla le modifiche** rimette le impostazioni salvate. Le impostazioni valgono per ogni piano del progetto.

## Il sito

![La scheda Il sito: nome del progetto, indirizzo del sito, piano di accesso e accesso protetto](../../../../assets/screens/it/settings-site.png)

| Impostazione | Cos’è | Predefinito |
| --- | --- | --- |
| **Nome del progetto** | Il nome mostrato in Allgreen, da 1 a 120 caratteri. | |
| **Indirizzo del sito** | L’indirizzo da cui parte ogni piano, per esempio `https://shop.example.com`. Deve iniziare con `http://` o `https://`, e non deve contenere un nome utente né una password. Un passaggio **Vai a una pagina** ci aggiunge il suo indirizzo della pagina: `/cart` apre `https://shop.example.com/cart`. | |
| **Piano di accesso** | Un piano che viene eseguito prima degli altri, così partono con l’accesso già fatto. | **Nessuno** |

Sotto **Accesso protetto**, due interruttori:

| Impostazione | Cos’è | Predefinito | Playwright |
| --- | --- | --- | --- |
| **Il sito chiede una password prima di mostrare qualcosa** | Per un sito dietro una finestra di accesso del browser (autenticazione HTTP «Basic»). Compila allora **Nome utente**, e in **Password** il nome del segreto che contiene la password. | Disattivato | [`httpCredentials`](https://playwright.dev/docs/api/class-testoptions#test-options-http-credentials) |
| **Accetta un certificato di cui il browser non si fida** | Apre un sito il cui certificato è rifiutato dal browser, come un server di test o di staging con certificato autofirmato. Mai per un sito reale: lì, un certificato non attendibile è un problema da vedere. | Disattivato | [`ignoreHTTPSErrors`](https://playwright.dev/docs/api/class-testoptions#test-options-ignore-https-errors) |

Vedi [Segreti e accesso](/allgreen/it/write/sign-in-and-secrets/).

## Browser e dispositivi

![La scheda Browser e dispositivi](../../../../assets/screens/it/settings-browsers.png)

| Impostazione | Cos’è | Predefinito | Playwright |
| --- | --- | --- | --- |
| **Browser** | Chromium, Firefox e WebKit (il motore su cui è costruito Safari). Almeno uno. | | |
| **I piani Chromium girano in** | Compare quando Chromium è selezionato. **Chromium (scaricato da Allgreen)**, **Google Chrome installato su questo computer** o **Microsoft Edge installato su questo computer**. I piani Firefox e WebKit non cambiano. Chrome o Edge deve essere installato: altrimenti l’esecuzione non riesce e lo dice. | **Chromium (scaricato da Allgreen)** | [`channel`](https://playwright.dev/docs/api/class-testoptions#test-options-channel) |
| **Dispositivi** | **Computer** (una finestra desktop) e qualsiasi telefono o tablet che Playwright conosce. Almeno uno. Telefoni e tablet sono emulati, non veri. | | |
| **Dimensioni dello schermo del computer** | **Larghezza** (da 320 a 3840) e **Altezza** (da 320 a 2400) del dispositivo **Computer**, in pixel. Compila entrambe, o nessuna. Telefoni e tablet mantengono le proprie. | Vuoto: 1440 × 900 | [`viewport`](https://playwright.dev/docs/api/class-testoptions#test-options-viewport) |

Ogni piano viene eseguito su ogni browser con ogni dispositivo. Firefox non sa emulare i telefoni: quei risultati mostrano **N/D**. Vedi [Eseguire i tuoi piani](/allgreen/it/run/running/).

## Cosa vede il sito del visitatore

![La scheda di ciò che il sito vede del visitatore: lingua, fuso orario, aspetto, animazioni ridotte](../../../../assets/screens/it/settings-visitor.png)

Come il browser si presenta al tuo sito, in tutti i piani: nelle esecuzioni e nel codice Playwright che esporti.

| Impostazione | Cos’è | Predefinito | Playwright |
| --- | --- | --- | --- |
| **Lingua del browser** | La lingua che il browser chiede al sito, e quella in cui si scrivono date e numeri: `it-IT`, `en-US`, o solo `it`. | Vuoto: quella del browser (inglese) | [`locale`](https://playwright.dev/docs/api/class-testoptions#test-options-locale) |
| **Fuso orario** | Il luogo di cui il browser segue l’ora, scelto da un elenco in cui puoi cercare, per esempio `Europe/Rome`. | **Quello del computer** | [`timezoneId`](https://playwright.dev/docs/api/class-testoptions#test-options-timezone-id) |
| **Aspetto** | **Come sceglie il sito**, **Chiaro** o **Scuro**: il browser chiede al sito il suo aspetto chiaro o scuro, come quando il sistema è impostato così. | **Come sceglie il sito** | [`colorScheme`](https://playwright.dev/docs/api/class-testoptions#test-options-color-scheme) |
| **Riduci le animazioni** | Un interruttore: il browser chiede al sito di togliere le animazioni, come chi le disattiva nelle impostazioni del sistema. | Disattivato | [`reducedMotion: 'reduce'`](https://playwright.dev/docs/api/class-testoptions#test-options-reduced-motion) |

## Banner e imprevisti

![La scheda Banner e imprevisti: un banner dei cookie da chiudere, descritto dal suo testo e dal pulsante Consent](../../../../assets/screens/it/settings-surprises.png)

| Impostazione | Cos’è |
| --- | --- |
| **Banner 1**, **Banner 2**… | Ogni banner è una scheda con **Quando compare questo (un banner dei cookie, una finestra della newsletter…)** e **Fai clic qui per chiuderlo**: qualcosa che può comparire su qualsiasi pagina, e l’elemento che lo chiude. Allgreen lo chiude ogni volta che è d’intralcio, in ogni piano. **Aggiungi qualcosa da chiudere ogni volta che compare** ne aggiunge uno, fino a 10; il pulsante di eliminazione su una scheda lo rimuove. |
| **Passaggio non riuscito se la pagina ha un errore** | Un interruttore: un errore nel codice della pagina stessa fa fallire il passaggio in cui è avvenuto. Disattivato per impostazione predefinita. |

Vedi [Banner e imprevisti](/allgreen/it/run/surprises/).

## Esecuzione

![La scheda Esecuzione: nuovi tentativi dopo un fallimento, pazienza, stop dopo tanti fallimenti](../../../../assets/screens/it/settings-running.png)

| Impostazione | Cos’è | Predefinito |
| --- | --- | --- |
| **Nuovi tentativi dopo un errore** | 0, 1 o 2. Un piano che non riesce viene riprovato questo numero di volte prima di contare come non riuscito, o come **Riuscito, instabile** se un nuovo tentativo riesce. | 1 |
| **Pazienza (secondi)** | Quanto un passaggio aspetta un elemento o una verifica prima di non riuscire, da 1 a 60. | Vuoto: 10 secondi per un’azione, 5 per una verifica |
| **Fermati dopo questo numero di errori** | L’esecuzione si ferma dopo questo numero di risultati non riusciti. | Vuoto: l’esecuzione arriva fino alla fine |

Alcuni limiti sono fissi: aprire una pagina può richiedere fino a 30 secondi, e un tentativo di un piano fino a 2 minuti.

## La cartella del progetto

Un progetto è una cartella sul tuo computer. Allgreen tiene tutto ciò che gli serve in una cartella `allgreen` al suo interno:

```
your-project/
└── allgreen/
    ├── project.json         the project settings
    ├── plans/               one file per plan, such as checkout.json
    ├── files/               the files your plans upload
    ├── references/          the reference images of "looks the same" checks
    ├── secrets.local.json   secret values (command line only)
    └── .gitignore           keeps secrets.local.json out of Git
```

- **`plans/`**: ogni piano è un file `.json`. Il nome del suo file (senza `.json`) è il modo in cui la riga di comando lo indica, per esempio `allgreen run checkout`.
- **`files/`**: quando un passaggio carica un file, Allgreen lo copia qui, così il piano lo trova su qualsiasi computer.
- **`references/`**: un’immagine per verifica, browser, dispositivo e sistema, creata dalla prima esecuzione di ogni verifica «ha lo stesso aspetto».
- **`secrets.local.json`**: solo con la riga di comando. L’app desktop tiene invece i segreti nel portachiavi del tuo computer.

Puoi condividere la cartella `allgreen` con il tuo team, per esempio in Git o in una cartella sincronizzata, ma **non condividere mai `secrets.local.json`**.

Le esecuzioni sono tenute separate dai piani: in `.allgreen/runs/` accanto ad `allgreen/` con la riga di comando, o nella cartella dei dati dell’app con l’app desktop. Vedi [dove sono conservati i file](/allgreen/it/help/faq/#dove-sono-conservati-i-miei-file).

:::caution
`.allgreen/` contiene tracce, screenshot e sessioni di accesso salvate, che possono contenere segreti in chiaro. Non condividerla.
:::
