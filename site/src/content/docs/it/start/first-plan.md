---
title: Il tuo primo piano
description: Crea un piano, aggiungi qualche passaggio e una verifica, e salvalo.
sidebar:
  order: 3
---

Un **piano** è un breve scenario sul tuo sito, scritto passo dopo passo: vai a una pagina, fai clic su qualcosa, compila un campo, poi verifica che sia successa la cosa giusta.

In questo esempio, verifichi che un visitatore possa fare una ricerca nel negozio e trovare un prodotto.

## Crea il piano

1. Apri **Piani** nel menu.
2. In **Nome del nuovo piano**, scrivi un nome, per esempio `Cerca un prodotto`.
3. Scegli **Crea piano**.

![L’elenco dei piani](../../../../assets/screens/it/plans.png)

Il piano si apre nell’editor. Ha già un passaggio: **Andare a /**, la home page del tuo sito.

![Un piano aperto nell’editor](../../../../assets/screens/it/editor.png)

Ogni passaggio si legge come una frase. Scegli **Modifica** su un passaggio per vedere i suoi campi, e **Chiudi** per richiuderlo.

## Passaggio 1: vai a una pagina

Il primo passaggio va alla home page. Per partire da un’altra pagina, apri il passaggio e cambia **Indirizzo della pagina**: scrivi la fine dell’indirizzo, che inizia con `/`, per esempio `/shop`. L’indirizzo del sito invece viene dalle [impostazioni del progetto](/allgreen/it/start/first-project/).

## Passaggio 2: compila un campo

1. Scegli **Aggiungi un passaggio**. Una finestra elenca tutti i tipi di passaggio.
2. Scegli **Compila un campo**. Puoi anche scrivere «compila» nella casella di ricerca in alto.

   ![La finestra «Aggiungi un passaggio»](../../../../assets/screens/it/add-step.png)

3. Indica quale campo. Sotto **Riconoscilo da**, lascia **La sua etichetta**, e in **Testo da cercare** scrivi l’etichetta mostrata accanto al campo, per esempio `Cerca`.
4. In **Testo da digitare**, scrivi `tazza blu`.

Ora il passaggio si legge: Compilare «Cerca» con «tazza blu».

:::tip[Non sai come indicare l’elemento?]
Scegli **Scegli nella pagina**. Si apre una finestra sul tuo sito: fai clic lì sull’elemento, e Allgreen compila i campi per te. Vedi [Trova l’elemento giusto](/allgreen/it/guides/elements/).
:::

## Passaggio 3: fai clic su un pulsante

1. Scegli **Aggiungi un passaggio**, poi **Clic**.
2. **Riconoscilo da** è impostato su **Il suo tipo e il suo nome**, con **Tipo di elemento** impostato su **Pulsante**. In **Nome mostrato**, scrivi il testo del pulsante, per esempio `Cerca`.

Il passaggio si legge: Fare clic sul pulsante «Cerca».

## Passaggio 4: verifica il risultato

Un piano è utile quando verifica qualcosa. Qui verifichi che il prodotto compaia.

1. Scegli **Aggiungi un passaggio**, poi **Verifica un elemento**.
2. **Cosa si verifica** è impostato su **è visibile**. Lascialo così.
3. Indica quale elemento. Per un testo della pagina, imposta **Riconoscilo da** su **Il suo testo visibile**, e in **Testo da cercare** scrivi `Tazza blu`.

Il passaggio si legge: Verificare che «Tazza blu» sia visibile.

:::note
I passaggi aspettano la pagina da soli: un clic aspetta che il pulsante compaia, e una verifica aspetta qualche secondo che il testo compaia. Non devi aggiungere pause.
:::

## Salva

Scegli **Salva**. Vedi **Piano salvato**.

Se manca qualcosa, Allgreen dice quale passaggio e quale campo, e non salva. Correggi e salva di nuovo. Se esci dall’editor prima di salvare, Allgreen ti chiede se vuoi uscire senza salvare.

## E poi

[Esegui il tuo piano e leggi il report](/allgreen/it/start/run-and-report/).
