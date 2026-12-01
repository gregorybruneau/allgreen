---
title: KI verbinden
description: Lassen Sie Claude oder eine andere KI-App Ihre Pläne schreiben, ausführen und die Berichte lesen.
sidebar:
  order: 11
---

Eine KI-App, die MCP unterstützt (ein Standard, mit dem KI-Apps andere Programme verwenden), kann für Sie mit Allgreen arbeiten: Pläne aus einer Beschreibung schreiben, sie ausführen, die Berichte lesen und erklären, was fehlgeschlagen ist. Was erfolgreich war, entscheiden die Pläne, nicht die KI.

## In der Desktop-App

Öffnen Sie **KI verbinden** in der Seitenleiste. Wählen Sie unter **Welche App verwenden Sie?** Ihre App und folgen Sie den angezeigten Schritten.

### Claude Desktop

**Erweiterung (empfohlen):**

1. Klicken Sie auf **Erweiterung speichern**. Allgreen speichert `Allgreen.mcpb` in Ihrem Downloads-Ordner. Sie ist für diesen Computer gemacht.
2. Doppelklicken Sie auf `Allgreen.mcpb`. Oder in Claude Desktop: Einstellungen, Desktop-App, Erweiterungen (Verwalten), Erweiterte Einstellungen, Erweiterung installieren…, und wählen Sie dann die Datei.
3. Prüfen Sie, was Claude Desktop dazu anzeigt, und bestätigen Sie die Installation.

**Anderer Weg: die Konfiguration von Hand bearbeiten.** Öffnen Sie in Claude Desktop Einstellungen, Entwickler, Konfiguration bearbeiten. Fügen Sie den Text ein, den die Seite zeigt (mit **Kopieren**), und starten Sie Claude Desktop neu.

### Claude Code

Kopieren Sie den Befehl, den die Seite zeigt, und führen Sie ihn in einem Terminal aus. Geben Sie dann in Claude Code `/mcp` ein: „allgreen“ sollte als verbunden angezeigt werden.

### Andere App (MCP)

Jede App, die lokale MCP-Server („stdio“) akzeptiert, funktioniert. Öffnen Sie die MCP-Einstellungen Ihrer App und fügen Sie den Server hinzu, den die Seite zeigt. Verlangt Ihre App den **Befehl** und seine **Argumente** getrennt, kopieren Sie beides mit der jeweils eigenen Schaltfläche.

### Ausprobieren

Fragen Sie bei geöffneter Allgreen-App Ihre KI: „Liste meine Allgreen-Projekte auf“.

:::note
Lassen Sie die Allgreen-App geöffnet, während die KI sie verwendet.
:::

## Über die Kommandozeile

Ohne die Desktop-App stellt `allgreen mcp` das Projekt des aktuellen Ordners bereit. Führen Sie in Claude Code dies in Ihrem Projektordner aus (dem, der `allgreen/` enthält):

```sh
claude mcp add --transport stdio allgreen -- npx -y allgreen mcp
```

Unter Windows (außerhalb von WSL) verwenden Sie `claude mcp add --transport stdio allgreen -- cmd /c npx -y allgreen mcp`.

Für Claude Desktop oder eine andere App, die nicht in Ihrem Projektordner startet, nennen Sie den Ordner mit `--project`, etwa `npx -y allgreen mcp --project /path/to/your/project`. Siehe die [Referenz der Kommandozeile](/allgreen/de/reference/cli/#allgreen-mcp).

## Was die KI tun kann

| Die KI kann… | Wie |
| --- | --- |
| Ihre Projekte sehen | Ihren Ordner, Namen und die Adresse der Website |
| Die Pläne und Geheimwerte eines Projekts sehen | Die Pläne, und von jedem Geheimwert den Namen und ob er einen Wert hat |
| Einen Plan lesen | Seine Schritte, jeden mit seinem Satz |
| Einen Plan schreiben | Einen Plan anlegen oder ändern. Das wird abgelehnt, wenn sich der Plan geändert hat, seit die KI ihn gelesen hat; so überschreibt sie nie Ihre Änderungen |
| Pläne ausführen | Alle oder einige, im Hintergrund, jeweils ein Durchlauf |
| Die Ergebnisse lesen | Jeder Plan, Browser und jedes Gerät: erfolgreich oder fehlgeschlagen, der fehlgeschlagene Schritt und der Grund |
| Bildschirmfotos sehen | Die Bildschirmfotos eines Durchlaufs und eines Fehlschlags |
| Frühere Durchläufe auflisten | Die 20 neuesten |

In der Desktop-App kann sie außerdem:

- ein Projekt anlegen oder einen Ordner hinzufügen, der bereits eines enthält;
- einen Durchlauf stoppen;
- Ihnen ein Projekt, einen Plan oder einen Bericht im Allgreen-Fenster **zeigen**, das dabei in den Vordergrund kommt. Sie holt Sie nicht von einer Seite mit nicht gespeicherten Änderungen oder einem laufenden Durchlauf weg.

Videos und Traces werden der KI nicht gegeben: Sie nennt Ihnen deren Speicherort, damit Sie sie öffnen.

## Datenschutz

- **Allgreen selbst bleibt auf Ihrem Computer.** Es spricht nur mit der KI-App auf Ihrem Computer und öffnet dafür keine Verbindung ins Internet. In der Desktop-App erreicht die KI nur die Projekte der App. Mit `allgreen mcp` erreicht sie nur die Ordner, die Sie genannt haben (oder den aktuellen), und keinen anderen.
- **Die KI sieht oder setzt nie den Wert eines Geheimwerts.** Hat ein Geheimwert keinen Wert, bittet sie Sie, ihn auf der Seite **Geheimwerte** festzulegen.
- **Was die KI liest, geht an ihren Anbieter.** Ihre Pläne, die Ergebnisse und die Bildschirmfotos, die die KI öffnet, werden an den KI-Dienst gesendet, wie alles, was Sie ihr zeigen. Ein Bildschirmfoto zeigt, was die Seite zeigt: Ein Passwortfeld zeigt Punkte, aber ein Geheimwert in einem gewöhnlichen Feld ist darin lesbar.
