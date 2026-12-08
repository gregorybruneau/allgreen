---
title: Aussehen prüfen
description: Prüfen, dass eine Seite oder ein Element noch genauso aussieht wie vorher, und ein neues Aussehen übernehmen, wenn es sich absichtlich ändert.
sidebar:
  order: 5
---

Eine **Aussehen-Prüfung** vergleicht ein Bild der Seite oder eines einzelnen Elements mit einem zuvor gespeicherten Bild: der **Referenz**. Sie findet, was andere Prüfungen übersehen: ein zerschossenes Layout, ein fehlendes Bild, eine Schaltfläche mit neuer Farbe.

Eine Aussehen-Prüfung vergleicht ruhende Bilder. Für Bewegung (Animationen, Hover-Effekte) [filmen Sie jeden Plan](/allgreen/de/run/running/#jeden-plan-filmen-gespielt-wie-von-einer-person) und sehen Sie sich das Video an.

## Eine Aussehen-Prüfung hinzufügen

- **Die ganze Seite oder was auf dem Bildschirm ist**: Wählen Sie **Schritt hinzufügen**, dann **Die Seite prüfen**, und unter **Was geprüft wird** **sieht gleich aus**.
- **Ein einzelnes Element** (ein Seitenkopf, eine Produktkarte, ein Diagramm): Wählen Sie **Ein Element prüfen**, dann **sieht gleich aus**, und geben Sie an, welches Element (siehe [Das richtige Element finden](/allgreen/de/write/elements/)).

Füllen Sie dann aus:

- **Name der Referenz**: Jedes Aussehen eines Plans hat einen eigenen Namen, zum Beispiel `Start` oder `Warenkorb`.
- **Die ganze Seite** (beim Aussehen einer Seite): Haken Sie es an, um die ganze Seite von oben bis unten zu vergleichen. Ohne Haken wird nur verglichen, was auf dem Bildschirm ist.

Der Schritt lautet dann zum Beispiel: Prüfen, dass die Seite genauso aussieht wie „Start“.

## Der erste Durchlauf speichert die Referenz

Beim ersten Mal hat eine Aussehen-Prüfung nichts zum Vergleichen. Der erste Durchlauf nimmt also das Bild auf, speichert es als Referenz und ist erfolgreich. Der Bericht sagt es: „Dieser Durchlauf hat 1 neue Referenz gespeichert: Die nächsten Durchläufe vergleichen damit.“

Von da an vergleicht jeder Durchlauf mit dieser Referenz.

Referenzen werden im Projekt gespeichert, in `allgreen/references/`, ein Bild pro Aussehen, Browser, Gerät und Betriebssystem. Eine Seite sieht in Chromium und in WebKit, auf einem Computer und auf einem Telefon, unter Windows und unter macOS nie genau gleich aus: Jede Kombination bekommt ihre eigene Referenz. Daher speichert auch der erste Durchlauf auf einem anderen Betriebssystem (zum Beispiel macOS nach Windows) neue Referenzen.

:::tip
Führen Sie den Plan einmal aus, wenn die Seite richtig aussieht, und sehen Sie sich die neuen Referenzen an, bevor Sie sich auf sie verlassen.
:::

## Zu ignorierende Bereiche

Manche Teile einer Seite ändern sich bei jedem Besuch: das heutige Datum, ein Karussell, eine Anzeige, ein Zähler „3 Personen sehen sich das gerade an“. Sie würden die Prüfung jedes Mal fehlschlagen lassen. Lassen Sie sie weg:

1. Wählen Sie **Zu ignorierenden Bereich hinzufügen**.
2. Beschreiben Sie den Bereich wie jedes Element (zum Beispiel **Seine Art und sein Name**: Art **Bereich**, Name `Neuigkeiten`).

Jeder zu ignorierende Bereich wird vor dem Vergleich mit einem einfarbigen Kasten abgedeckt. Sie können mehrere hinzufügen; **Zu ignorierenden Bereich entfernen** nimmt einen wieder weg.

Wenn eine Aussehen-Prüfung mit „Die Seite hat sich ständig verändert“ fehlschlägt, fügen Sie die Teile, die sich bewegen, zu den zu ignorierenden Bereichen hinzu.

## Wie streng

**Wie streng** legt fest, wie viel Unterschied erlaubt ist:

- **Streng: genau gleich**: Kein einziger Punkt darf abweichen.
- **Normal**: Ein winziger Unterschied geht durch, etwa die Glättung der Buchstaben. Die übliche Wahl.
- **Locker**: Etwas mehr Unterschied geht durch. Für Seiten, die von Durchlauf zu Durchlauf leicht schwanken.

## Wenn sich das Aussehen ändert

Wenn die Seite nicht mehr wie ihre Referenz aussieht, schlägt die Prüfung fehl. Öffnen Sie den Fehlschlag im Bericht: Er zeigt drei Bilder nebeneinander.

![Ein geändertes Aussehen: die Referenz, das erhaltene Bild, die Unterschiede und Neues Aussehen übernehmen](../../../../assets/screens/de/look-changed.png)

- **Referenz**: das gespeicherte Bild.
- **Erhalten**: wie die Seite in diesem Durchlauf aussah.
- **Unterschiede**: wo sie voneinander abweichen, hervorgehoben.

Der Satz sagt, wie viel sich geändert hat, zum Beispiel: Das Aussehen hat sich geändert: 4,2 % des Bereichs sind anders.

Entscheiden Sie dann:

- **Es ist ein Fehler**: Beheben Sie ihn auf der Website und führen Sie den Plan erneut aus.
- **Die Änderung ist gewollt** (ein neues Design, ein neues Foto): Wählen Sie **Neues Aussehen übernehmen**. Das erhaltene Bild wird zur Referenz: „Übernommen: Die nächsten Durchläufe vergleichen mit diesem Aussehen.“

Wenn sich viele Aussehen auf einmal geändert haben, zum Beispiel nach einer Neugestaltung, übernimmt **Jedes neue Aussehen übernehmen** oben im Bericht alle auf einmal.

:::note
Wenn jemand nach diesem Durchlauf ein neueres Aussehen übernommen hat, weigert sich Allgreen, es durch ein älteres zu ersetzen. Führen Sie den Plan erneut aus, um mit der neueren Referenz zu vergleichen.
:::

:::caution[Referenzen zusammen mit den Plänen weitergeben]
Referenzen gehören zum Projekt, wie die Pläne. Wenn Sie den Projektordner teilen oder in git verwalten, nehmen Sie `allgreen/references/` mit auf.
:::

:::note[Unter der Haube]
Eine Aussehen-Prüfung ist der [visuelle Vergleich](https://playwright.dev/docs/test-snapshots) von Playwright: [`expect(page).toHaveScreenshot`](https://playwright.dev/docs/api/class-pageassertions#page-assertions-to-have-screenshot-1) für die Seite, [`expect(locator).toHaveScreenshot`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-screenshot-1) für ein Element. **Zu ignorierende Bereiche** sind seine Option `mask`, **Wie streng** die erlaubten Unterschiede, und **Neues Aussehen übernehmen** tut, was `--update-snapshots` tut.
:::
