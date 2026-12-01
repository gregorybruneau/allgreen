---
title: Claude Code verbinden
description: Fügen Sie Allgreen mit einem einzigen Befehl zu Claude Code hinzu, aus der Desktop-App oder aus Ihrem Projektordner.
sidebar:
  order: 3
---

Claude Code fügt Allgreen mit einem einzigen Befehl in einem Terminal hinzu.

## Mit der Desktop-App

1. Öffnen Sie in Allgreen in der Seitenleiste **KI verbinden**.
2. Wählen Sie unter **Welche App verwenden Sie?** den Tab **Claude Code**.
3. Klicken Sie auf **Kopieren**, fügen Sie den Befehl dann in einem Terminal ein und führen Sie ihn aus. Er sieht so aus, mit den Pfaden Ihres Computers:

   ```sh
   claude mcp add --transport stdio allgreen -- "<the app's Node>" "<the app's Allgreen>" mcp --app --data-dir "<the app's data folder>"
   ```

4. Geben Sie in Claude Code `/mcp` ein: „allgreen“ sollte als verbunden angezeigt werden.

Claude Code arbeitet dann mit den Projekten der App, mit den Geheimwerten und dem Verlauf der Durchläufe, die Sie in der App sehen. Lassen Sie die App dabei geöffnet.

## Mit der Befehlszeile

Ohne die Desktop-App kann Claude Code das Projekt eines Ordners bedienen. Führen Sie dies in Ihrem Projektordner aus (dem, der `allgreen/` enthält):

```sh
claude mcp add --transport stdio allgreen -- npx -y allgreen mcp
```

Unter Windows (außerhalb von WSL) braucht Claude Code `cmd /c`, um `npx` zu starten:

```sh
claude mcp add --transport stdio allgreen -- cmd /c npx -y allgreen mcp
```

Claude Code erreicht nur diesen Ordner. Um ihm mehrere Ordner zu geben, fügen Sie am Ende des Befehls für jeden Ordner einmal `--project <folder>` hinzu, auch für diesen: Sobald Sie Ordner angeben, wird der aktuelle Ordner nicht mehr von selbst hinzugefügt.

### Mit Ihrem Team teilen

Um es für alle einzurichten, die das Projekt in Claude Code öffnen, legen Sie im Hauptordner des Projekts eine Datei namens `.mcp.json` an:

```json
{ "mcpServers": { "allgreen": { "command": "npx", "args": ["-y", "allgreen", "mcp"] } } }
```

:::note
Mit der Befehlszeile endet ein von der KI gestarteter Durchlauf, wenn Claude Code die Verbindung schließt. In der Desktop-App laufen Durchläufe weiter: Sie gehören zur App.
:::

## Prüfen, ob es funktioniert

1. Geben Sie in Claude Code `/mcp` ein: „allgreen“ sollte als verbunden angezeigt werden.
2. Fragen Sie: „Liste meine Allgreen-Projekte auf“. Claude Code sollte mit Ihren Projekten antworten oder mit dem Ordner, den Sie eingerichtet haben.

Siehe auch die [Referenz der Befehlszeile](/allgreen/de/reference/cli/).
