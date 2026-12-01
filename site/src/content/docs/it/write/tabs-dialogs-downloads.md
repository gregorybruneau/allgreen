---
title: Schede, finestre di dialogo e download
description: Segui un link che apre una nuova scheda, rispondi alle finestre «Sei sicuro?», verifica un file scaricato, e raggiungi i riquadri incorporati.
sidebar:
  order: 6
---

Alcuni clic fanno più che cambiare la pagina: aprono una nuova scheda, scaricano un file o mostrano una finestra di dialogo del browser. Questa pagina spiega come dire ad Allgreen cosa aspettarsi.

## Cosa fa il clic

Ogni passaggio **Clic** ha un’impostazione chiamata **Cosa fa il clic**:

- **Nient’altro**: il caso abituale.
- **Apre una nuova scheda (i passaggi successivi avvengono lì)**: per un link che si apre in una nuova scheda o finestra.
- **Scarica un file**: per un pulsante o un link che scarica qualcosa.

### Un clic che apre una nuova scheda

Scegli **Apre una nuova scheda (i passaggi successivi avvengono lì)**. Allgreen aspetta la nuova scheda, e **tutti i passaggi successivi avvengono lì**. Il passaggio si legge, per esempio: Fare clic sul link «Condizioni», che apre una nuova scheda.

Se non si apre nessuna scheda, il passaggio non riesce con «Il clic non ha aperto una nuova scheda.»

:::tip
**Registra nel browser** lo imposta per te quando il tuo clic apre una scheda. Vengono seguite solo la prima scheda e una scheda aperta da un clic: ciò che fai in qualsiasi altra scheda non viene registrato.
:::

### Tornare alla prima scheda

Quando hai finito nella nuova scheda, aggiungi il passaggio **Torna alla prima scheda**. I passaggi successivi avvengono di nuovo nella scheda in cui il piano è iniziato. La nuova scheda resta aperta.

### Un clic che scarica un file

Scegli **Scarica un file**. Puoi anche compilare **Il suo nome contiene (facoltativo)**, per esempio `fattura` o `.pdf`, per verificare il nome del file. Il passaggio si legge, per esempio: Fare clic sul pulsante «Scarica» e scaricare un file il cui nome contiene «.pdf».

- Se non viene scaricato niente, il passaggio non riesce con «Il clic non ha scaricato nessun file.»
- Se il nome non corrisponde, non riesce con un messaggio che indica il nome vero.

Il file scaricato viene **conservato nel report**: apri l’esecuzione e guarda sotto **Screenshot e file scaricati**, dove ogni file dice su quale browser e dispositivo è stato scaricato.

## Finestre di dialogo del browser

Una finestra di dialogo del browser è la piccola finestra che un sito apre con `alert`, `confirm` o `prompt`: «Sei sicuro?», «Inserisci il tuo nome», «Salvato!». Non fa parte della pagina, quindi non puoi farci clic come su un pulsante.

### Rispondere alla prossima finestra di dialogo

Aggiungi il passaggio **Rispondi alla prossima finestra di dialogo** **prima** del clic che mostra la finestra. Scegli come rispondere in **Risposta**:

- **Accetta (OK)**, e se la finestra fa una domanda, il **Testo da digitare (facoltativo)**.
- **Rifiuta (Annulla)**.

Il passaggio si legge, per esempio: Alla prossima finestra di dialogo, accettare rispondendo «Roma».

:::note
Una finestra di dialogo a cui non hai risposto viene rifiutata, come se qualcuno avesse fatto clic su Annulla. Quindi se il piano deve fare clic su OK, metti **Rispondi alla prossima finestra di dialogo** prima del clic.
:::

### Verificare il messaggio della finestra

Per verificare cosa diceva la finestra di dialogo, aggiungi una verifica dopo: **Verifica la pagina**, poi **la sua ultima finestra di dialogo** in **Cosa si verifica**. Compila **Il suo messaggio contiene** con una parte del messaggio. Il passaggio si legge: Verificare che il messaggio dell’ultima finestra di dialogo contenga «Sei sicuro».

Se non è comparsa nessuna finestra, o il suo messaggio era diverso, il passaggio non riesce e dice cosa diceva la finestra.

## Riquadri incorporati

Alcune parti di una pagina vengono da un altro sito e stanno in un riquadro dentro la pagina: un modulo di pagamento, una mappa, un video, una finestra di chat. Per agire su un elemento lì dentro, apri l’impostazione **Dov’è?** dell’elemento e scegli **In un riquadro incorporato, dal suo titolo** o **In un riquadro incorporato, dalla sua posizione**.

La [guida sugli elementi](/allgreen/it/write/elements/#dovè-riquadri-incorporati) spiega come riconoscere gli elementi, riquadri compresi.

:::note[Dietro le quinte]
Un clic che apre una nuova scheda attende [`context.waitForEvent('page')`](https://playwright.dev/docs/api/class-browsercontext#browser-context-wait-for-event) (vedi [Pages](https://playwright.dev/docs/pages)); un clic che scarica attende [`page.waitForEvent('download')`](https://playwright.dev/docs/api/class-page#page-wait-for-event) (vedi [Downloads](https://playwright.dev/docs/downloads)). Alle finestre di dialogo si risponde dall’[evento `dialog`](https://playwright.dev/docs/api/class-browsercontext#browser-context-event-dialog) del contesto (vedi [Dialogs](https://playwright.dev/docs/dialogs)). I riquadri incorporati usano [`contentFrame`](https://playwright.dev/docs/api/class-locator#locator-content-frame) (vedi [Frames](https://playwright.dev/docs/frames)).
:::
