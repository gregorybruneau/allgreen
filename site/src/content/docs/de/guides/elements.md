---
title: Das richtige Element finden
description: Sagen Sie Allgreen, auf welche Schaltfläche, welchen Link, welches Feld oder welchen Text ein Schritt wirkt, damit es sie jedes Mal findet.
sidebar:
  order: 2
---

Die meisten Schritte wirken auf ein **Element** der Seite: eine Schaltfläche zum Klicken, ein Feld zum Ausfüllen, einen Text zum Prüfen. Unter **Das Element** sagen Sie Allgreen, woran es zu erkennen ist, so wie Sie es einem Kollegen beschreiben würden: „die Schaltfläche **Anmelden**“, „das Feld mit der Beschriftung **E-Mail**“.

![Ein geöffneter Schritt mit den Feldern seines Elements](../../../../assets/screens/de/step-fields.png)

## Allgreen ausfüllen lassen: „Auf der Seite auswählen“

Der schnellste Weg: Wählen Sie **Auf der Seite auswählen**. Ein Browserfenster öffnet sich auf der Seite, auf die der Schritt wirkt (der Seite des letzten Schritts **Eine Seite aufrufen** davor). Klicken Sie in diesem Fenster auf das Element: Allgreen schließt es und füllt die Felder für Sie aus. Wählen Sie **Abbrechen**, um aufzugeben.

Der erste Klick in diesem Fenster wählt das Element. Ein Element, das erst nach anderen Klicks erscheint (ein geöffnetes Menü, ein ausgefülltes Formular), beschreiben Sie leichter selbst.

Meldet Allgreen, dass es dieses Element noch nicht benennen kann, beschreiben Sie es selbst in den Feldern, wie unten erklärt.

## Erkennen an

Wählen Sie einen Weg in **Erkennen an**:

| Weg | Wofür | Beispiel |
| --- | --- | --- |
| **Seine Art und sein Name** | Schaltflächen, Links, Überschriften, Kontrollkästchen… Wählen Sie in **Art des Elements** die Art; geben Sie in **Angezeigter Name** seinen sichtbaren Text oder seine Beschriftung ein. | Art **Schaltfläche**, Name `In den Warenkorb` |
| **Seine Beschriftung** | Ein Formularfeld, nach der Beschriftung daneben. | `E-Mail` |
| **Sein sichtbarer Text** | Jeder Text auf der Seite: eine Meldung, ein Preis, ein Titel. | `Bestellung bestätigt` |
| **Sein Hinweistext (im leeren Feld)** | Ein Feld ohne Beschriftung, nach dem grauen Hinweis, den es zeigt, solange es leer ist. | `Im Shop suchen` |
| **Seine Bildbeschreibung (Alternativtext)** | Ein Bild, nach der Beschreibung für Menschen, die es nicht sehen können. | `Firmenlogo` |
| **Sein Tooltip** | Ein Element, nach dem kleinen Text, der erscheint, wenn die Maus darauf ruht. | `Schließen` |
| **Seine Test-ID (von den Entwicklern vergeben)** | Ein Element, das Ihre Entwickler für Tests markiert haben. Fragen Sie sie nach der ID. | `checkout-button` |
| **Sein Code in der Seite (für Fortgeschrittene)** | Der letzte Ausweg, wenn nichts anderes das Element benennt. Fragen Sie einen Entwickler. | `#cart .total` |

Die häufigsten Arten stehen in **Art des Elements** zuerst: Schaltfläche, Link, Textfeld, Kontrollkästchen, Optionsfeld, Auswahlliste, Überschrift, Bereich, Fenster, Navigation, Bild, Listeneintrag. **Weitere Arten** enthält die übrigen.

Mit **Seine Art und sein Name** können Sie **Angezeigter Name** leer lassen, um jeden Namen zu akzeptieren: zum Beispiel „das Dialogfenster“, egal wie es heißt.

### Nur genau dieser Text

