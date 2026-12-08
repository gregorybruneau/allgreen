---
title: Banner e imprevisti
description: Chiudi i banner dei cookie e le finestre a comparsa ogni volta che compaiono, e fai fallire un piano quando la pagina ha un errore.
sidebar:
  order: 3
---

Alcune cose possono succedere su qualsiasi pagina, in qualsiasi momento: un banner dei cookie, una finestra «Iscriviti alla nostra newsletter», una bolla di chat. Scrivere un passaggio per loro in ogni piano sarebbe faticoso, e non compaiono sempre. La scheda **Banner e imprevisti** delle **Impostazioni del progetto** se ne occupa una volta per tutte, per ogni piano.

## Chiudi un banner ogni volta che compare

1. Apri **Impostazioni del progetto** e vai su **Banner e imprevisti**.
2. Fai clic su **Aggiungi qualcosa da chiudere ogni volta che compare**.
3. In **Quando compare questo (un banner dei cookie, una finestra della newsletter…)**, descrivi qualcosa che compare solo quando c’è il banner, per esempio il titolo «Usiamo i cookie», o il banner stesso.
4. In **Fai clic qui per chiuderlo**, descrivi il pulsante che lo chiude, per esempio il pulsante «Accetta tutto».
5. Fai clic su **Salva**.

Li descrivi entrambi come l’elemento di un passaggio (vedi [la guida sugli elementi](/allgreen/it/write/elements/)).

Da quel momento, in ogni piano, su ogni browser e dispositivo: ogni volta che quel banner è d’intralcio prima che un passaggio agisca sulla pagina, Allgreen fa prima clic sul pulsante di chiusura, poi prosegue con il passaggio. Se il banner non compare mai, non succede niente, e il piano non fallisce. Funziona anche in una scheda aperta da un clic.

Ognuno compare come una scheda, **Banner 1**, **Banner 2**… Puoi aggiungerne fino a 10. Per rimuoverne uno, fai clic sul pulsante di eliminazione nella sua scheda.

:::tip
Scegli un pulsante di chiusura che c’è sempre nel banner, come «Accetta tutto» o «Chiudi». Se è ambiguo, i clic possono non riuscire: restringilo con una zona o una posizione, come in qualsiasi passaggio.
:::

:::note
Non aggiungere anche nei tuoi piani un passaggio che fa clic sullo stesso banner: una volta che Allgreen l’ha chiuso, quel passaggio non lo troverebbe più.
:::

![La scheda Banner e imprevisti: un banner dei cookie da chiudere, descritto dal suo testo e dal pulsante Consent](../../../../assets/screens/it/settings-surprises.png)

## Passaggio non riuscito se la pagina ha un errore

Una pagina può avere errori nel suo stesso codice: un pulsante che non fa niente, una parte della pagina che non si carica mai. I visitatori non vedono l’errore in sé, solo che qualcosa non va.

Attiva l’interruttore **Passaggio non riuscito se la pagina ha un errore**, sotto i banner, per accorgertene. Allora, quando la pagina ha un errore mentre un passaggio è in esecuzione, **quel passaggio non riesce**, con il messaggio:

> La pagina ha avuto un errore: «…il messaggio dell’errore stesso…».

Vale su ogni scheda del piano. È disattivato in partenza perché molti siti hanno errori innocui. Attivalo se il tuo sito non dovrebbe averne.

:::tip
Se un piano inizia a non riuscire dopo che l’hai attivato, mostra il messaggio di errore a uno sviluppatore: spesso è un problema vero passato inosservato.
:::

:::note[Dietro le quinte]
**Chiudi un banner ogni volta che compare** è [`page.addLocatorHandler`](https://playwright.dev/docs/api/class-page#page-add-locator-handler): Playwright fa il clic di chiusura ogni volta che il banner blocca un passaggio. **Passaggio non riuscito se la pagina ha un errore** ascolta l’[evento `weberror`](https://playwright.dev/docs/api/class-browsercontext#browser-context-event-web-error) del contesto del browser.
:::
