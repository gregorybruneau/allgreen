---
title: Scrivere i passaggi
description: Ogni tipo di passaggio che puoi aggiungere a un piano, e come modificare, spostare ed eliminare i passaggi.
sidebar:
  order: 1
---

Un piano è un elenco di passaggi. Aggiungi ciascuno con **Aggiungi un passaggio**, che apre una finestra con ogni tipo di passaggio, in quattro gruppi. Digita una parola nella casella di ricerca in alto (come «clic», «verifica» o «indirizzo») per trovarne uno in fretta.

![La finestra «Aggiungi un passaggio»](../../../../assets/screens/it/add-step.png)

## Vai da qualche parte

| Passaggio | Cosa fa |
| --- | --- |
| **Vai a una pagina** | Apre una pagina del sito, per esempio `/cart`. Di solito il primo passaggio di un piano. |
| **Torna indietro** | Torna alla pagina precedente, come il pulsante Indietro del browser. |
| **Vai avanti** | Va di nuovo avanti dopo essere tornato indietro. |
| **Ricarica la pagina** | Carica di nuovo la pagina, come il pulsante Ricarica del browser. |
| **Torna alla prima scheda** | Dopo un clic che ha aperto una nuova scheda, torna alla scheda in cui il piano è iniziato. |
| **Attendi che…** | Attende che un elemento compaia o scompaia, fino a un certo numero di secondi (da 1 a 120). |
| **Attendi un momento** | Fa una pausa di un tempo fisso, in millisecondi (1000 = 1 secondo, al massimo 30000). |

:::tip[Evita le pause fisse]
Ogni passaggio aspetta già che la pagina sia pronta. Usa **Attendi che…** quando qualcosa di lento deve comparire o sparire (una rotellina di caricamento), e **Attendi un momento** solo come ultima risorsa.
:::

## Agisci sulla pagina

| Passaggio | Cosa fa |
| --- | --- |
| **Clic** | Fa clic su un pulsante, un link, una scheda o qualsiasi altro elemento. In **Tipo di clic**: **Clic singolo**, **Doppio clic** o **Clic destro**. |
| **Passa il mouse su un elemento** | Porta il mouse su un elemento senza cliccare: menu che si aprono al passaggio, suggerimenti. |
| **Compila un campo** | Digita un testo in un campo: email, ricerca, password. Lascia vuoto **Testo da digitare** per svuotare il campo. |
| **Scegli in un elenco** | Sceglie un’opzione in un elenco a discesa, per esempio un paese o una taglia. Spunta **Più opzioni** per un elenco che ne consente diverse. |
| **Spunta o togli la spunta** | Spunta o toglie la spunta a una casella, o sceglie un pulsante di opzione. In **Lascia la casella**: **Spuntata** o **Non spuntata**. |
| **Premi un tasto** | Preme un tasto come `Enter`, `Tab`, `Escape` o `ArrowDown`, nella pagina o, con **Premilo in un elemento preciso**, in un campo indicato. |
| **Carica un file** | Invia un file tramite un modulo, per esempio un CV o una foto. |
| **Trascina e rilascia** | Trascina un elemento (**L’elemento da trascinare**) e lo rilascia su un altro (**Rilascialo su**). |
| **Scorri fino a un elemento** | Scorre finché un elemento è sullo schermo. |
| **Scorri la pagina** | Scorre tutta la pagina **Giù** o **Su** da 1 a 20 schermate: per caricare altri risultati o arrivare in fondo. |
| **Metti il cursore su un elemento** | Mette il cursore in un elemento senza cliccarlo. |
| **Tocca un elemento** | Tocca un elemento con un dito, su un telefono o un tablet. Su un computer, ci fa clic. |
| **Rispondi alla prossima finestra di dialogo** | Indica come rispondere alla prossima finestra di dialogo del browser («Sei sicuro?»): **Accetta (OK)** o **Rifiuta (Annulla)**, con un **Testo da digitare** facoltativo quando la finestra fa una domanda. Mettilo **prima** del clic che mostra la finestra. |

:::note[Alcuni campi reagiscono a ogni tasto]
Una casella di ricerca che suggerisce mentre digiti può ignorare un testo inserito tutto in una volta. In **Compila un campo**, spunta **Digita tasto per tasto (per i campi che reagiscono a ogni tasto)**.
:::

### Cosa fa un clic dopo

Un passaggio **Clic** ha un’impostazione **Cosa fa il clic**:

- **Nient’altro**: il caso abituale.
- **Apre una nuova scheda (i passaggi successivi avvengono lì)**: i passaggi successivi agiscono sulla nuova scheda. Usa **Torna alla prima scheda** per tornare.
- **Scarica un file**: il piano aspetta il download. In **Il suo nome contiene (facoltativo)** puoi verificarne il nome, per esempio `fattura` o `.pdf`. Il file viene conservato nel report.