Standardmäßig muss der eingegebene Text nur **Teil** des Texts des Elements sein, und Groß- und Kleinschreibung spielt keine Rolle: `in den warenkorb` findet eine Schaltfläche namens „In den Warenkorb (2)“. Haken Sie **Nur genau dieser Text** an, wenn der ganze Text übereinstimmen muss, einschließlich Groß- und Kleinschreibung.

## Wenn mehrere Elemente passen

Eine Seite hat oft mehrere Schaltflächen „In den Warenkorb“. Passt mehr als ein Element, schlägt der Schritt fehl, und der Bericht sagt, wie viele gepasst haben. Geben Sie an, welches Sie meinen:

- **Welches**: `1` für das erste, `2` für das zweite, in der Reihenfolge auf der Seite.
- **Das letzte**: das letzte davon, egal wie viele es sind.
- **Das den Text enthält**: dasjenige, das irgendwo einen Text enthält. Nützlich für Zeilen und Karten: die Schaltfläche „Entfernen“ **in der Zeile, die** „Blaue Tasse“ **enthält**.
- **Nur in einem Bereich suchen**: nur innerhalb eines anderen Elements suchen, etwa eines Bereichs, eines Formulars, eines Fensters oder einer Produktkarte. Den Bereich beschreiben Sie wie ein Element. Ein Bereich kann selbst in einem anderen Bereich liegen, bis zu drei Ebenen tief. **Bereich entfernen** nimmt ihn wieder weg.

Der Satz des Schritts zeigt Ihre Wahl, zum Beispiel: Auf die 2. Schaltfläche „In den Warenkorb“ im Bereich „Produkt B“ klicken.

## Wo ist es? (eingebettete Rahmen)

Manche Teile einer Seite sind eine andere Seite, die darin eingebettet ist: ein Zahlungsformular, eine Karte, ein Videoplayer. Allgreen sieht nicht hinein, solange Sie es nicht angeben. In **Wo ist es?**:

- **Auf der Seite**: der übliche Fall.
- **In einem eingebetteten Rahmen, nach seinem Titel**: Geben Sie **Titel des Rahmens** ein.
- **In einem eingebetteten Rahmen, nach seiner Position**: Geben Sie **Welcher Rahmen (1 = der erste der Seite)** ein.

## Tipps für Schritte, die weiter funktionieren

Ein Plan sollte auch dann erfolgreich sein, wenn sich die Website ein wenig ändert. Wählen Sie den Weg, ein Element zu erkennen, den auch ein Besucher nehmen würde, denn er ändert sich am wenigsten:

- Bevorzugen Sie **Seine Art und sein Name** und **Seine Beschriftung**. Sie folgen dem, was ein Besucher sieht und liest.
- Verwenden Sie **Sein sichtbarer Text** für Meldungen und Inhalte, nicht für Schaltflächen (ein Text kann an mehreren Stellen stehen).
- Verwenden Sie **Seine Test-ID**, wenn Ihre Entwickler welche vergeben: Sie sind dafür gemacht, gleich zu bleiben.
- Vermeiden Sie **Sein Code in der Seite (für Fortgeschrittene)**: Er bricht, wenn Entwickler den Aufbau der Seite ändern, selbst wenn sich sichtbar nichts geändert hat.
- Vermeiden Sie **Welches**, wenn möglich: Positionen ändern sich, wenn Inhalte hinzukommen. **Das den Text enthält** oder **Nur in einem Bereich suchen** hält meist länger.
- Halten Sie Namen kurz und stabil. `In den Warenkorb` hält länger als `In den Warenkorb – nur noch 3 übrig!`.

:::tip
Schlägt ein Schritt mit „Kein Element passt“ fehl, öffnen Sie das Bildschirmfoto des Fehlschlags: Der Text weicht vielleicht leicht ab (ein Tippfehler, andere Wörter), oder das Element liegt in einem eingebetteten Rahmen.
:::
