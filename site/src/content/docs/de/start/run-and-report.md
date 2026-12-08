---
title: Ausführen und den Bericht lesen
description: Einen Plan oder alle ausführen, dann die Ergebnisse lesen und einen Fehlschlag verstehen.
sidebar:
  order: 5
---

Wenn Sie einen Plan ausführen, öffnet Allgreen echte Browser auf Ihrem Computer und führt jeden Schritt aus, in jedem Browser und auf jedem Gerät des Projekts. Dann zeigt es einen Bericht in einfachen Worten.

## Ihre Pläne ausführen

- **Ein Plan**: Wählen Sie im Editor **Diesen Plan ausführen**. Oder verwenden Sie auf der Seite **Pläne** die Ausführen-Schaltfläche in der Zeile des Plans.
- **Alle Pläne**: Wählen Sie auf der Seite **Pläne** die Option **Alle ausführen**.

Der Bericht öffnet sich sofort und aktualisiert sich von selbst, während die Pläne laufen. Um vorzeitig anzuhalten, wählen Sie **Durchlauf stoppen**.

:::note
Hat das Projekt einen Anmeldeplan, läuft er immer zuerst, damit die anderen Pläne angemeldet beginnen.
:::

Um einen Plan in einem Browserfenster zu beobachten, ihn zu wiederholen, bei jedem Schritt einen Screenshot zu machen oder jeden Plan gespielt wie von einer Person zu filmen, siehe [Ausführungsoptionen](/allgreen/de/run/running/#ausführungsoptionen).

## Die Ergebnisse

![Ein Bericht, alles grün](../../../../assets/screens/de/report-pass.png)

Oben fasst der Bericht zusammen:

- **Alles grün**: Jeder Plan war in jedem Browser und auf jedem Gerät erfolgreich.
- Andernfalls, wie viele Pläne fehlgeschlagen sind oder nicht ausgeführt wurden.

Darunter hat das Raster eine Zeile pro Plan und eine Spalte pro Browser und Gerät (zum Beispiel Chromium · Computer, WebKit · iPhone 15). Jedes Feld zeigt einen Status:

| Status | Was er bedeutet |
| --- | --- |
| **Erfolgreich** | Jeder Schritt hat funktioniert. |
| **Fehlgeschlagen** | Ein Schritt hat nicht funktioniert. Öffnen Sie das Feld, um zu sehen, warum. |
| **Erfolgreich, instabil** | Er ist einmal fehlgeschlagen und dann bei einem neuen Versuch erfolgreich gewesen. Er funktioniert, aber nicht zuverlässig. |
| **Nicht ausgeführt** | Der Plan ist nicht gelaufen, zum Beispiel weil der Durchlauf gestoppt wurde oder der Anmeldeplan fehlgeschlagen ist. |
| **Entfällt** | Trifft nicht zu: Firefox emuliert keine Telefone. |

:::tip[Instabile Pläne]
„Erfolgreich, instabil“ bedeutet oft, dass die Website langsam war oder ein Schritt ein Element zu ungenau bezeichnet. Führen Sie den Plan mit **Wiederholen** aus, um zu sehen, wie oft er fehlschlägt.
:::

Jeder Durchlauf wird aufbewahrt. Öffnen Sie **Durchläufe** im Menü, um frühere Durchläufe zu sehen, den neuesten zuerst, mit dem Platz, den jeder belegt.

## Einen Fehlschlag verstehen

Wählen Sie im Raster ein Feld **Fehlgeschlagen**. Seine Details öffnen sich.

![Ein fehlgeschlagener Durchlauf mit seiner Erklärung](../../../../assets/screens/de/report-fail.png)

Sie nennen **den fehlgeschlagenen Schritt** als Satz und sagen in einem Satz, **warum**. Außerdem zeigen sie ein Bildschirmfoto der Seite in diesem Moment, ein Video des fehlgeschlagenen Versuchs und den Trace. Von dort bringt Sie **Schritt 3 bearbeiten** direkt zum Schritt im Editor, und **Diesen Plan erneut ausführen** führt ihn noch einmal aus.

[Einen Fehlschlag verstehen](/allgreen/de/run/understand-a-failure/) erklärt jeden Teil und was bei den häufigsten Fehlschlägen zu tun ist.

## Bildschirmfotos im Bericht

Ein Schritt **Bildschirmfoto aufnehmen** nimmt an dieser Stelle des Plans ein Bild der Seite auf. Der Bericht zeigt sie unter **Bildschirmfotos und heruntergeladene Dateien**, nach Plan gruppiert, mit einem Bild für jeden Browser und jedes Gerät. Nebeneinander sieht man leicht, wenn eine Seite auf einem davon falsch aussieht.

Klicken Sie auf einen Screenshot, um ihn ganz zu sehen, auch einen hohen Telefon-Screenshot; **Vergrößern** und **Verkleinern** zeigen ihn näher, **Alles zeigen** kehrt zum ganzen Bild zurück.

Dateien, die ein Plan herunterlädt (mit einem Klick, der **Lädt eine Datei herunter**), werden dort ebenfalls aufgeführt und im Ordner des Durchlaufs aufbewahrt.

## Wenn ein Durchlauf nicht starten kann

Allgreen sagt Ihnen in einfachen Worten, warum, mit einem Link, um es zu beheben. Zum Beispiel:

- Ein Geheimwert hat noch keinen Wert: Legen Sie ihn auf der Seite **Geheimwerte** fest.
- Ein Browser fehlt: Laden Sie ihn auf der Seite **Browser** herunter (oder führen Sie `npx allgreen install-browsers` aus).
- Die Website ist nicht erreichbar: Prüfen Sie, ob sie läuft, und prüfen Sie die **Adresse der Website** in den **Projekteinstellungen**.
