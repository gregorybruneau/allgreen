---
title: Registra nel browser
description: Crea i passaggi facendo clic sul tuo sito, poi aggiungi le verifiche.
sidebar:
  order: 5
---

Invece di aggiungere i passaggi uno alla volta, puoi fare tu stesso il percorso sul tuo sito: Allgreen trasforma i tuoi clic e quello che scrivi in passaggi.

## Registra un percorso

1. Apri un piano nell’editor (uno nuovo, o uno che vuoi continuare).
2. Scegli **Registra nel browser**. Si apre una finestra del browser sul tuo sito, nella pagina in cui il piano è andato per ultimo (il suo ultimo passaggio **Vai a una pagina**), o nella home page.
3. Fai il tuo percorso in quella finestra: fai clic, scrivi, scegli negli elenchi, spunta caselle.
4. Ogni azione compare man mano nell’editor sotto **Passaggi finora**, come frase.
5. Quando hai finito, scegli **Termina** nell’editor, o chiudi semplicemente la finestra.

I passaggi vengono aggiunti alla fine del piano, **non ancora salvati**. Leggili, correggi quello che va corretto, poi aggiungi le tue verifiche e scegli **Salva**.

:::caution[Aggiungi tu le verifiche]
La registrazione crea solo **azioni**, mai verifiche. Un piano senza verifiche dimostra solo che i clic hanno funzionato. Dopo la registrazione, aggiungi almeno una verifica, come «il messaggio di conferma è visibile» (vedi [Verifiche](/allgreen/it/guides/checks/)).
:::

## Cosa diventa un passaggio

| Fai questo nella finestra | Diventa |
| --- | --- |
| Un clic (singolo, doppio o destro) | **Clic** |
| Un clic che apre una nuova scheda | **Clic**, con **Apre una nuova scheda (i passaggi successivi avvengono lì)** |
| Un clic che scarica un file | **Clic**, con **Scarica un file** |
| Scrivere in un campo | **Compila un campo** |
| Scegliere in un elenco a discesa | **Scegli in un elenco** |
| Spuntare o togliere la spunta a una casella, scegliere un pulsante di opzione | **Spunta o togli la spunta** |
| Premere un tasto (Invio, Tab, Esc…) | **Premi un tasto** |
| Andare a un’altra pagina del sito tramite il suo indirizzo | **Vai a una pagina** |
| Scegliere un file che il progetto ha già | **Carica un file** |

Ogni elemento viene riconosciuto come lo descriverebbe una persona, per esempio: Fare clic sul pulsante «Aggiungi al carrello».

### Le password diventano segreti

Il testo scritto in un campo password non viene mai scritto nel piano. Allgreen lo tiene come [segreto](/allgreen/it/guides/writing-steps/#usa-un-segreto), con il nome del campo (per esempio `PASSWORD`), e il passaggio usa quel segreto. Alla fine, l’editor elenca i segreti che ha creato. Puoi cambiarne i valori nella pagina **Segreti**.

## Parti con l’accesso già fatto

Se il progetto ha un piano di accesso (impostato in **Impostazioni del progetto**), la finestra si apre con l’accesso già fatto, con la sessione dell’ultima esecuzione che ha fatto l’accesso. L’editor lo dice: «Accesso effettuato con la sessione dell’esecuzione del…».

Se nessuna esecuzione ha ancora fatto l’accesso, dice «Nessuna sessione: avvia prima un’esecuzione per iniziare con l’accesso già fatto.» Esegui i tuoi piani una volta, poi registra di nuovo.

## Schede

Un piano segue una scheda alla volta: la prima, e una scheda aperta da un clic. Quando torni alla prima scheda e fai qualcosa lì, Allgreen aggiunge per te un passaggio **Torna alla prima scheda**.

Quello che fai in qualsiasi altra scheda non viene aggiunto.

## Cosa non viene aggiunto, e perché

Alcune azioni non possono diventare un passaggio. Sono elencate sotto **Non aggiunti**, con il motivo:

- **Caricamento di un file** che il progetto non ha ancora: aggiungi questo passaggio a mano, per scegliere il file. Poi viene conservato nel progetto.
- **Clic con un altro pulsante del mouse**, o con un tasto tenuto premuto (Ctrl, Maiusc…): non supportato.
- **Elemento senza nome visibile**: Allgreen non riesce a descriverlo in un modo che duri. Aggiungi questo passaggio a mano, e vedi [Trova l’elemento giusto](/allgreen/it/guides/elements/).
- **Fatto in una scheda che il piano non segue**: segue solo la prima scheda e quella aperta da un clic.
- **Pagina di un altro sito**: un piano resta sul sito del progetto. Gli accessi tramite un altro sito (una pagina di pagamento, «Accedi con…») non si possono registrare.
- **Azione non supportata**: aggiungi questo passaggio a mano.

## Limiti

- La finestra è Chromium, con le dimensioni di uno schermo di computer. Il piano gira comunque su ogni browser e dispositivo del progetto.
- Una registrazione alla volta.
- Subito dopo il caricamento di una pagina, un’azione molto veloce può sfuggire senza essere elencata. Se manca un passaggio, aggiungilo a mano.
