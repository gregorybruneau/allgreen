---
title: Cos’è Allgreen
description: "Le poche parole che Allgreen usa: progetto, piano, passaggio, verifica, esecuzione, report, segreto, piano di accesso."
sidebar:
  order: 1
---

Allgreen è un’interfaccia grafica per Playwright: un’app per testare il tuo sito web senza scrivere codice. Descrivi cosa fa un visitatore, in parole semplici; Allgreen lo fa in browser veri e ti dice, in parole semplici, cosa ha funzionato e cosa no.

Dietro le quinte, tutto quello che crei è un normale test [Playwright](https://playwright.dev/). Non serve conoscere Playwright. Per uno sviluppatore, [Per gli sviluppatori](/allgreen/it/teams/for-developers/) dà la parola di Playwright per ognuna di queste.

## Le parole, in un colpo d’occhio

- **Progetto**: il tuo sito web, il suo indirizzo, e i browser e i dispositivi su cui testarlo.
  - **Piano**: un percorso sul sito, come «Comprare una tazza» o «Accedere».
    - **Passaggio**: una cosa che fa un visitatore, come Fare clic sul pulsante «Aggiungi al carrello».
    - **Verifica**: una cosa che deve essere vera, come Verificare che «1 articolo» sia visibile.
  - **Piano di accesso**: il piano che fa l’accesso, eseguito prima degli altri.
  - **Segreti**: password e altri valori tenuti separati dai piani.
- **Esecuzione**: ogni piano, su ogni browser e dispositivo del progetto.
  - **Report**: il risultato di un’esecuzione, una riga per piano, una colonna per browser e dispositivo.

## Progetto

Un **progetto** è il sito web che testi: il suo **Indirizzo del sito**, i browser (Chromium, Firefox, WebKit) e i dispositivi (un computer, telefoni, tablet) su cui lo testi, e qualche impostazione di esecuzione. Vive in una cartella `allgreen`, con i tuoi piani, così puoi copiarlo, condividerlo o tenerlo in git.

Vedi [Il tuo primo progetto](/allgreen/it/start/first-project/) e [Impostazioni del progetto](/allgreen/it/reference/project-settings/).

## Piano

Un **piano** è un percorso sul tuo sito, dall’inizio alla fine: andare al negozio, aggiungere una tazza al carrello, verificare che il carrello dica «1 articolo». Ogni piano è un file in `allgreen/plans/`.

Vedi [Il tuo primo piano](/allgreen/it/start/first-plan/).

## Passaggio

Un **passaggio** è una cosa che fa un visitatore: andare a una pagina, fare clic su un pulsante, compilare un campo, scegliere in un elenco. Lo scegli dai menu, e Allgreen te lo mostra come una frase. La maggior parte dei passaggi agisce su un **elemento** della pagina, che descrivi come lo descriveresti a un collega: «il pulsante **Accedi**».

Vedi [Scrivere i passaggi](/allgreen/it/write/steps/) e [Trovare l’elemento giusto](/allgreen/it/write/elements/).

## Verifica

Una **verifica** è un passaggio che riesce o non riesce: «il messaggio di conferma è visibile», «l’indirizzo finisce con /grazie», «la pagina ha lo stesso aspetto dell’ultima volta». Sono le verifiche a rendere utile un piano: senza di loro, un piano dimostra solo che i clic hanno funzionato.

Vedi [Verifiche](/allgreen/it/write/checks/) e [Verifiche dell’aspetto](/allgreen/it/write/looks/).

## Esecuzione

Un’**esecuzione** fa girare i tuoi piani in browser veri, sul tuo computer, su **ogni browser con ogni dispositivo** del progetto.

Vedi [Eseguire i piani](/allgreen/it/run/running/).

## Report

Il **report** mostra il risultato di un’esecuzione in parole semplici: una riga per piano, una colonna per browser e dispositivo, e **Riuscito** o **Non riuscito** in ogni casella. Una casella non riuscita indica il passaggio che non è riuscito, dice perché in una frase, e mostra uno screenshot, un video e la traccia.

Vedi [Eseguire e leggere il report](/allgreen/it/start/run-and-report/) e [Capire un errore](/allgreen/it/run/understand-a-failure/).

## Segreto

Un **segreto** è un valore che un piano usa ma che non deve esservi scritto: una password, un numero di carta per un pagamento di prova. I piani lo usano con il suo nome (per esempio `PASSWORD`); il suo valore resta sul tuo computer, e non viene mai mostrato né esportato.

Vedi [Segreti e accesso](/allgreen/it/write/sign-in-and-secrets/).

## Piano di accesso

Il **piano di accesso** è il piano che fa l’accesso. Viene eseguito per primo, e ogni altro piano parte con l’accesso già fatto grazie alla sessione che ha aperto, così scrivi i passaggi di accesso una volta sola.

Vedi [Il piano di accesso](/allgreen/it/write/sign-in-and-secrets/#il-piano-di-accesso).

## Avanti

[Installa Allgreen](/allgreen/it/start/install/).
