---
title: Segnalare un problema di sicurezza
description: Come segnalare una vulnerabilità in privato, quali versioni sono coperte e come è firmata oggi l’app desktop.
sidebar:
  order: 4
---

## Segnalare una vulnerabilità

Per favore non aprire una issue pubblica per un problema di sicurezza. Usa il pulsante **Report a vulnerability** di GitHub, nella [scheda Security del repository](https://github.com/gregorybruneau/allgreen/security), per inviare una segnalazione privata.

Racconta cosa hai fatto, cosa è successo e cosa ti aspettavi. I passaggi per riprodurlo sono la cosa più utile.

## Cosa conta

La politica di sicurezza indica tre ambiti:

- **Il server locale** (`allgreen ui`, e quello dell’app desktop): deve rispondere solo alla pagina che ha aperto, su questo computer. Vedi [Il server locale](/allgreen/it/security/local-server/).
- **I segreti:** i loro valori non devono mai arrivare nei report, nell’output della riga di comando o nei test esportati. Vedi [Come vengono custoditi i segreti](/allgreen/it/security/secrets/).
- **Il collegamento con l’IA** (`allgreen mcp`): non deve leggere né scrivere fuori dai progetti che gli sono stati dati. Vedi [Cosa vede l’IA](/allgreen/it/ai/what-the-ai-sees/).

## Versioni supportate

È supportata solo l’ultima versione: una correzione arriva in una nuova versione, non in una precedente.

Ogni versione viene pubblicata su npm dal workflow GitHub del progetto con la provenienza di npm, che ti permette di verificare che sia stata costruita da questo repository. I programmi di installazione dell’app desktop sono allegati alla [release GitHub](https://github.com/gregorybruneau/allgreen/releases) con lo stesso numero.

## Come il progetto controlla sé stesso

- Ogni modifica viene controllata da test automatici, e le dipendenze che Allgreen distribuisce vengono controllate per le vulnerabilità note di gravità alta (`pnpm audit`).
- Dependabot propone aggiornamenti delle dipendenze ogni settimana.
- La build dell’app desktop scarica Node e lo confronta con un’impronta SHA-256 fissa: se non corrisponde, la build si ferma.

## La firma dell’app desktop oggi

:::caution[Non ancora firmata per la distribuzione]
- **macOS:** l’app è firmata «ad hoc», senza certificato da sviluppatore, e non è autenticata (notarized) da Apple. Non è ancora adatta alla distribuzione: macOS potrebbe rifiutarsi di aprirla, o avvisarti.
- **Windows:** il programma di installazione non è firmato. Windows potrebbe avvisarti che l’editore è sconosciuto.
:::

- **Da dove vengono le build:** l’app desktop viene costruita dal workflow GitHub del progetto, che conserva il programma di installazione per Windows come file di build per 14 giorni. Niente viene pubblicato come release.

Scarica l’app solo dal repository GitHub del progetto.
