---
title: Collega un’IA
description: Lascia che Claude o un’altra app di IA scriva i tuoi piani, li esegua e legga i report.
sidebar:
  order: 11
---

Un’app di IA che supporta MCP (un modo standard con cui le app di IA usano altri programmi) può lavorare con Allgreen al posto tuo: scrivere piani a partire da una descrizione, eseguirli, leggere i report e spiegare cosa non è riuscito. Sono i piani, non l’IA, a decidere cosa è riuscito.

## Nell’app desktop

Apri **Collega un’IA** nella barra laterale. Sotto **Quale app usi?**, scegli la tua e segui i passaggi mostrati.

### Claude Desktop

**Estensione (consigliata):**

1. Fai clic su **Salva l’estensione**. Allgreen salva `Allgreen.mcpb` nella tua cartella Download. È fatta per questo computer.
2. Fai doppio clic su `Allgreen.mcpb`. Oppure in Claude Desktop: Impostazioni, App desktop, Estensioni (Gestisci), Impostazioni avanzate, Installa estensione…, poi scegli il file.
3. Controlla cosa mostra Claude Desktop e conferma l’installazione.

**Altro modo: modifica la configurazione a mano.** In Claude Desktop, apri Impostazioni, Sviluppatore, Modifica configurazione. Aggiungi il testo che mostra la pagina (usa **Copia**), poi riavvia Claude Desktop.

### Claude Code

Copia il comando che mostra la pagina ed eseguilo in un terminale. Poi, in Claude Code, digita `/mcp`: «allgreen» dovrebbe risultare collegato.

### Altra app (MCP)

Funziona qualsiasi app che accetta server MCP locali («stdio»). Apri le impostazioni MCP della tua app e aggiungi il server che mostra la pagina. Se la tua app chiede il **Comando** e i suoi **Argomenti** separatamente, copiali ognuno con il suo pulsante.

### Provalo

Con l’app Allgreen aperta, chiedi alla tua IA: «Elenca i miei progetti Allgreen».

:::note
Tieni l’app Allgreen aperta mentre l’IA la usa.
:::

## Con la riga di comando

Senza l’app desktop, `allgreen mcp` serve il progetto della cartella corrente. In Claude Code, esegui questo nella cartella del progetto (quella che contiene `allgreen/`):

```sh
claude mcp add --transport stdio allgreen -- npx -y allgreen mcp
```

Su Windows (fuori da WSL), usa `claude mcp add --transport stdio allgreen -- cmd /c npx -y allgreen mcp`.

Per Claude Desktop o un’altra app che non parte nella cartella del progetto, indica la cartella con `--project`, come in `npx -y allgreen mcp --project /path/to/your/project`. Vedi il [riferimento della riga di comando](/allgreen/it/reference/cli/#allgreen-mcp).

## Cosa può fare l’IA

| L’IA può… | Come |
| --- | --- |
| Vedere i tuoi progetti | La loro cartella, il nome e l’indirizzo del sito |
| Vedere i piani e i segreti di un progetto | I piani, e per ogni segreto il nome e se ha un valore |
| Leggere un piano | I suoi passaggi, ognuno con la sua frase |
| Scrivere un piano | Creare un piano, o cambiarne uno. Viene rifiutato se il piano è cambiato da quando l’IA l’ha letto, così non sovrascrive mai le tue modifiche |
| Eseguire i piani | Tutti o alcuni, in sottofondo, un’esecuzione alla volta |
| Leggere i risultati | Per ogni piano, browser e dispositivo: riuscito o non riuscito, il passaggio non riuscito e perché |
| Vedere gli screenshot | Gli screenshot di un’esecuzione, e di un errore |
| Elencare le esecuzioni passate | Le 20 più recenti |

Nell’app desktop, può anche:

- creare un progetto, o aggiungere una cartella che ne contiene già uno;
- fermare un’esecuzione;
- **mostrarti** un progetto, un piano o un report nella finestra di Allgreen, portata in primo piano. Non ti porta via da una pagina con modifiche non salvate o da un’esecuzione in corso.

Video e tracce non vengono dati all’IA: ti indica dove sono, perché tu li apra.

## Privacy

- **Allgreen resta sul tuo computer.** Parla solo con l’app di IA sul tuo computer; per questo non apre nessuna connessione a internet. Nell’app desktop, l’IA raggiunge solo i progetti dell’app. Con `allgreen mcp`, raggiunge solo le cartelle che hai indicato (o quella corrente), e nessun’altra cartella.
- **L’IA non vede né imposta mai il valore di un segreto.** Quando un segreto non ha valore, ti chiede di impostarlo nella pagina **Segreti**.
- **Quello che l’IA legge va al suo fornitore.** I tuoi piani, i risultati e gli screenshot che l’IA apre vengono inviati al servizio di IA, come qualsiasi cosa tu gli mostri. Uno screenshot mostra quello che mostra la pagina: un campo password mostra dei pallini, ma un segreto digitato in un campo normale ci si può leggere.
