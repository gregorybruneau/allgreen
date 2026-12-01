---
title: Registrare, o indicare con un clic
description: Crea i passaggi facendo clic sul tuo sito, o compila l’elemento di un passaggio facendo clic su di esso nella pagina.
sidebar:
  order: 3
---

Non devi digitare tu ogni passaggio e ogni elemento. Allgreen ha due modi per costruirli facendo clic sul tuo sito:

- **Registra nel browser**: fai tu tutto il percorso, e i tuoi clic e ciò che digiti diventano passaggi.
- **Scegli nella pagina**: per un passaggio, fai clic sull’elemento nella pagina, e Allgreen compila come riconoscerlo.

## Registrare un percorso

1. Apri un piano nell’editor (uno nuovo, o uno che vuoi continuare).
2. Scegli **Registra nel browser**. Si apre una finestra del browser sul tuo sito, sulla pagina in cui il piano è arrivato per ultimo (il suo ultimo passaggio **Vai a una pagina**), o sulla home page.
3. Fai il tuo percorso in quella finestra: fai clic, digita, scegli negli elenchi, spunta le caselle.
4. Ogni azione compare nell’editor sotto **Passaggi finora**, come frase, man mano.
5. Quando hai finito, scegli **Termina** nell’editor, o chiudi semplicemente la finestra.

I passaggi vengono aggiunti alla fine del piano, **non ancora salvati**. Leggili, correggi ciò che va corretto, poi aggiungi le tue verifiche e scegli **Salva**.

:::caution[Aggiungi tu le verifiche]
La registrazione crea solo **azioni**, mai verifiche. Un piano senza verifiche dimostra solo che i clic hanno funzionato. Dopo la registrazione, aggiungi almeno una verifica, come «il messaggio di conferma è visibile» (vedi [Verifiche](/allgreen/it/write/checks/)).
:::

## Cosa diventa un passaggio

| Cosa fai nella finestra | Diventa |
| --- | --- |
| Un clic (singolo, doppio o destro) | **Clic** |
| Un clic che apre una nuova scheda | **Clic**, con **Apre una nuova scheda (i passaggi successivi avvengono lì)** |
| Un clic che scarica un file | **Clic**, con **Scarica un file** |
| Digitare in un campo | **Compila un campo** |
| Scegliere in un elenco a discesa | **Scegli in un elenco** |
| Spuntare o togliere la spunta a una casella, scegliere un pulsante di opzione | **Spunta o togli la spunta** |
| Premere un tasto (Enter, Tab, Escape…) | **Premi un tasto** |
| Andare a un’altra pagina del sito dal suo indirizzo | **Vai a una pagina** |
| Scegliere un file che il progetto ha già | **Carica un file** |

Ogni elemento viene riconosciuto come lo descriverebbe una persona, per esempio: Fare clic sul pulsante «Aggiungi al carrello».

### Le password diventano segreti

Il testo digitato in un campo password non viene mai scritto nel piano. Allgreen lo conserva come [segreto](/allgreen/it/write/steps/#usa-un-segreto), con il nome del campo (per esempio `PASSWORD`), e il passaggio usa quel segreto. Alla fine, l’editor elenca i segreti che ha creato. Puoi cambiarne i valori nella pagina **Segreti**.

## Partire con l’accesso già fatto

Se il progetto ha un piano di accesso (impostato nelle **Impostazioni del progetto**), la finestra si apre con l’accesso già fatto, con la sessione dell’ultima esecuzione che ha effettuato l’accesso. L’editor lo dice: «Accesso effettuato con la sessione dell’esecuzione del…».

Se nessuna esecuzione ha ancora effettuato l’accesso, dice «Nessuna sessione: avvia prima un’esecuzione per iniziare con l’accesso già fatto.» Esegui i tuoi piani una volta, poi registra di nuovo.

## Schede

Un piano segue una scheda alla volta: la prima, e una scheda aperta da un clic. Quando torni alla prima scheda e agisci lì, Allgreen aggiunge per te un passaggio **Torna alla prima scheda**.

Ciò che fai in qualsiasi altra scheda non viene aggiunto.

## Cosa non viene aggiunto, e perché

Alcune azioni non possono diventare un passaggio. Sono elencate sotto **Non aggiunti**, con il motivo:

- **Caricamento di un file** che il progetto non ha ancora: aggiungi questo passaggio a mano, per scegliere il file. Poi resta nel progetto.
- **Clic con un altro pulsante del mouse**, o con un tasto tenuto premuto (Ctrl, Maiusc…): non supportato.
- **Elemento senza nome visibile**: Allgreen non sa descriverlo in un modo che duri. Aggiungi questo passaggio a mano, e vedi [Trovare l’elemento giusto](/allgreen/it/write/elements/), o usa [Scegli nella pagina](#scegli-nella-pagina).
- **Fatto in una scheda che il piano non segue**: segue solo la prima scheda e quella aperta da un clic.
- **Pagina di un altro sito**: un piano resta sul sito del progetto. Gli accessi tramite un altro sito (una pagina di pagamento, «Accedi con…») non si possono registrare.
- **Azione non supportata**: aggiungi questo passaggio a mano.

## Limiti

- La finestra è Chromium, alla dimensione di uno schermo di computer. Il piano viene comunque eseguito su ogni browser e dispositivo del progetto.
- Una registrazione alla volta.
- Subito dopo il caricamento di una pagina, un’azione molto rapida può andare persa senza essere elencata. Se manca un passaggio, aggiungilo a mano.

## Scegli nella pagina

Quando scrivi un passaggio a mano, Allgreen può compilare il suo elemento per te:

1. Nel passaggio, sotto **L’elemento**, scegli **Scegli nella pagina**.
2. Si apre una finestra del browser sulla pagina su cui agisce il passaggio (la pagina dell’ultimo passaggio **Vai a una pagina** prima di esso).
3. Fai clic sull’elemento in quella finestra. Allgreen chiude la finestra e compila per te i campi di **Riconoscilo da**.

Scegli **Annulla** per rinunciare.

Il primo clic in quella finestra sceglie l’elemento. Un elemento che compare solo dopo altri clic (un menu aperto, un modulo compilato) è più facile da descrivere da te. Se Allgreen dice che non sa ancora indicare questo elemento, descrivilo tu: [Trovare l’elemento giusto](/allgreen/it/write/elements/) spiega tutti i modi.

:::note[Dietro le quinte]
**Registra nel browser** usa il registratore di Playwright, quello dietro [codegen](https://playwright.dev/docs/codegen), e trasforma ogni azione che segnala in un passaggio invece che in codice. **Scegli nella pagina** usa [`page.pickLocator`](https://playwright.dev/docs/api/class-page#page-pick-locator): Playwright sceglie il [modo più solido](https://playwright.dev/docs/locators) di trovare l’elemento su cui fai clic, e Allgreen lo trasforma nei campi di **Riconoscilo da**.
:::
