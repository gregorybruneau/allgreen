---
title: Verifiche dell’aspetto
description: Verifica che una pagina o un elemento abbia ancora lo stesso aspetto di prima, e accetta un nuovo aspetto quando cambia di proposito.
sidebar:
  order: 5
---

Una **verifica dell’aspetto** confronta un’immagine della pagina, o di un elemento, con un’immagine salvata prima: il **riferimento**. Trova ciò che le altre verifiche non vedono: un’impaginazione rotta, un’immagine mancante, un pulsante che ha cambiato colore.

Una verifica dell’aspetto confronta immagini ferme. Per il movimento (animazioni, effetti al passaggio del mouse), [filma ogni piano](/allgreen/it/run/running/#filmare-ogni-piano-eseguito-come-da-una-persona) e guarda il video.

## Aggiungere una verifica dell’aspetto

- **Tutta la pagina, o ciò che è sullo schermo**: scegli **Aggiungi un passaggio**, poi **Verifica la pagina**, e in **Cosa si verifica** scegli **ha lo stesso aspetto**.
- **Un elemento** (un’intestazione, la scheda di un prodotto, un grafico): scegli **Verifica un elemento**, poi **ha lo stesso aspetto**, e indica quale elemento (vedi [Trovare l’elemento giusto](/allgreen/it/write/elements/)).

Poi compila:

- **Nome del riferimento**: ogni aspetto di un piano ha il suo nome, per esempio `Home` o `Carrello`.
- **Tutta la pagina** (per l’aspetto di una pagina): spuntala per confrontare tutta la pagina, dall’alto in basso. Senza spunta, si confronta solo ciò che è sullo schermo.

Il passaggio si legge, per esempio: Verificare che la pagina abbia lo stesso aspetto di «Home».

## La prima esecuzione salva il riferimento

La prima volta, una verifica dell’aspetto non ha niente con cui confrontare. Così la prima esecuzione scatta l’immagine, la salva come riferimento e riesce. Il report lo dice: «Questa esecuzione ha salvato 1 nuovo riferimento: le prossime esecuzioni lo useranno per il confronto.»

Da lì in poi, ogni esecuzione confronta con quel riferimento.

I riferimenti sono salvati nel progetto, in `allgreen/references/`, un’immagine per aspetto, browser, dispositivo e sistema. Una pagina non ha mai esattamente lo stesso aspetto in Chromium e in WebKit, su un computer e su un telefono, o su Windows e su macOS: ognuno ha il suo riferimento. Quindi anche la prima esecuzione su un altro sistema (macOS dopo Windows, per esempio) salva nuovi riferimenti.

:::tip
Esegui il piano una volta quando la pagina è a posto, e guarda i nuovi riferimenti prima di fidarti.
:::

## Zone da ignorare

Alcune parti di una pagina cambiano a ogni visita: la data di oggi, un carosello, una pubblicità, un contatore «3 persone stanno guardando questo prodotto». Farebbero fallire la verifica ogni volta. Lasciale fuori:

1. Scegli **Aggiungi una zona da ignorare**.
2. Descrivi la zona come qualsiasi elemento (per esempio **Il suo tipo e il suo nome**: tipo **Area**, nome `Ultime notizie`).

Ogni zona da ignorare viene coperta da un riquadro pieno prima del confronto. Puoi aggiungerne diverse; **Rimuovi la zona da ignorare** ne toglie una.

Se una verifica dell’aspetto non riesce con «La pagina continuava a cambiare», aggiungi le parti che si muovono alle zone da ignorare.

## Quanto rigoroso

**Quanto rigoroso** stabilisce quanta differenza è ammessa:

- **Rigoroso: identico**: nemmeno un punto può essere diverso.
- **Normale**: passa una differenza minima, come la sfumatura delle lettere. La scelta abituale.
- **Tollerante**: passa un po’ più di differenza. Per le pagine che variano leggermente da un’esecuzione all’altra.

## Quando l’aspetto cambia

Quando la pagina non somiglia più al suo riferimento, la verifica non riesce. Apri l’errore nel report: mostra tre immagini una accanto all’altra.

![Un aspetto cambiato: il riferimento, l’immagine ottenuta, le differenze e Accetta il nuovo aspetto](../../../../assets/screens/it/look-changed.png)

- **Riferimento**: l’immagine salvata.
- **Ottenuto**: l’aspetto della pagina in questa esecuzione.
- **Differenze**: dove sono diverse, evidenziato.

La frase dice quanto è cambiato, per esempio: L’aspetto è cambiato: il 4,2% della zona è diverso.

Poi decidi:

- **È un bug**: correggi il sito, ed esegui di nuovo.
- **Il cambiamento è voluto** (una nuova grafica, una nuova foto): scegli **Accetta il nuovo aspetto**. L’immagine ottenuta diventa il riferimento: «Accettato: le prossime esecuzioni lo useranno per il confronto.»

Quando molti aspetti sono cambiati insieme, per esempio dopo un restyling, **Accetta tutti i nuovi aspetti** in cima al report li accetta tutti in una volta.

:::note
Se qualcuno ha accettato un aspetto più recente dopo questa esecuzione, Allgreen si rifiuta di sostituirlo con uno più vecchio. Esegui di nuovo il piano per confrontare con il riferimento più recente.
:::

:::caution[Condividi i riferimenti insieme ai piani]
I riferimenti fanno parte del progetto, come i piani. Se condividi la cartella del progetto o la tieni in git, includi `allgreen/references/`.
:::

:::note[Dietro le quinte]
Una verifica dell’aspetto è il [confronto visivo](https://playwright.dev/docs/test-snapshots) di Playwright: [`expect(page).toHaveScreenshot`](https://playwright.dev/docs/api/class-pageassertions#page-assertions-to-have-screenshot-1) per la pagina, [`expect(locator).toHaveScreenshot`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-screenshot-1) per un elemento. Le **zone da ignorare** sono la sua opzione `mask`, **Quanto rigoroso** le differenze ammesse, e **Accetta il nuovo aspetto** fa ciò che fa `--update-snapshots`.
:::
