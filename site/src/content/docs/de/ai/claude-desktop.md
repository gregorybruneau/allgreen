---
title: Claude Desktop verbinden
description: Installieren Sie die Allgreen-Erweiterung in Claude Desktop oder fügen Sie Allgreen von Hand zu seiner Konfiguration hinzu.
sidebar:
  order: 2
---

Claude Desktop kann die Projekte der Allgreen-Desktop-App verwenden. Die App bereitet alles vor: Sie installieren eine einzige Datei.

## Mit der Erweiterung (empfohlen)

1. Öffnen Sie in Allgreen in der Seitenleiste **KI verbinden**.
2. Lassen Sie unter **Welche App verwenden Sie?** den Tab **Claude Desktop** gewählt.
3. Klicken Sie unter **Erweiterung (empfohlen)** auf **Erweiterung speichern**. Allgreen speichert `Allgreen.mcpb` in Ihrem Downloads-Ordner und zeigt, wo: **Gespeichert:**, gefolgt vom Pfad der Datei.
4. Doppelklicken Sie auf `Allgreen.mcpb`. Oder in Claude Desktop: Einstellungen, Desktop-App, Erweiterungen (Verwalten), Erweiterte Einstellungen, Erweiterung installieren…, und wählen Sie dann die Datei.
5. Prüfen Sie, was Claude Desktop dazu anzeigt, und bestätigen Sie die Installation.

:::note[Für diesen Computer gemacht]
Die Erweiterung startet die eigene Allgreen-Kopie der Allgreen-App auf diesem Computer. Auf einem anderen Computer funktioniert sie nicht: Speichern Sie sie dort erneut. Sie folgt den Updates der App, Sie müssen sie nach einem Update also nicht erneut speichern.
:::

## Von Hand

Wenn Sie lieber keine Erweiterung installieren:

1. Klicken Sie auf der Seite **KI verbinden**, Tab **Claude Desktop**, auf **Anderer Weg: die Konfiguration von Hand bearbeiten**.
2. In Claude Desktop: Einstellungen, Entwickler, Konfiguration bearbeiten.
3. Klicken Sie auf der Allgreen-Seite auf **Kopieren** und fügen Sie den Text in die Datei ein, die sich öffnet. Er sieht so aus, mit den Pfaden Ihres Computers:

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

   Hat die Datei bereits einen Abschnitt `mcpServers`, fügen Sie nur den Teil `"allgreen": {…}` darin ein.
4. Starten Sie Claude Desktop neu.

## Prüfen, ob es funktioniert

Fragen Sie Claude bei geöffneter Allgreen-App: „Liste meine Allgreen-Projekte auf“. Es sollte mit den Projekten antworten, die Sie in der App sehen.

Sagt Claude, dass die Allgreen-App nicht geöffnet ist, öffnen Sie sie und fragen Sie erneut. Lassen Sie die App geöffnet, während Claude sie verwendet.

## Ohne die Desktop-App

Wenn Sie Allgreen über die Befehlszeile verwenden, kann Claude Desktop Ihre Projektordner direkt verwenden. Claude Desktop startet nicht in Ihrem Projektordner, geben Sie ihn also mit `--project` an. Fügen Sie dies zu `claude_desktop_config.json` hinzu (Einstellungen, Entwickler, Konfiguration bearbeiten):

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

Wiederholen Sie `--project` mit einem weiteren Ordner, um Claude mehrere Projekte zu geben. Claude erreicht keinen anderen Ordner. Starten Sie Claude Desktop dann neu.

Die Befehlszeile gibt Claude weniger Werkzeuge als die App: siehe [Die Werkzeuge der KI](/allgreen/de/ai/tools/).
