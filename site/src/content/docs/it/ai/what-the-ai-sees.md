---
title: Cosa vede l’IA
description: Esattamente cosa Allgreen dà a un’app di IA, cosa non le dà mai, e dove va a finire.
sidebar:
  order: 6
---

Allgreen dà all’IA solo ciò che restituiscono i suoi [strumenti](/allgreen/it/ai/tools/). Questa pagina lo elenca, così puoi decidere cosa collegare.

## Cosa riceve l’IA

- **I tuoi progetti:** la cartella di ogni progetto, il suo nome e l’indirizzo del sito. La cartella parte dalla tua cartella personale, scritta `~` (per esempio `~/Documents/AllGreen/Negozio`, o `~\Documents\AllGreen\Negozio` su Windows), così il tuo nome utente non arriva al fornitore dell’IA. Una cartella fuori dalla tua cartella personale viene mostrata per intero.
- **Le impostazioni di un progetto:** l’indirizzo del sito, i browser, i dispositivi e il piano di accesso.
- **I tuoi piani, interi:** ogni passaggio, con ciò che digita, gli elementi su cui agisce e gli indirizzi che visita, e ogni passaggio come una frase in inglese.
- **I nomi dei tuoi segreti**, e se ognuno ha un valore.
- **I risultati delle esecuzioni:** ogni piano su ogni browser e dispositivo, riuscito o no, il passaggio non riuscito e il motivo in parole semplici. Per un errore imprevisto, le prime righe dei dettagli dell’errore, con la cartella del progetto e la tua cartella personale tolte dai percorsi.
- **Gli screenshot**, quando l’IA li chiede: quelli fatti da un passaggio «Fai uno screenshot», e lo screenshot fatto quando un passaggio non è riuscito. Mostrano la pagina com’era, con tutto ciò che il tuo sito mostrava.
- **Dove sono i video e le tracce**, come percorsi dentro le esecuzioni del progetto. Non i file stessi.

Quando l’IA legge un piano, le frasi dei passaggi sono in inglese. Anche i motivi degli errori sono in inglese; il nome del passaggio non riuscito segue la lingua in cui è stata avviata l’esecuzione (nell’app desktop, la lingua dell’app).

## Cosa l’IA non riceve mai

- **Il valore di un segreto.** Nessuno strumento ne legge o ne imposta uno. Un piano contiene solo il nome del segreto, scritto `{{NAME}}`. I motivi degli errori e i messaggi di errore vengono ripuliti dai valori dei segreti prima che l’IA li riceva. Quando un’esecuzione ha bisogno di un segreto senza valore, all’IA viene detto di chiederti di impostarlo nella pagina **Segreti**.
- **Video e tracce.** L’IA può solo dirti dove sono.
- **Le sessioni di accesso salvate.** La cartella dell’esecuzione contiene anche la sessione con l’accesso fatto dal piano di accesso; l’IA può leggere solo gli screenshot indicati dal report.
- **Altre cartelle.** L’IA raggiunge solo i progetti che hai consentito: l’elenco dei progetti dell’app nell’app desktop, o le cartelle che hai indicato nella riga di comando.

:::caution[Cosa i segreti non proteggono]
- **Un valore digitato in chiaro in un piano** fa parte del piano, e l’IA lo legge. Usa un segreto per tutto ciò che è privato. Vedi [Segreti e accesso](/allgreen/it/write/sign-in-and-secrets/).
- **Uno screenshot mostra ciò che mostra la pagina.** Un campo password mostra dei puntini, ma un segreto digitato in un campo normale si può leggere in uno screenshot, come qualsiasi altra cosa la pagina mostri, per esempio il nome di un cliente.
:::

## Nell’app desktop, l’IA può aggiungere cartelle

Con l’app desktop, l’IA può creare un progetto (`create_project`), o aggiungere una cartella che contiene già un progetto (`add_project`), ma solo nella tua cartella personale e fuori dalle cartelle nascoste (quelle il cui nome inizia con un punto, come `.ssh` o `.config`). Per ogni altra cartella, l’IA deve chiederti di aprirla nell’app; le cartelle che apri tu stesso nell’app non hanno limiti. La cartella compare allora nell’elenco dell’app, e l’IA può usarla come le altre. Controlla l’elenco dei progetti dell’app se non l’hai chiesto tu.

## Dove va a finire

Allgreen da solo non invia niente su internet: parla solo con l’app di IA sul tuo computer.

**Ciò che l’IA legge va al suo fornitore.** La tua app di IA invia ciò che restituiscono gli strumenti (piani, risultati, screenshot e percorsi delle cartelle) al servizio di IA che usa, secondo le condizioni di quel servizio, come per qualsiasi altra cosa tu gli mostri. Se un progetto non deve lasciare il tuo computer, non collegarci un’IA: dalla riga di comando, lascialo fuori dalle cartelle `--project`; nell’app desktop, l’IA raggiunge ogni progetto nell’elenco dell’app.

Vedi anche [Sicurezza e privacy](/allgreen/it/security/overview/).
