---
title: Aussehen-Prüfungen
description: Prüfen Sie, ob eine Seite oder ein Element noch genauso aussieht wie vorher, und übernehmen Sie ein neues Aussehen, wenn es sich absichtlich ändert.
sidebar:
  order: 4
---

Eine **Aussehen-Prüfung** vergleicht ein Bild der Seite oder eines Elements mit einem zuvor gespeicherten Bild: der **Referenz**. Sie findet, was andere Prüfungen übersehen: ein zerschossenes Layout, ein fehlendes Bild, eine Schaltfläche mit neuer Farbe.

## Eine Aussehen-Prüfung hinzufügen

- **Die ganze Seite oder was auf dem Bildschirm ist**: Wählen Sie **Schritt hinzufügen**, dann **Die Seite prüfen**, und in **Was geprüft wird** die Option **sieht gleich aus**.
- **Ein Element** (ein Seitenkopf, eine Produktkarte, ein Diagramm): Wählen Sie **Ein Element prüfen**, dann **sieht gleich aus**, und geben Sie an, welches Element (siehe [Das richtige Element finden](/allgreen/de/guides/elements/)).

Füllen Sie dann aus:

- **Name der Referenz**: Jedes Aussehen eines Plans hat einen eigenen Namen, zum Beispiel `Start` oder `Warenkorb`.
- **Die ganze Seite** (für das Aussehen einer Seite): Haken Sie es an, um die ganze Seite von oben bis unten zu vergleichen. Ohne Haken wird nur verglichen, was auf dem Bildschirm ist.

Der Schritt lautet zum Beispiel: Prüfen, dass die Seite genauso aussieht wie „Start“.

## Der erste Durchlauf speichert die Referenz

Beim ersten Mal hat eine Aussehen-Prüfung nichts zum Vergleichen. Der erste Durchlauf nimmt daher das Bild auf, speichert es als Referenz und ist erfolgreich. Der Bericht sagt es: „Dieser Durchlauf hat 1 neue Referenz gespeichert: Die nächsten Durchläufe vergleichen damit.“

Von da an vergleicht jeder Durchlauf mit dieser Referenz.

Referenzen werden im Projekt gespeichert, in `allgreen/references/`, ein Bild pro Aussehen, Browser, Gerät und System. Eine Seite sieht in Chromium und WebKit, auf einem Computer und einem Telefon oder unter Windows und macOS nie genau gleich aus: Jede Kombination bekommt ihre eigene Referenz. Der erste Durchlauf auf einem anderen System (zum Beispiel macOS nach Windows) speichert daher ebenfalls neue Referenzen.

:::tip
Führen Sie den Plan einmal aus, wenn die Seite richtig aussieht, und sehen Sie sich die neuen Referenzen an, bevor Sie sich auf sie verlassen.
:::

## Zu ignorierende Bereiche

Manche Teile einer Seite ändern sich bei jedem Besuch: das heutige Datum, ein Karussell, eine Anzeige, ein Zähler „3 Personen sehen sich das gerade an“. Sie würden die Prüfung jedes Mal fehlschlagen lassen. Lassen Sie sie weg:

1. Wählen Sie **Zu ignorierenden Bereich hinzufügen**.
2. Beschreiben Sie den Bereich wie jedes Element (zum Beispiel **Seine Art und sein Name**: Art **Bereich**, Name `Neuigkeiten`).

Jeder zu ignorierende Bereich wird vor dem Vergleich mit einem einfarbigen Kasten abgedeckt. Sie können mehrere hinzufügen; **Zu ignorierenden Bereich entfernen** nimmt einen wieder weg.

Schlägt eine Aussehen-Prüfung mit „Die Seite hat sich ständig verändert“ fehl, fügen Sie die Teile, die sich bewegen, zu den zu ignorierenden Bereichen hinzu.

## Wie streng

**Wie streng** legt fest, wie viel Unterschied erlaubt ist:

- **Streng: genau gleich**: Kein einziger Punkt darf abweichen.
- **Normal**: Ein winziger Unterschied geht durch, etwa die Glättung der Buchstaben. Die übliche Wahl.
- **Locker**: Etwas mehr Unterschied geht durch. Für Seiten, die von Durchlauf zu Durchlauf leicht schwanken.

## Wenn sich das Aussehen ändert

Sieht die Seite nicht mehr wie ihre Referenz aus, schlägt die Prüfung fehl. Öffnen Sie den Fehlschlag im Bericht: Er zeigt drei Bilder nebeneinander.

- **Referenz**: das gespeicherte Bild.
- **Erhalten**: wie die Seite in diesem Durchlauf aussah.
- **Unterschiede**: wo sie sich unterscheiden, hervorgehoben.

Der Satz sagt, wie viel sich geändert hat, zum Beispiel: Das Aussehen hat sich geändert: 4,2 % des Bereichs sind anders.

Entscheiden Sie dann:

- **Es ist ein Fehler**: Beheben Sie ihn auf der Website und führen Sie den Plan erneut aus.
- **Die Änderung ist gewollt** (ein neues Design, ein neues Foto): Wählen Sie **Neues Aussehen übernehmen**. Das erhaltene Bild wird zur Referenz: „Übernommen: Die nächsten Durchläufe vergleichen mit diesem Aussehen.“

Wenn sich viele Aussehen auf einmal geändert haben, zum Beispiel nach einer Neugestaltung, übernimmt **Jedes neue Aussehen übernehmen** oben im Bericht alle in einem Schritt.

:::note
Hat jemand nach diesem Durchlauf ein neueres Aussehen übernommen, weigert sich Allgreen, es durch ein älteres zu ersetzen. Führen Sie den Plan erneut aus, um mit der neueren Referenz zu vergleichen.
:::

:::caution[Teilen Sie die Referenzen mit den Plänen]
Referenzen gehören zum Projekt, wie die Pläne. Wenn Sie den Projektordner teilen oder in Git aufbewahren, nehmen Sie `allgreen/references/` mit.
:::