## Verifica

Le verifiche sono ciò che rende utile un piano: riescono o non riescono. La finestra offre tre famiglie:

- **Verifica un elemento**: un elemento è visibile, nascosto, contiene un testo, è attivo, spuntato, vuoto…
- **Verifica la pagina**: il suo indirizzo, il suo titolo, la sua ultima finestra di dialogo, o il suo aspetto.
- **Verifica un campo**: il valore che contiene un campo.

Dopo aver scelto una famiglia, scegli la verifica precisa in **Cosa si verifica**. Vedi [Verifiche](/allgreen/it/write/checks/) per tutte, e [Verifiche dell’aspetto](/allgreen/it/write/looks/) per confrontare l’aspetto di una pagina.

## Conserva una traccia

| Passaggio | Cosa fa |
| --- | --- |
| **Fai uno screenshot** | Scatta un’immagine in questo punto del piano. Dagli un **Nome dello screenshot**, come `Carrello pieno`, per ritrovarlo nel report. In **Cosa catturare**: **Ciò che è sullo schermo**, **Tutta la pagina** o **Un elemento**. |

## Modificare, spostare ed eliminare i passaggi

Ogni passaggio compare come una frase, per esempio: Fare clic sul pulsante «Aggiungi al carrello».

- **Modifica** apre i campi del passaggio; **Chiudi** lo richiude nella sua frase. Si apre un passaggio alla volta.
- **Cosa fare**, in cima a un passaggio aperto, ne cambia il tipo. Ciò che ha ancora senso viene mantenuto: l’elemento, il testo digitato, l’indirizzo.
- I pulsanti a freccia spostano un passaggio su o giù.
- Il pulsante del cestino elimina un passaggio.

Niente viene salvato finché non scegli **Salva**. Un passaggio con un problema mostra **Da correggere**, e il campo da correggere dice perché.

![Un passaggio aperto con i suoi campi](../../../../assets/screens/it/step-fields.png)

## Usa un segreto

Una password non dovrebbe essere scritta in un piano: i piani sono file che potresti condividere. Conservala invece come **segreto**.

1. In un passaggio **Compila un campo** (o **Scegli in un elenco**, o una verifica del valore di un campo), spunta **Usa un segreto**.
2. In **Segreto**, scegli un segreto o digita un nuovo nome, in maiuscolo, per esempio `PASSWORD`.
3. Se il segreto non ha ancora un valore, compare un campo **Valore di PASSWORD**: digita il valore e scegli **Imposta**. Viene salvato subito, solo su questo computer, e non viene più mostrato.

Il passaggio si legge poi con dei puntini al posto del valore, per esempio: Compilare «Password» con ••••.

Puoi anche aggiungere, cambiare o cancellare i segreti nella pagina **Segreti**.

![La pagina Segreti](../../../../assets/screens/it/secrets.png)

:::caution
Un segreto non compare mai nel report né nel piano. Ma un segreto digitato in un campo normale (non un campo password) si può leggere negli screenshot, nei video e nelle tracce dell’esecuzione.
:::

## Caricare un file

In un passaggio **Carica un file**, scegli **Scegli un file…** e seleziona il file sul tuo computer. Allgreen lo copia nel progetto (in `allgreen/files/`), così il piano lo trova su qualsiasi computer in cui va il progetto. Puoi scegliere più file.

:::note[Dietro le quinte]
Ogni passaggio diventa un [`test.step`](https://playwright.dev/docs/api/class-test#test-step), con la sua frase come nome. **Vai a una pagina** è [`page.goto`](https://playwright.dev/docs/api/class-page#page-goto); le azioni sono [`click`](https://playwright.dev/docs/api/class-locator#locator-click), [`fill`](https://playwright.dev/docs/api/class-locator#locator-fill) (o [`pressSequentially`](https://playwright.dev/docs/api/class-locator#locator-press-sequentially), tasto per tasto), [`selectOption`](https://playwright.dev/docs/api/class-locator#locator-select-option), [`setChecked`](https://playwright.dev/docs/api/class-locator#locator-set-checked), [`press`](https://playwright.dev/docs/api/class-locator#locator-press), [`setInputFiles`](https://playwright.dev/docs/api/class-locator#locator-set-input-files), [`dragTo`](https://playwright.dev/docs/api/class-locator#locator-drag-to), [`hover`](https://playwright.dev/docs/api/class-locator#locator-hover) e [`tap`](https://playwright.dev/docs/api/class-locator#locator-tap) dell’elemento (vedi [Azioni](https://playwright.dev/docs/input)). I passaggi aspettano la pagina da soli grazie all’[attesa automatica](https://playwright.dev/docs/actionability); **Attendi un momento** è [`page.waitForTimeout`](https://playwright.dev/docs/api/class-page#page-wait-for-timeout).
:::
