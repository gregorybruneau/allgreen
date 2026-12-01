---
title: Scrivi i passaggi
description: Tutti i tipi di passaggio che puoi aggiungere a un piano, e come modificare, spostare ed eliminare i passaggi.
sidebar:
  order: 1
---

Un piano è un elenco di passaggi. Li aggiungi uno alla volta con **Aggiungi un passaggio**, che apre una finestra con tutti i tipi di passaggio, in quattro gruppi. Scrivi una parola nella casella di ricerca in alto (come «clic», «verifica» o «indirizzo») per trovarne uno in fretta.

![La finestra «Aggiungi un passaggio»](../../../../assets/screens/it/add-step.png)

## Vai da qualche parte

| Passaggio | Cosa fa |
| --- | --- |
| **Vai a una pagina** | Apre una pagina del sito, per esempio `/cart`. Di solito è il primo passaggio di un piano. |
| **Torna indietro** | Torna alla pagina precedente, come il pulsante Indietro del browser. |
| **Vai avanti** | Va di nuovo avanti dopo essere tornato indietro. |
| **Ricarica la pagina** | Carica di nuovo la pagina, come il pulsante Ricarica del browser. |
| **Torna alla prima scheda** | Dopo un clic che ha aperto una nuova scheda, torna alla scheda in cui è partito il piano. |
| **Attendi che…** | Aspetta che un elemento compaia o scompaia, fino a un certo numero di secondi (da 1 a 120). |
| **Attendi un momento** | Fa una pausa di durata fissa, in millisecondi (1000 = 1 secondo, al massimo 30000). |

:::tip[Evita le pause fisse]
Ogni passaggio aspetta già che la pagina sia pronta. Usa **Attendi che…** quando qualcosa di lento deve comparire o sparire (un’icona di caricamento), e **Attendi un momento** solo come ultima risorsa.
:::

## Agisci sulla pagina

| Passaggio | Cosa fa |
| --- | --- |
| **Clic** | Fa clic su un pulsante, un link, una scheda o qualsiasi altro elemento. In **Tipo di clic**: **Clic singolo**, **Doppio clic** o **Clic destro**. |
| **Passa il mouse su un elemento** | Sposta il mouse su un elemento senza fare clic: menu che si aprono al passaggio del mouse, suggerimenti. |
| **Compila un campo** | Digita un testo in un campo: email, ricerca, password. Lascia vuoto **Testo da digitare** per svuotare il campo. |
| **Scegli in un elenco** | Sceglie un’opzione in un elenco a discesa, per esempio un paese o una taglia. Spunta **Più opzioni** per un elenco che ne consente diverse. |
| **Spunta o togli la spunta** | Spunta o toglie la spunta a una casella, o sceglie un pulsante di opzione. In **Lascia la casella**: **Spuntata** o **Non spuntata**. |
| **Premi un tasto** | Preme un tasto come `Enter`, `Tab`, `Escape` o `ArrowDown`, sulla pagina o, con **Premilo in un elemento preciso**, in un campo dato. |
| **Carica un file** | Invia un file tramite un modulo, per esempio un CV o una foto. |
| **Trascina e rilascia** | Trascina un elemento (**L’elemento da trascinare**) e lo rilascia su un altro (**Rilascialo su**). |
| **Scorri fino a un elemento** | Scorre finché un elemento non è sullo schermo. |
| **Scorri la pagina** | Scorre tutta la pagina **Giù** o **Su** di 1-20 schermate: per caricare altri risultati o arrivare in fondo. |
| **Metti il cursore su un elemento** | Mette il cursore in un elemento senza farci clic. |
| **Tocca un elemento** | Tocca un elemento con un dito, su un telefono o un tablet. Su un computer, ci fa clic. |
| **Rispondi alla prossima finestra di dialogo** | Dice come rispondere alla prossima finestra di dialogo del browser («Sei sicuro?»): **Accetta (OK)** o **Rifiuta (Annulla)**, con un **Testo da digitare** facoltativo quando la finestra fa una domanda. Mettilo **prima** del clic che fa comparire la finestra. |

