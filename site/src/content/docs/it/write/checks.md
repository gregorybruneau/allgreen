---
title: Verifiche
description: Ogni verifica che un piano può fare su un elemento, sulla pagina o su un campo.
sidebar:
  order: 4
---

Una **verifica** è un passaggio che riesce o non riesce. È il modo in cui un piano ti dice che il tuo sito funziona: «il messaggio di conferma è visibile», «il carrello dice 2 articoli», «l’indirizzo finisce con /grazie».

Per aggiungerne una, scegli **Aggiungi un passaggio**, poi una delle tre famiglie sotto **Verifica**:

- **Verifica un elemento**: qualcosa nella pagina.
- **Verifica la pagina**: il suo indirizzo, il suo titolo, la sua ultima finestra di dialogo, il suo aspetto.
- **Verifica un campo**: cosa contiene un campo.

Poi scegli la verifica precisa in **Cosa si verifica**. Puoi cambiarla dopo, e l’elemento resta.

:::note[Le verifiche aspettano un po’]
Una verifica non fallisce al primo sguardo. Aspetta finché non riesce, per qualche secondo (la **Pazienza** impostata in **Impostazioni del progetto**), poi non riesce. Quindi non servono pause prima di una verifica.
:::

## Verifica un elemento

Prima indica quale elemento, come per ogni passaggio (vedi [Trovare l’elemento giusto](/allgreen/it/write/elements/)). Poi, in **Cosa si verifica**:

| Cosa si verifica | Riesce quando |
| --- | --- |
| **è visibile** | L’elemento è visibile nella pagina. La verifica più comune. |
| **non è visibile** | L’elemento è assente o nascosto: un messaggio di errore sparito, una finestra chiusa. |
| **è nella pagina, anche se nascosto** | L’elemento esiste nella pagina, visibile o no. |
| **contiene un testo** | Il testo dell’elemento contiene il **Testo atteso**. |
| **quanti ce ne sono** | Esattamente **Quanti** elementi corrispondono (`0` o più). Per esempio, 3 righe nel carrello. |
| **è attivo** | Un pulsante o un campo si può usare. |
| **è disattivato** | Un pulsante o un campo è grigio e non si può usare. |
| **è spuntato** | Una casella di spunta o un pulsante di opzione è spuntato. |
| **si può modificare** | Puoi digitare nel campo (non è in sola lettura né disattivato). |
| **è vuoto** | Un campo non contiene niente, o un elemento non ha testo. |
| **ha il focus** | L’elemento ha il cursore, per esempio il campo in cui stai digitando. |
| **è sullo schermo senza scorrere** | L’elemento è visibile sullo schermo così com’è, senza scorrere. |
| **ha un attributo** | Una delle proprietà nascoste dell’elemento ha un certo valore (vedi sotto). |
| **ha lo stesso aspetto** | L’elemento ha lo stesso aspetto di un’immagine salvata. Vedi [Verifiche dell’aspetto](/allgreen/it/write/looks/). |

### Il contrario

La maggior parte delle verifiche di un elemento ha una casella **Il contrario (verifica che non sia così)**. Spuntala per verificare l’inverso: «non è attivo», «non è spuntato», «non contiene il testo», «il numero non è 3».

**è visibile** e **non è visibile** sono già l’uno il contrario dell’altro, quindi non hanno la casella. Non ce l’ha nemmeno **ha lo stesso aspetto**.

### Testo esatto

Con **contiene un testo**, basta che il testo sia una parte del testo dell’elemento: `2 articoli` riesce per «Il tuo carrello: 2 articoli». Spunta **Esattamente questo testo** quando tutto il testo deve essere quel testo.

### Conteggi

**quanti ce ne sono** conta ogni elemento che corrisponde alla descrizione, per esempio ogni pulsante «Rimuovi», o ogni voce di elenco dentro l’area «Carrello». Usalo per verificare che aggiungere un prodotto aggiunga una riga, o che una ricerca non trovi niente (`0`).

### Attributi

Alcune cose non sono visibili come testo, ma la pagina le contiene: dove porta un link, la descrizione di un’immagine. **ha un attributo** le verifica:

- **Attributo**: il suo nome, per esempio `href` per l’indirizzo di un link, o `alt` per la descrizione di un’immagine.
- **Il suo valore**: il valore atteso.

Chiedi a uno sviluppatore se non sei sicuro del nome dell’attributo.

## Verifica la pagina

| Cosa si verifica | Riesce quando |
| --- | --- |
| **il suo indirizzo** | L’**Indirizzo della pagina** contiene il testo che indichi, per esempio `/grazie` dopo un ordine. Spunta **Esattamente questo indirizzo** per una corrispondenza esatta. |
| **il suo titolo** | Il **Titolo della pagina** (il nome nella scheda del browser) contiene il testo. Spunta **Esattamente questo titolo** per una corrispondenza esatta. |
| **la sua ultima finestra di dialogo** | L’ultima finestra di dialogo del browser («Sei sicuro?», «Salvato!») aveva un messaggio che contiene **Il suo messaggio contiene**. |
| **ha lo stesso aspetto** | La pagina ha lo stesso aspetto di un’immagine salvata. Vedi [Verifiche dell’aspetto](/allgreen/it/write/looks/). |

### I messaggi delle finestre di dialogo

Le finestre di dialogo del browser sono le piccole finestre grigie che mostra il browser stesso, con un pulsante OK e a volte Annulla. Per verificarne una:

1. Prima del clic che la mostra, aggiungi **Rispondi alla prossima finestra di dialogo** e scegli **Accetta (OK)** o **Rifiuta (Annulla)**. Senza, la finestra viene rifiutata.
2. Aggiungi il clic.
3. Aggiungi **Verifica la pagina**, con **la sua ultima finestra di dialogo**, e digita una parte del messaggio atteso.

Il passaggio si legge: Verificare che il messaggio dell’ultima finestra di dialogo contenga «Sei sicuro».

:::note
Una finestra disegnata dal sito stesso (la maggior parte dei banner dei cookie, le finestre di accesso) non è una finestra di dialogo del browser: verificala come un elemento.
:::

## Verifica un campo

**il suo valore** riesce se un campo contiene esattamente il **Valore atteso**: per esempio un CAP compilato per te, o la quantità nel carrello.

- Per un elenco che consente più scelte, spunta **Più valori (un elenco che ne consente diversi)** e indica ogni valore (**Aggiungine una** ne aggiunge un altro).
- Il valore atteso può essere un segreto: spunta **Usa un segreto** (vedi [Scrivere i passaggi](/allgreen/it/write/steps/#usa-un-segreto)).

:::note[Dietro le quinte]
Ogni verifica è un’[asserzione](https://playwright.dev/docs/test-assertions) di Playwright, che riprova finché non riesce o finché il suo tempo non scade: per esempio [`toBeVisible`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-be-visible), [`toContainText`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-contain-text) e [`toHaveText`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-text), [`toHaveCount`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-count), [`toHaveAttribute`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-attribute), [`toHaveValue`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-value), [`toHaveURL`](https://playwright.dev/docs/api/class-pageassertions#page-assertions-to-have-url) e [`toHaveTitle`](https://playwright.dev/docs/api/class-pageassertions#page-assertions-to-have-title). «Il contrario» è [`not`](https://playwright.dev/docs/test-assertions#negating-matchers); la verifica della finestra di dialogo usa [`expect.poll`](https://playwright.dev/docs/test-assertions#expectpoll).
:::
