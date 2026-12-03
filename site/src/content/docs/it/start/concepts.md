---
title: Cos’è Allgreen
description: "Le poche parole che Allgreen usa: progetto, piano, passaggio, verifica, esecuzione, report, segreto, piano di accesso."
sidebar:
  order: 1
---

Allgreen è un’interfaccia grafica per Playwright: un’app per testare il tuo sito web senza scrivere codice. Descrivi cosa fa un visitatore; Allgreen lo fa in browser veri e ti dice cosa ha funzionato.

Dietro le quinte, tutto quello che crei è un normale test [Playwright](https://playwright.dev/). Non serve conoscere Playwright. Per uno sviluppatore, [Per gli sviluppatori](/allgreen/it/teams/for-developers/) dà la parola di Playwright per ognuna di queste.

## Le parole, in un colpo d’occhio

- **[Progetto](/allgreen/it/start/first-project/)**: il tuo sito web, il suo indirizzo, e i browser e i dispositivi su cui testarlo. Vive in una cartella `allgreen` con i tuoi piani.
  - **[Piano](/allgreen/it/start/first-plan/)**: un percorso sul sito, come «Comprare una tazza» o «Accedere». Un file per piano.
    - **[Passaggio](/allgreen/it/write/steps/)**: una cosa che fa un visitatore, come Fare clic sul pulsante «Aggiungi al carrello». Agisce su un [elemento](/allgreen/it/write/elements/) della pagina, chiamato come lo chiameresti a un collega.
    - **[Verifica](/allgreen/it/write/checks/)**: una cosa che deve essere vera, come Verificare che «1 articolo» sia visibile. Senza verifiche, un piano dimostra solo che i clic hanno funzionato.
  - **[Piano di accesso](/allgreen/it/write/sign-in-and-secrets/#il-piano-di-accesso)**: il piano che fa l’accesso. Viene eseguito per primo, e gli altri partono con l’accesso già fatto.
  - **[Segreti](/allgreen/it/write/sign-in-and-secrets/)**: password e altri valori che i piani usano per nome. Il loro valore resta sul tuo computer.
- **[Esecuzione](/allgreen/it/run/running/)**: ogni piano, su ogni browser e dispositivo del progetto, in browser veri sul tuo computer.
  - **[Report](/allgreen/it/start/run-and-report/)**: il risultato di un’esecuzione, una riga per piano, una colonna per browser e dispositivo, ogni errore spiegato in una frase.

## Avanti

[Installa Allgreen](/allgreen/it/start/install/).