:::note[Alcuni campi reagiscono a ogni tasto]
Una casella di ricerca che suggerisce mentre scrivi può ignorare un testo inserito tutto in una volta. In **Compila un campo**, spunta **Digita tasto per tasto (per i campi che reagiscono a ogni tasto)**.
:::

### Cosa fa un clic dopo

Un passaggio **Clic** ha un’impostazione **Cosa fa il clic**:

- **Nient’altro**: il caso normale.
- **Apre una nuova scheda (i passaggi successivi avvengono lì)**: i passaggi successivi agiscono sulla nuova scheda. Usa **Torna alla prima scheda** per tornare indietro.
- **Scarica un file**: il piano aspetta il download. In **Il suo nome contiene (facoltativo)**, puoi verificarne il nome, per esempio `fattura` o `.pdf`. Il file viene conservato nel report.

## Verifica

Le verifiche sono ciò che rende utile un piano: riescono o non riescono. La finestra propone tre famiglie:

- **Verifica un elemento**: un elemento è visibile, nascosto, contiene un testo, è attivo, spuntato, vuoto…
- **Verifica la pagina**: il suo indirizzo, il suo titolo, la sua ultima finestra di dialogo, o il suo aspetto.
- **Verifica un campo**: il valore contenuto in un campo.

Dopo aver scelto una famiglia, scegli la verifica precisa in **Cosa si verifica**. Vedi [Verifiche](/allgreen/it/guides/checks/) per tutte, e [Verifiche dell’aspetto](/allgreen/it/guides/looks/) per confrontare l’aspetto di una pagina.

## Conserva una traccia

| Passaggio | Cosa fa |
| --- | --- |
| **Fai uno screenshot** | Scatta un’immagine in questo punto del piano. Dagli un **Nome dello screenshot**, come `Carrello pieno`, per ritrovarlo nel report. In **Cosa catturare**: **Ciò che è sullo schermo**, **Tutta la pagina** o **Un elemento**. |

## Modifica, sposta ed elimina i passaggi

Ogni passaggio si mostra come una frase, per esempio: Fare clic sul pulsante «Aggiungi al carrello».

- **Modifica** apre i campi del passaggio; **Chiudi** lo richiude nella sua frase. Si apre un passaggio alla volta.
- **Cosa fare**, in cima a un passaggio aperto, cambia il suo tipo. Quello che ha ancora senso viene mantenuto: l’elemento, il testo digitato, l’indirizzo.
- I pulsanti a freccia spostano un passaggio su o giù.
- Il pulsante del cestino elimina un passaggio.

Non viene salvato niente finché non scegli **Salva**. Un passaggio con un problema mostra **Da correggere**, e il campo da correggere dice perché.

![Un passaggio aperto con i suoi campi](../../../../assets/screens/it/step-fields.png)

## Usa un segreto

Una password non va scritta in un piano: i piani sono file che potresti condividere. Tienila invece come **segreto**.

1. In un passaggio **Compila un campo** (o **Scegli in un elenco**, o una verifica del valore di un campo), spunta **Usa un segreto**.
2. In **Segreto**, scegli un segreto o scrivi un nuovo nome, in maiuscolo, per esempio `PASSWORD`.
3. Se il segreto non ha ancora un valore, compare un campo **Valore di PASSWORD**: scrivi il valore e scegli **Imposta**. Viene salvato subito, solo su questo computer, e non viene più mostrato.

Il passaggio allora si legge con dei pallini al posto del valore, per esempio: Compilare «Password» con ••••.

Puoi anche aggiungere, cambiare o cancellare i segreti nella pagina **Segreti**.

![La pagina Segreti](../../../../assets/screens/it/secrets.png)

:::caution
Un segreto non compare mai nel report né nel piano. Ma un segreto digitato in un campo normale (non un campo password) si può leggere negli screenshot, nei video e nelle tracce dell’esecuzione.
:::

## Carica un file

In un passaggio **Carica un file**, scegli **Scegli un file…** e scegli il file sul tuo computer. Allgreen lo copia nel progetto (in `allgreen/files/`), così il piano lo trova su qualsiasi computer in cui va il progetto. Puoi scegliere più file.
