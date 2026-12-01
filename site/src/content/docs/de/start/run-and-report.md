---
title: Ausführen und den Bericht lesen
description: Führen Sie einen Plan oder alle aus, lesen Sie dann die Ergebnisse und verstehen Sie einen Fehlschlag.
sidebar:
  order: 4
---

Wenn Sie einen Plan ausführen, öffnet Allgreen echte Browser auf Ihrem Computer und führt jeden Schritt aus, in jedem Browser und auf jedem Gerät des Projekts. Dann zeigt es einen Bericht in einfachen Worten.

## Ihre Pläne ausführen

- **Ein Plan**: Wählen Sie im Editor **Diesen Plan ausführen**. Oder verwenden Sie auf der Seite **Pläne** die Ausführen-Schaltfläche in der Zeile des Plans.
- **Alle Pläne**: Wählen Sie auf der Seite **Pläne** die Schaltfläche **Alle ausführen**.

Der Bericht öffnet sich sofort und aktualisiert sich von selbst, während die Pläne laufen. Um vorzeitig anzuhalten, wählen Sie **Durchlauf stoppen**.

:::note
Hat das Projekt einen Anmeldeplan, läuft er immer zuerst, damit die anderen Pläne angemeldet beginnen.
:::

### Anders ausführen

Im Editor bietet **Anders ausführen…** zwei weitere Arten, einen Plan auszuführen:

- **Wiederholen**, 2- bis 10-mal: um zu sehen, ob er immer erfolgreich ist oder nur manchmal.
- **In einem Browserfenster zusehen**: in einem Browser und auf einem Gerät, verlangsamt, damit Sie sehen, was passiert. Haken Sie **Schritt für Schritt** an, damit er vor jedem Schritt anhält, bis Sie **Weiter** (oder **Alles abspielen**) wählen.

## Die Ergebnisse

![Ein Bericht, in dem alles grün ist](../../../../assets/screens/de/report-pass.png)

Oben fasst der Bericht zusammen:

- **Alles grün**: Jeder Plan war in jedem Browser und auf jedem Gerät erfolgreich.
- Andernfalls, wie viele Pläne fehlgeschlagen sind oder nicht ausgeführt wurden.

Darunter hat das Raster eine Zeile pro Plan und eine Spalte pro Browser und Gerät (zum Beispiel Chromium · Computer, WebKit · iPhone 15). Jedes Feld zeigt einen Status:

| Status | Was er bedeutet |
| --- | --- |
| **Erfolgreich** | Jeder Schritt hat funktioniert. |
| **Fehlgeschlagen** | Ein Schritt hat nicht funktioniert. Öffnen Sie das Feld, um den Grund zu sehen. |
| **Erfolgreich, instabil** | Er ist einmal fehlgeschlagen und dann bei einem neuen Versuch erfolgreich gewesen. Er funktioniert, aber nicht zuverlässig. |
| **Nicht ausgeführt** | Der Plan lief nicht, zum Beispiel weil der Durchlauf gestoppt wurde oder der Anmeldeplan fehlgeschlagen ist. |
| **Entfällt** | Trifft nicht zu: Firefox emuliert keine Telefone. |

:::tip[Instabile Pläne]
„Erfolgreich, instabil“ bedeutet oft, dass die Website langsam war oder ein Schritt ein Element zu ungenau beschreibt. Führen Sie den Plan mit **Wiederholen** aus, um zu sehen, wie oft er fehlschlägt.
:::

Jeder Durchlauf wird aufbewahrt. Öffnen Sie **Durchläufe** im Menü, um frühere Durchläufe zu sehen, den neuesten zuerst.

## Einen Fehlschlag verstehen

Wählen Sie im Raster ein Feld **Fehlgeschlagen**. Seine Details öffnen sich.

![Ein fehlgeschlagener Durchlauf mit seiner Erklärung](../../../../assets/screens/de/report-fail.png)

Sie sehen:

- **Den fehlgeschlagenen Schritt**, als Satz: zum Beispiel Schritt 3: Prüfen, dass „Kostenloser Versand“ sichtbar ist.
- **Den Grund**, in einem Satz: zum Beispiel „Kostenloser Versand“ wird auf der Seite nicht angezeigt. Oder: Kein Element passt: Prüfen Sie seinen Text oder seine Elementart auf der Seite.
- **Die Seite, als der Schritt fehlschlug**: ein Bildschirmfoto der Seite in diesem Moment. Klicken Sie darauf, um es größer zu sehen.
- **Video des fehlgeschlagenen Versuchs**: was der Browser bis zum Fehlschlag getan hat.
- **Den Trace**: eine vollständige Aufzeichnung des Durchlaufs, für Entwickler. **Trace öffnen** spielt ihn Schritt für Schritt ab, **Trace herunterladen** lädt ihn zum Weitergeben herunter.

Von dort bringt Sie **Schritt 3 bearbeiten** direkt zu dem Schritt im Editor, und **Diesen Plan erneut ausführen** führt ihn noch einmal aus. Um alle fehlgeschlagenen Pläne erneut auszuführen, verwenden Sie **Fehlgeschlagene Pläne erneut ausführen** oben im Bericht.

:::caution[Der Trace enthält, was eingegeben wurde]
Der Trace enthält alles, was während des Durchlaufs eingegeben wurde, auch Passwörter. Teilen Sie ihn nur mit Personen, denen Sie vertrauen. Auch Bildschirmfotos und Videos zeigen, was auf dem Bildschirm war: Ein Passwortfeld zeigt Punkte, aber ein Geheimwert in einem gewöhnlichen Feld ist lesbar.
:::

## Bildschirmfotos im Bericht

Ein Schritt **Bildschirmfoto aufnehmen** nimmt an dieser Stelle des Plans ein Bild der Seite auf. Der Bericht zeigt diese Bilder unter **Bildschirmfotos und heruntergeladene Dateien**, nach Plan gruppiert, mit einem Bild pro Browser und Gerät. Nebeneinander fällt leicht auf, wenn eine Seite auf einem davon falsch aussieht.

Dateien, die ein Plan herunterlädt (mit einem Klick, der **Lädt eine Datei herunter**), stehen ebenfalls dort und werden im Ordner des Durchlaufs aufbewahrt.

## Wenn ein Durchlauf nicht starten kann

Allgreen sagt Ihnen in einfachen Worten, warum, mit einem Link zur Behebung. Zum Beispiel:

- Ein Geheimwert hat noch keinen Wert: Legen Sie ihn auf der Seite **Geheimwerte** fest.
- Ein Browser fehlt: Holen Sie ihn auf der Seite **Browser** (oder führen Sie `npx allgreen install-browsers` aus).
- Die Website ist nicht erreichbar: Prüfen Sie, ob sie läuft, und prüfen Sie die **Adresse der Website** in den **Projekteinstellungen**.
