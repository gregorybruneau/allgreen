---
title: Segreti e accesso
description: Tieni le password fuori dai tuoi piani, fai l’accesso una volta per tutti i piani e supera la password di un sito.
sidebar:
  order: 6
---

Molti siti ti chiedono di accedere. Allgreen ti permette di farlo senza scrivere una password in un piano, e senza rifare l’accesso in ogni piano.

## Segreti

Un **segreto** è un valore privato che usano i tuoi piani: una password, un numero di carta, un codice. Un piano non contiene mai il valore stesso, solo il **nome** del segreto.

![La pagina Segreti](../../../../assets/screens/it/secrets.png)

### Nomi

Il nome di un segreto usa lettere maiuscole, cifre e trattini bassi, e inizia con una lettera: `PASSWORD`, `SITE_PASSWORD`, `CARD_NUMBER`. Quando scrivi un nome, gli spazi diventano `_` da soli.

### Aggiungi un segreto

Puoi aggiungere un segreto in due posti:

- **Nella pagina Segreti.** Apri **Segreti** nella barra laterale. Sotto **Aggiungi un segreto**, scrivi un **Nome** e un **Valore**, poi fai clic su **Aggiungi**.
- **Da un passaggio.** In un passaggio che scrive o sceglie un valore, attiva **Usa un segreto**. Scegli un nome in **Segreto**, o scrivine uno nuovo. Se non ha ancora un valore, compare un campo **Valore di …**: scrivi il valore e fai clic su **Imposta**. Viene salvato subito, solo su questo computer.

Questi passaggi possono usare un segreto: **Compila un campo**, **Scegli in un elenco**, **Verifica un campo** (il suo valore) e **Verifica un elemento** (ha un attributo).

Nella pagina Segreti, ogni segreto mostra **Valore salvato** o **Ancora nessun valore**. Per cambiare un valore, scrivilo nella sua riga e fai clic su **Imposta**. **Cancella** toglie il valore.

:::note
Se un piano usa un segreto senza valore, l’esecuzione non parte. Allgreen indica i segreti mancanti e propone **Apri Segreti**.
:::

### Dove sono conservati i segreti

I segreti non lasciano mai il tuo computer, e Allgreen non li invia mai da nessuna parte.

- **Nell’app desktop**, sono conservati nel portachiavi del tuo computer (l’archivio delle password del sistema).
- **Con la riga di comando**, sono conservati in `allgreen/secrets.local.json`, nella cartella del progetto. Allgreen contrassegna quel file perché Git lo escluda. Non condividerlo.

### Mai mostrati

Una volta salvato, un valore non viene più mostrato, nemmeno a te. Se lo dimentichi, impostane uno nuovo.

Nell’editor dei piani e nei report, un passaggio che usa un segreto mostra `••••` al posto del valore, per esempio: Compilare «Password» con ••••. I report e i messaggi della riga di comando non contengono mai i valori dei segreti.

:::caution
Uno screenshot mostra quello che mostra la pagina. Un campo password mostra dei pallini, ma un segreto digitato in un campo normale si può leggere negli screenshot, nel video di un tentativo non riuscito e nella traccia. La traccia contiene tutto ciò che è stato digitato durante l’esecuzione: condividila solo con una persona di fiducia.
:::

### La registrazione trasforma le password in segreti

Quando usi **Registra nel browser** e scrivi in un campo password, Allgreen non scrive nel piano quello che hai digitato. Lo tiene come segreto, con il nome del campo (un campo chiamato «Password» dà `PASSWORD`), e il passaggio usa quel segreto. Alla fine, la registrazione ti dice quali segreti ha creato.

## Il piano di accesso

La maggior parte dei piani ha bisogno che tu abbia fatto l’accesso. Invece di ripetere i passaggi di accesso in ogni piano, scrivili una volta, in un piano a parte:

1. Crea un piano, per esempio «Accesso», che va alla pagina di accesso, compila l’email e la password (con un segreto), fa clic sul pulsante e verifica che l’accesso sia fatto.
2. Apri **Impostazioni del progetto** e sceglilo come **Piano di accesso**. Fai clic su **Salva**.

Ora il piano di accesso **gira per primo**, su ogni browser e dispositivo. Allgreen conserva la sessione che ha aperto (i cookie che dicono «questa persona ha fatto l’accesso») e **ogni altro piano parte con l’accesso già fatto** grazie a lei. Nella pagina Piani, il piano mostra l’etichetta **Accesso**.

- Quando esegui un solo piano, gira anche il piano di accesso, per primo.
- Se il piano di accesso non riesce, gli altri piani non possono partire con l’accesso già fatto: compaiono come **Non eseguito**. Correggi prima il piano di accesso.
- Anche **Registra nel browser** parte con l’accesso già fatto, con la sessione dell’ultima esecuzione che ne ha salvata una. Se non ce n’è ancora nessuna, esegui prima i tuoi piani una volta.

:::tip
Termina il tuo piano di accesso con una verifica, come «Verifica che un elemento sia visibile» sul tuo nome o su un link «Esci». Così un accesso non riuscito viene scoperto subito lì, non più tardi in un altro piano.
:::

## Un sito che chiede subito una password

Alcuni siti di test mostrano una finestra di accesso del browser prima di qualsiasi altra cosa (si chiama autenticazione HTTP o «Basic»). Un piano non può compilare quella finestra, ma il progetto può risponderle per te:

1. Apri **Impostazioni del progetto**.
2. Attiva **Il sito chiede una password prima di mostrare qualcosa**.
3. Compila il **Nome utente**.
4. In **Password**, scegli o scrivi il nome di un segreto, per esempio `SITE_PASSWORD`.
5. Fai clic su **Salva**, poi dai un valore al segreto nella pagina **Segreti**.

Da allora ogni piano, su ogni browser e dispositivo, supera quella finestra.

:::note
Non mettere il nome utente e la password nell’**Indirizzo del sito** (come in `https://user:password@…`): Allgreen lo rifiuta. Usa invece questa impostazione.
:::
