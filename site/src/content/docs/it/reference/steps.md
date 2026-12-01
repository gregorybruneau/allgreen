---
title: Tutti i passaggi
description: Tutti i passaggi e tutte le verifiche che puoi aggiungere a un piano, con la frase che mostrano e cosa fanno.
sidebar:
  order: 1
---

Nell’editor del piano, **Aggiungi un passaggio** apre un menu in quattro gruppi: **Vai da qualche parte**, **Agisci sulla pagina**, **Verifica** e **Conserva una traccia**. Puoi anche cercarci dentro: scrivi «clic», «verifica», «indirizzo»…

Ogni passaggio si mostra come una frase. Gli esempi qui sotto sono quelle frasi. Un valore che viene da un segreto si mostra come `••••`.

## Vai da qualche parte

| Passaggio | Frase di esempio | Cosa fa |
| --- | --- | --- |
| **Vai a una pagina** | Andare a /cart | Apre una pagina del sito. In **Indirizzo della pagina**, indica la parte dopo l’indirizzo del sito, che inizia con `/`. Di solito è il primo passaggio di un piano. |
| **Torna indietro** | Tornare indietro | Torna alla pagina precedente, come il pulsante Indietro del browser. |
| **Vai avanti** | Andare avanti | Va di nuovo avanti dopo essere tornato indietro. |
| **Ricarica la pagina** | Ricaricare la pagina | Carica di nuovo la pagina. |
| **Torna alla prima scheda** | Tornare alla prima scheda | Dopo un clic che ha aperto una nuova scheda, torna alla scheda in cui è partito il piano. |
| **Attendi che…** | Attendere che l’elemento status «Caricamento» scompaia (al massimo 10 s) | Aspetta che un elemento **compaia** o **scompaia**, al massimo per un numero di secondi da 1 a 120. Meglio che aspettare un tempo fisso. |
| **Attendi un momento** | Attendere 2000 ms | Fa una pausa di durata fissa, in millisecondi (1000 = 1 secondo, al massimo 30000). Un’ultima risorsa: gli altri passaggi aspettano già la pagina. |

## Agisci sulla pagina

| Passaggio | Frase di esempio | Cosa fa |
| --- | --- | --- |
| **Clic** | Fare clic sul pulsante «Aggiungi al carrello» | Fa clic su un elemento. **Tipo di clic**: **Clic singolo**, **Doppio clic** o **Clic destro**. **Cosa fa il clic**: **Nient’altro**, **Apre una nuova scheda (i passaggi successivi avvengono lì)** o **Scarica un file** (vedi [Schede, finestre di dialogo e download](/allgreen/it/guides/tabs-dialogs-downloads/)). |
| | Fare doppio clic su «Prodotto B» | Un doppio clic. |
| | Fare clic sul link «Condizioni», che apre una nuova scheda | Un clic che apre una scheda. |
| | Fare clic sul link «Fattura» e scaricare un file il cui nome contiene «.pdf» | Un clic che scarica un file. |
| **Passa il mouse su un elemento** | Passare il mouse sul pulsante «Account» | Sposta il mouse sopra senza fare clic: menu che si aprono al passaggio del mouse, suggerimenti. |
| **Compila un campo** | Compilare «Email» con «ana@example.com» | Digita un testo in un campo. Può usare un segreto (**Usa un segreto**). Attiva **Digita tasto per tasto (per i campi che reagiscono a ogni tasto)** per le caselle di ricerca che suggeriscono mentre scrivi. Lasciato vuoto, svuota il campo. |
| | Digitare «rom» in «Città» tasto per tasto | Digitato tasto per tasto. |
| | Svuotare «Codice sconto» | Un valore vuoto svuota il campo. |
| **Scegli in un elenco** | Selezionare «Italia» in «Paese» | Sceglie un’opzione in un elenco a discesa. **Più opzioni** ne sceglie più di una in un elenco che lo consente. Può usare un segreto. |
| **Spunta o togli la spunta** | Spuntare «Accetto le condizioni» / Togliere la spunta a «Newsletter» | Spunta o toglie la spunta a una casella, o sceglie un pulsante di opzione. |
| **Premi un tasto** | Premere «Enter» in «Cerca» | Preme un tasto come `Enter`, `Tab`, `Escape` o `ArrowDown`, sulla pagina o in un elemento dato (**Premilo in un elemento preciso**). |
| **Carica un file** | Caricare «cv.pdf» in «Il tuo CV» | Invia uno o più file tramite un modulo. I file sono conservati nel progetto, così il piano li trova ovunque giri. |
| **Trascina e rilascia** | Trascinare «Attività 1» sull’area «Fatto» | Trascina un elemento e lo rilascia su un altro. |
| **Scorri fino a un elemento** | Scorrere fino al titolo «Contatti» | Scorre finché l’elemento non è sullo schermo. |
| **Scorri la pagina** | Scorrere la pagina di 3 schermate verso il basso | Scorre **Giù** o **Su** di 1-20 altezze di schermo. |
| **Metti il cursore su un elemento** | Mettere il cursore su «Email» | Mette il cursore in un elemento senza farci clic. |
| **Tocca un elemento** | Toccare il pulsante «Menu» | Tocca un elemento con un dito su un telefono o un tablet. Su un computer, fa clic. |
| **Rispondi alla prossima finestra di dialogo** | Alla prossima finestra di dialogo, accettare rispondendo «Roma» | Dice come rispondere alla prossima finestra di dialogo del browser: **Accetta (OK)** (con un **Testo da digitare** facoltativo) o **Rifiuta (Annulla)**. Mettilo prima del clic che fa comparire la finestra. |

