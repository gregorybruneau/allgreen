---
title: Trova l’elemento giusto
description: Indica ad Allgreen su quale pulsante, link, campo o testo agisce un passaggio, così lo trova ogni volta.
sidebar:
  order: 2
---

La maggior parte dei passaggi agisce su un **elemento** della pagina: un pulsante su cui fare clic, un campo da compilare, un testo da verificare. Sotto **L’elemento**, dici ad Allgreen come riconoscerlo, come lo descriveresti a un collega: «il pulsante **Accedi**», «il campo con l’etichetta **Email**».

![Un passaggio aperto con i campi del suo elemento](../../../../assets/screens/it/step-fields.png)

## Lascia che lo compili Allgreen: «Scegli nella pagina»

Il modo più veloce: scegli **Scegli nella pagina**. Si apre una finestra del browser sulla pagina su cui agisce il passaggio (la pagina dell’ultimo passaggio **Vai a una pagina** prima di lui). Fai clic sull’elemento in quella finestra: Allgreen la chiude e compila i campi per te. Scegli **Annulla** per rinunciare.

Il primo clic in quella finestra sceglie l’elemento. Un elemento che compare solo dopo altri clic (un menu aperto, un modulo compilato) è più facile da descrivere da te.

Se Allgreen dice che non sa ancora indicare questo elemento, descrivilo tu nei campi, come qui sotto.

## Riconoscilo da

Scegli un modo in **Riconoscilo da**:

| Modo | Usalo per | Esempio |
| --- | --- | --- |
| **Il suo tipo e il suo nome** | Pulsanti, link, titoli, caselle di spunta… In **Tipo di elemento**, scegli il tipo; in **Nome mostrato**, scrivi il suo testo visibile o la sua etichetta. | Tipo **Pulsante**, nome `Aggiungi al carrello` |
| **La sua etichetta** | Un campo di un modulo, dall’etichetta mostrata accanto. | `Email` |
| **Il suo testo visibile** | Qualsiasi testo della pagina: un messaggio, un prezzo, un titolo. | `Ordine confermato` |
| **Il suo testo indicativo (dentro il campo vuoto)** | Un campo senza etichetta, dal testo grigio che mostra quando è vuoto. | `Cerca nel negozio` |
| **La descrizione della sua immagine (testo alternativo)** | Un’immagine, dalla descrizione scritta per chi non può vederla. | `Logo dell’azienda` |
| **Il suo suggerimento (tooltip)** | Un elemento, dal piccolo testo che compare quando il mouse ci si ferma sopra. | `Chiudi` |
| **Il suo ID di test (dato dagli sviluppatori)** | Un elemento che i tuoi sviluppatori hanno contrassegnato per i test. Chiedi a loro l’ID. | `checkout-button` |
| **Il suo codice nella pagina (avanzato)** | L’ultima risorsa, quando nient’altro indica l’elemento. Chiedi a uno sviluppatore. | `#cart .total` |

I tipi più comuni sono in cima a **Tipo di elemento**: Pulsante, Link, Casella di testo, Casella di spunta, Pulsante di opzione, Elenco a discesa, Titolo, Area, Finestra, Navigazione, Immagine, Voce di elenco. **Altri tipi** contiene gli altri.

Con **Il suo tipo e il suo nome**, puoi lasciare vuoto **Nome mostrato** per accettare qualsiasi nome: per esempio, «la finestra di dialogo», qualunque sia il suo titolo.

### Solo il testo esatto

Normalmente, il testo che scrivi deve essere solo una **parte** del testo dell’elemento, e le maiuscole non contano: `aggiungi al carrello` trova un pulsante chiamato «Aggiungi al carrello (2)». Spunta **Solo il testo esatto** quando deve corrispondere tutto il testo, maiuscole comprese.

## Quando corrispondono più elementi

Una pagina ha spesso più pulsanti «Aggiungi al carrello». Se corrisponde più di un elemento, il passaggio non riesce e il report dice quanti corrispondevano. Indica quale intendi:

- **Quale**: `1` per il primo, `2` per il secondo, nell’ordine della pagina.
- **L’ultimo**: l’ultimo di loro, quanti che siano.
- **Che contiene il testo**: quello che contiene un testo da qualche parte al suo interno. Utile per righe e schede: il pulsante «Rimuovi» **nella riga che contiene** «Tazza blu».
- **Cerca solo dentro una zona**: cerca solo dentro un altro elemento, come un’area, un modulo, una finestra o la scheda di un prodotto. Descrivi la zona come un elemento. Una zona può a sua volta stare dentro un’altra zona, fino a tre livelli. **Rimuovi la zona** la toglie.

La frase del passaggio mostra la tua scelta, per esempio: Fare clic sul 2º pulsante «Aggiungi al carrello» nell’area «Prodotto B».

## Dov’è? (riquadri incorporati)

Alcune parti di una pagina sono un’altra pagina incorporata al suo interno: un modulo di pagamento, una mappa, un lettore video. Allgreen non vede al loro interno se non glielo dici. In **Dov’è?**:

- **Nella pagina**: il caso normale.
- **In un riquadro incorporato, dal suo titolo**: scrivi il **Titolo del riquadro**.
- **In un riquadro incorporato, dalla sua posizione**: scrivi **Quale riquadro (1 = il primo della pagina)**.

## Consigli per passaggi che continuano a funzionare

Un piano dovrebbe riuscire ancora quando il sito cambia un po’. Scegli il modo di riconoscere un elemento che userebbe un visitatore, perché è quello che cambia meno:

- Preferisci **Il suo tipo e il suo nome** e **La sua etichetta**. Seguono quello che un visitatore vede e legge.
- Usa **Il suo testo visibile** per messaggi e contenuti, non per i pulsanti (un testo può comparire in più punti).
- Usa **Il suo ID di test** quando i tuoi sviluppatori li aggiungono: sono fatti per restare uguali.
- Evita **Il suo codice nella pagina (avanzato)**: si rompe quando gli sviluppatori cambiano la struttura della pagina, anche se non è cambiato niente di visibile.
- Evita **Quale** quando puoi: le posizioni cambiano quando si aggiunge contenuto. **Che contiene il testo** o **Cerca solo dentro una zona** di solito durano di più.
- Tieni i nomi brevi e stabili. `Aggiungi al carrello` dura più di `Aggiungi al carrello – ne restano solo 3!`.

:::tip
Se un passaggio non riesce con «Nessun elemento corrisponde», apri lo screenshot dell’errore: il testo può essere leggermente diverso (un errore di battitura, altre parole), o l’elemento può essere in un riquadro incorporato.
:::
