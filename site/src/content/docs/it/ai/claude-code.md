---
title: Collegare Claude Code
description: Aggiungi Allgreen a Claude Code con un solo comando, dall’app desktop o dalla cartella del tuo progetto.
sidebar:
  order: 3
---

Claude Code aggiunge Allgreen con un solo comando in un terminale.

## Con l’app desktop

1. In Allgreen, apri **Collega un’IA** nella barra laterale.
2. Sotto **Quale app usi?**, scegli la scheda **Claude Code**.
3. Fai clic su **Copia**, poi incolla ed esegui il comando in un terminale. Ha questo aspetto, con i percorsi del tuo computer:

   ```sh
   claude mcp add --transport stdio allgreen -- "<the app's Node>" "<the app's Allgreen>" mcp --app --data-dir "<the app's data folder>"
   ```

4. In Claude Code, digita `/mcp`: «allgreen» dovrebbe risultare collegato.

Claude Code lavora allora sui progetti dell’app, con i segreti e la cronologia delle esecuzioni che vedi nell’app. Tieni l’app aperta mentre lo fa.

## Con la riga di comando

Senza l’app desktop, Claude Code può servire il progetto di una cartella. Esegui questo nella cartella del tuo progetto (quella che contiene `allgreen/`):

```sh
claude mcp add --transport stdio allgreen -- npx -y allgreen mcp
```

Su Windows (fuori da WSL), Claude Code ha bisogno di `cmd /c` per avviare `npx`:

```sh
claude mcp add --transport stdio allgreen -- cmd /c npx -y allgreen mcp
```

Claude Code raggiunge solo quella cartella. Per dargli più cartelle, aggiungi `--project <folder>` alla fine del comando una volta per cartella, compresa questa: appena indichi delle cartelle, quella attuale non viene più aggiunta da sola.

### Condividilo con il tuo team

Per configurarlo per chiunque apra il progetto in Claude Code, aggiungi un file chiamato `.mcp.json` nella radice del progetto:

```json
{ "mcpServers": { "allgreen": { "command": "npx", "args": ["-y", "allgreen", "mcp"] } } }
```

:::note
Con la riga di comando, un’esecuzione avviata dall’IA si ferma quando Claude Code chiude il collegamento. Nell’app desktop, le esecuzioni continuano: appartengono all’app.
:::

## Verifica che funzioni

1. Digita `/mcp` in Claude Code: «allgreen» dovrebbe risultare collegato.
2. Chiedi: «Elenca i miei progetti Allgreen». Claude Code dovrebbe rispondere con i tuoi progetti, o con la cartella che hai configurato.

Vedi anche il [riferimento della riga di comando](/allgreen/it/reference/cli/).
