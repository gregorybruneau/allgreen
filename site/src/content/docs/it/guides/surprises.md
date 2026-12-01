---
title: Imprevisti
description: Chiudi i banner dei cookie e le finestre a comparsa ogni volta che compaiono, e fai fallire un piano quando la pagina ha un errore.
sidebar:
  order: 8
---

Alcune cose possono succedere su qualsiasi pagina, in qualsiasi momento: un banner dei cookie, una finestra «Iscriviti alla nostra newsletter», una bolla di chat. Scrivere un passaggio per loro in ogni piano sarebbe faticoso, e non compaiono sempre. La parte **Imprevisti** delle **Impostazioni del progetto** le gestisce una volta sola, per tutti i piani.

## Chiudi un banner ogni volta che compare

1. Apri **Impostazioni del progetto** e vai a **Imprevisti**.
2. Fai clic su **Aggiungi qualcosa da chiudere ogni volta che compare**.
3. In **Quando compare questo (un banner dei cookie, una finestra della newsletter…)**, descrivi qualcosa che compare solo quando c’è il banner, per esempio il titolo «Usiamo i cookie», o il banner stesso.
4. In **Fai clic qui per chiuderlo**, descrivi il pulsante che lo chiude, per esempio il pulsante «Accetta tutto».
5. Fai clic su **Salva**.

Li descrivi tutti e due come l’elemento di un passaggio (vedi [la guida sugli elementi](/allgreen/it/guides/elements/)).

Da ora in poi, in ogni piano, su ogni browser e dispositivo: ogni volta che quel banner è d’intralcio prima che un passaggio agisca sulla pagina, Allgreen fa prima clic sul pulsante di chiusura, poi continua con il passaggio. Se il banner non compare mai, non succede niente, e il piano non fallisce. Funziona anche in una scheda aperta da un clic.

Puoi aggiungerne fino a 10. Per toglierne uno, fai clic sul pulsante di rimozione accanto.

:::tip
Scegli un pulsante di chiusura che sia sempre presente nel banner, come «Accetta tutto» o «Chiudi». Se è ambiguo, i clic possono non riuscire: restringilo con una zona o una posizione, come in qualsiasi passaggio.
:::

:::note
Non aggiungere anche un passaggio che fa clic sullo stesso banner nei tuoi piani: una volta che Allgreen l’ha chiuso, quel passaggio non lo troverebbe più.
:::

## Fai fallire il passaggio quando la pagina ha un errore

Una pagina può avere errori nel proprio codice (JavaScript): un pulsante che non fa niente, una parte della pagina che non si carica mai. I visitatori non vedono l’errore in sé, solo che qualcosa non va.

Attiva **Passaggio non riuscito se la pagina ha un errore** per scoprirli. Allora, quando la pagina ha un errore mentre un passaggio è in corso, **quel passaggio non riesce**, con il messaggio:

> La pagina ha avuto un errore: «…il messaggio dell’errore…».

Vale su tutte le schede del piano. È disattivato per impostazione predefinita perché molti siti hanno errori innocui. Attivalo se il tuo sito non dovrebbe averne nessuno.

:::tip
Se un piano inizia a non riuscire dopo che l’hai attivato, mostra il messaggio di errore a uno sviluppatore: spesso è un problema vero passato inosservato.
:::
