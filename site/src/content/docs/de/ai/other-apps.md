---
title: Eine andere KI-App verbinden
description: Fügen Sie Allgreen zu jeder KI-App hinzu, die lokale MCP-Server akzeptiert.
sidebar:
  order: 4
---

Jede KI-App, die lokale MCP-Server („stdio“) akzeptiert, kann Allgreen verwenden. MCP ist ein Standard, mit dem KI-Apps andere Programme verwenden; „stdio“ bedeutet, dass die KI-App das Programm auf Ihrem Computer startet und direkt mit ihm spricht.

## Mit der Desktop-App

1. Öffnen Sie in Allgreen in der Seitenleiste **KI verbinden**.
2. Wählen Sie unter **Welche App verwenden Sie?** den Tab **Andere App (MCP)**.
3. Öffnen Sie die MCP-Einstellungen Ihrer KI-App.
4. Fügen Sie den Server hinzu, den die Allgreen-Seite zeigt (mit **Kopieren**). Er sieht so aus, mit den Pfaden Ihres Computers:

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

5. Verlangt Ihre App den Befehl und seine Argumente getrennt, verwenden Sie die zwei Felder unter dem Text: **Befehl** und **Argumente**. Jedes hat seine eigene Schaltfläche zum Kopieren (**Befehl kopieren**, **Argumente kopieren**).
6. Geben Sie dem Server einen Namen, wenn Ihre App danach fragt, zum Beispiel `allgreen`.

Lassen Sie die Allgreen-App geöffnet, während die KI sie verwendet.

:::tip
Brauchen Sie den Befehl und seine Argumente getrennt, kopieren Sie sie mit ihren eigenen Schaltflächen statt aus dem Text: Die Pfade sind dort, wo nötig, bereits in Anführungszeichen gesetzt.
:::

## Mit der Befehlszeile

Ohne die Desktop-App verwenden Sie stattdessen diesen Server:

- **Befehl:** `npx`
- **Argumente:** `-y allgreen mcp --project /absolute/path/to/your/project`

Wiederholen Sie `--project` mit einem weiteren Ordner, um mehrere Projekte zu geben. Startet Ihre App den Server in Ihrem Projektordner, können Sie `--project` weglassen: Der aktuelle Ordner ist dann das einzige Projekt.

Kann Ihre App unter Windows (außerhalb von WSL) `npx` nicht starten (Claude Code ist so eine), verwenden Sie `cmd` als Befehl und `/c npx -y allgreen mcp --project …` als Argumente.

## Prüfen, ob es funktioniert

Fragen Sie Ihre KI bei geöffneter Allgreen-App (falls Sie sie verwenden): „Liste meine Allgreen-Projekte auf“. Sie sollte mit Ihren Projekten antworten.

Sieht die KI kein Allgreen-Werkzeug, prüfen Sie die MCP-Einstellungen Ihrer App: Die meisten Apps zeigen, ob ein Server gestartet ist, und seine Fehler. Mit der Befehlszeile stoppt ein Ordner ohne Allgreen-Projekt den Server mit einer Meldung, die diesen Ordner nennt.
