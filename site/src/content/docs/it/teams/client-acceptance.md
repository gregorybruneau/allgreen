---
title: Test di accettazione per un cliente
description: Controlla un sito prima di consegnarlo, poi invia al cliente un report come prova.
sidebar:
  order: 1
---

Prima di consegnare un sito, esegui i tuoi piani e invia al cliente il report: cosa è stato testato, dove, su quali browser e dispositivi, e com’è andata.

## 1. Indica il sito giusto

Nelle **Impostazioni del progetto**, imposta l’**Indirizzo del sito** sul sito che il cliente controllerà, per esempio il sito di pre-produzione. Il report mostra questo indirizzo, così il cliente sa quale sito è stato testato.

## 2. Verifica che i tuoi piani verifichino

Un piano dimostra qualcosa solo con le **verifiche**: «il messaggio di conferma è visibile», «il totale è 41 €». Senza di loro, dimostra solo che i clic hanno funzionato. Vedi [Verifiche](/allgreen/it/write/checks/).

## 3. Esegui ogni piano, con uno screenshot a ogni passaggio

Nella pagina **Piani**, apri il menu accanto a **Esegui tutti** e scegli **Per un rapporto da inviare: uno screenshot a ogni passaggio**. Ogni piano viene eseguito su ogni browser e dispositivo, un po’ più lentamente, e ottieni un solo report per tutti.

![Il menu accanto a Esegui tutti: uno screenshot a ogni passaggio, o filmare ogni piano](../../../../assets/screens/it/run-all-menu.png)

Per controllare a occhio, prima di inviare, che le pagine si mostrino e si muovano come devono (animazioni, effetti al passaggio del mouse), puoi anche eseguire con **Filmare ogni piano, eseguito come da una persona** dallo stesso menu. I video si guardano in Allgreen: il report inviato non li contiene, ma **Scaricare il video** ne tiene una copia da inviare. Vedi [Filmare ogni piano](/allgreen/it/run/running/#filmare-ogni-piano-eseguito-come-da-una-persona).

## 4. Invia il report

Nella pagina dell’esecuzione, scegli **Esporta il rapporto**, poi **PDF**. Spunta **Dettagliare solo i piani non riusciti** per un rapporto breve. Vedi [Condividere un rapporto](/allgreen/it/run/share-a-report/).

## Cosa dimostra il report, e cosa no

- **Dimostra** che ogni piano è riuscito, o come non è riuscito, su quell’indirizzo, in quel giorno, in Chromium, Firefox e WebKit.
- **I telefoni sono emulati**, e WebKit non è il vero Safari. Scrivi «controllato su uno schermo di iPhone 15», non «validato su iPhone». Vedi [Browser e dispositivi](/allgreen/it/run/running/#browser-e-dispositivi).
- **Gli screenshot mostrano ciò che la pagina mostrava.** Una password digitata in un campo password è nascosta, ma un segreto digitato in un campo normale si può leggere. Vedi [Segreti](/allgreen/it/security/secrets/).

## Dopo una correzione

Per verificare una correzione, scegli **Esegui di nuovo i piani non riusciti** nel report. Per il cliente, esegui di nuovo tutti i piani come al passaggio 3, poi esporta: un report contiene solo i piani della sua esecuzione.