## Verifica

Scegli **Verifica un elemento**, **Verifica la pagina** o **Verifica un campo**, poi scegli **Cosa si verifica**.

### Verifica un elemento

La maggior parte di queste ha **Il contrario (verifica che non sia così)**: la frase allora dice «non sia», «non abbia»…

| Cosa si verifica | Frase di esempio | Riesce quando |
| --- | --- | --- |
| **è visibile** | Verificare che «Ordine confermato» sia visibile | L’elemento è visibile. La verifica più comune. |
| **non è visibile** | Verificare che l’elemento alert «Errore» non sia visibile | L’elemento è assente o nascosto. |
| **è nella pagina, anche se nascosto** | Verificare che l’area «Carrello» sia nella pagina, anche se nascosta | L’elemento esiste nella pagina, visibile o no. |
| **contiene un testo** | Verificare che l’elemento status «Totale» contenga il testo «42 €» | Il testo dell’elemento contiene il testo dato, o è esattamente quello (**Esattamente questo testo**). |
| **quanti ce ne sono** | Verificare che 3 elementi corrispondano all’elemento article «Prodotto» | Corrisponde esattamente quel numero di elementi (**Quanti**, 0 o più). |
| **è attivo** | Verificare che il pulsante «Paga» sia attivo | L’elemento si può usare. |
| **è disattivato** | Verificare che il pulsante «Paga» sia disattivato | L’elemento è grigio. |
| **è spuntato** | Verificare che «Ricordami» sia spuntato | La casella o il pulsante di opzione è spuntato. |
| **si può modificare** | Verificare che «Nome» sia modificabile | Si potrebbe scrivere nel campo. |
| **è vuoto** | Verificare che «Cerca» sia vuoto | Il campo, o l’elemento, non contiene niente. |
| **ha il focus** | Verificare che «Email» abbia il focus | Il cursore è in questo elemento. |
| **è sullo schermo senza scorrere** | Verificare che il pulsante «Compra» sia sullo schermo senza scorrere | L’elemento è visibile senza scorrere. |
| **ha un attributo** | Verificare che il link «Home» abbia l’attributo «href» con il valore «/» | Una delle proprietà nascoste dell’elemento (**Attributo**, per esempio `href` per l’indirizzo di un link o `alt` per la descrizione di un’immagine) ha **Il suo valore**. Può usare un segreto. |
| **ha lo stesso aspetto** | Verificare che l’elemento banner «Intestazione» abbia lo stesso aspetto di «Intestazione» | L’elemento ha lo stesso aspetto di quando è stato salvato il riferimento (vedi sotto). |

### Verifica la pagina

| Cosa si verifica | Frase di esempio | Riesce quando |
| --- | --- | --- |
| **il suo indirizzo** | Verificare che l’indirizzo contenga /grazie | L’indirizzo della pagina contiene il testo, o è esattamente quello (**Esattamente questo indirizzo**). |
| **il suo titolo** | Verificare che il titolo contenga «Cassa» | Il titolo (il nome nella scheda del browser) contiene il testo, o è esattamente quello (**Esattamente questo titolo**). |
| **la sua ultima finestra di dialogo** | Verificare che il messaggio dell’ultima finestra di dialogo contenga «Sei sicuro» | Il messaggio dell’ultima finestra di dialogo del browser contiene il testo (**Il suo messaggio contiene**). |
| **ha lo stesso aspetto** | Verificare che la pagina abbia lo stesso aspetto di «Home» (ignorando 1 zona) | La pagina, **Ciò che è sullo schermo** o **Tutta la pagina**, ha lo stesso aspetto di quando è stato salvato il riferimento. |

### Verifica un campo

| Cosa si verifica | Frase di esempio | Riesce quando |
| --- | --- | --- |
| **il suo valore** | Verificare che «CAP» abbia il valore «00184» | Il campo contiene esattamente il **Valore atteso**. **Più valori (un elenco che ne consente diversi)** verifica ogni scelta di un elenco. Può usare un segreto. |

### Ha lo stesso aspetto

La prima esecuzione di una verifica «ha lo stesso aspetto» salva un’immagine come **riferimento** (dagli un **Nome del riferimento**). Le esecuzioni successive confrontano con quella. Puoi aggiungere una **Zona da ignorare** (una data, una pubblicità, un carosello) e scegliere **Quanto rigoroso**: **Rigoroso: identico**, **Normale** o **Tollerante**. Quando l’aspetto è cambiato di proposito, apri l’errore e fai clic su **Accetta il nuovo aspetto** (o **Accetta tutti i nuovi aspetti** sul report). Vedi [Verifiche dell’aspetto](/allgreen/it/guides/looks/).

## Conserva una traccia

| Passaggio | Frase di esempio | Cosa fa |
| --- | --- | --- |
| **Fai uno screenshot** | Fare uno screenshot di tutta la pagina «Carrello pieno» | Scatta un’immagine, mostrata nel report per ogni browser e dispositivo. **Cosa catturare**: **Ciò che è sullo schermo**, **Tutta la pagina** o **Un elemento**. |

## L’elemento su cui agisce un passaggio

La maggior parte dei passaggi agisce su un elemento. Lo descrivi con **Riconoscilo da** (il suo tipo e il suo nome, la sua etichetta, il suo testo visibile…), e puoi restringerlo con **Quale**, **L’ultimo**, **Che contiene il testo**, **Cerca solo dentro una zona** o **Dov’è?** (un riquadro incorporato). Vedi [la guida sugli elementi](/allgreen/it/guides/elements/).
