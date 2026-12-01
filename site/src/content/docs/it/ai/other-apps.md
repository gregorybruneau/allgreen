---
title: Collegare un’altra app di IA
description: Aggiungi Allgreen a qualsiasi app di IA che accetta server MCP locali.
sidebar:
  order: 4
---

Qualsiasi app di IA che accetta server MCP locali («stdio») può usare Allgreen. MCP è un modo standard con cui le app di IA usano altri programmi; «stdio» significa che l’app di IA avvia il programma sul tuo computer e gli parla direttamente.

## Con l’app desktop

1. In Allgreen, apri **Collega un’IA** nella barra laterale.
2. Sotto **Quale app usi?**, scegli la scheda **Altra app (MCP)**.
3. Apri le impostazioni MCP della tua app di IA.
4. Aggiungi il server che mostra la pagina di Allgreen (usa **Copia**). Ha questo aspetto, con i percorsi del tuo computer:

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

5. Se la tua app chiede il comando e i suoi argomenti separatamente, usa i due campi sotto il testo: **Comando** e **Argomenti**. Ognuno ha il suo pulsante per copiare (**Copia il comando**, **Copia gli argomenti**).
6. Dai un nome al server se la tua app lo chiede, per esempio `allgreen`.

Tieni l’app Allgreen aperta mentre l’IA la usa.

:::tip
Quando ti servono il comando e i suoi argomenti separatamente, copiali con i loro pulsanti invece che dal testo: i percorsi sono già tra virgolette dove serve.
:::

## Con la riga di comando

Senza l’app desktop, usa invece questo server:

- **Comando:** `npx`
- **Argomenti:** `-y allgreen mcp --project /absolute/path/to/your/project`

Ripeti `--project` con un’altra cartella per dare più progetti. Se la tua app avvia il server nella cartella del tuo progetto, puoi omettere `--project`: la cartella attuale è allora l’unico progetto.

Su Windows (fuori da WSL), se la tua app non riesce ad avviare `npx` (Claude Code è una di queste), usa `cmd` come comando, e `/c npx -y allgreen mcp --project …` come argomenti.

## Verifica che funzioni

Con l’app Allgreen aperta (se la usi), chiedi alla tua IA: «Elenca i miei progetti Allgreen». Dovrebbe rispondere con i tuoi progetti.

Se l’IA non vede nessuno strumento di Allgreen, controlla le impostazioni MCP della tua app: la maggior parte delle app mostra se un server è partito, e i suoi errori. Con la riga di comando, una cartella che non contiene nessun progetto Allgreen ferma il server con un messaggio che indica quella cartella.
