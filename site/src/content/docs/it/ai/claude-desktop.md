---
title: Collegare Claude Desktop
description: Installa l’estensione Allgreen in Claude Desktop, o aggiungi Allgreen alla sua configurazione a mano.
sidebar:
  order: 2
---

Claude Desktop può usare i progetti dell’app desktop di Allgreen. L’app prepara tutto: installi un solo file.

## Con l’estensione (consigliata)

1. In Allgreen, apri **Collega un’IA** nella barra laterale.
2. Sotto **Quale app usi?**, lascia la scheda **Claude Desktop**.
3. Sotto **Estensione (consigliata)**, fai clic su **Salva l’estensione**. Allgreen salva `Allgreen.mcpb` nella cartella Download e mostra dove: **Salvata:** seguito dal percorso del file.
4. Fai doppio clic su `Allgreen.mcpb`. Oppure in Claude Desktop: Impostazioni, App desktop, Estensioni (Gestisci), Impostazioni avanzate, Installa estensione…, poi scegli il file.
5. Controlla cosa mostra Claude Desktop e conferma l’installazione.

:::note[Fatta per questo computer]
L’estensione avvia la copia di Allgreen dell’app Allgreen stessa, su questo computer. Non funziona su un altro computer: salvala di nuovo lì. Segue gli aggiornamenti dell’app, quindi non devi salvarla di nuovo dopo un aggiornamento.
:::

## A mano

Se preferisci non installare un’estensione:

1. Nella pagina **Collega un’IA**, scheda **Claude Desktop**, fai clic su **Altro modo: modifica la configurazione a mano**.
2. In Claude Desktop: Impostazioni, Sviluppatore, Modifica configurazione.
3. Fai clic su **Copia** nella pagina di Allgreen, e aggiungi il testo al file che si apre. Ha questo aspetto, con i percorsi del tuo computer:

   ```json
   {
     "mcpServers": {
       "allgreen": {
         "command": "<the app's Node>",
         "args": ["<the app's Allgreen>", "mcp", "--app", "--data-dir", "<the app's data folder>"]
       }
     }
   }
   ```

   Se il file ha già una sezione `mcpServers`, aggiungi al suo interno solo la parte `"allgreen": {…}`.
4. Riavvia Claude Desktop.

## Verifica che funzioni

Con l’app Allgreen aperta, chiedi a Claude: «Elenca i miei progetti Allgreen». Dovrebbe rispondere con i progetti che vedi nell’app.

Se Claude dice che l’app Allgreen non è aperta, aprila e chiedi di nuovo. Tieni l’app aperta mentre Claude la usa.

## Senza l’app desktop

Se usi Allgreen dalla riga di comando, Claude Desktop può usare direttamente le cartelle dei tuoi progetti. Claude Desktop non parte nella cartella del tuo progetto, quindi indicala con `--project`. Aggiungi questo a `claude_desktop_config.json` (Impostazioni, Sviluppatore, Modifica configurazione):

```json
{
  "mcpServers": {
    "allgreen": {
      "command": "npx",
      "args": ["-y", "allgreen", "mcp", "--project", "/absolute/path/to/your/project"]
    }
  }
}
```

Ripeti `--project` con un’altra cartella per dare a Claude più progetti. Claude non raggiunge nessun’altra cartella. Poi riavvia Claude Desktop.

La riga di comando dà a Claude meno strumenti dell’app: vedi [Gli strumenti dell’IA](/allgreen/it/ai/tools/).
