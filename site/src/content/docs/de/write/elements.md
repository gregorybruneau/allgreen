---
title: Das richtige Element finden
description: Sagen Sie Allgreen, auf welche Schaltfläche, welchen Link, welches Feld oder welchen Text ein Schritt wirkt, damit es sie jedes Mal findet.
sidebar:
  order: 2
---

Die meisten Schritte wirken auf ein **Element** der Seite: eine Schaltfläche zum Anklicken, ein Feld zum Ausfüllen, einen Text zum Prüfen. Unter **Das Element** sagen Sie Allgreen, woran es zu erkennen ist, so wie Sie es einer Kollegin beschreiben würden: „die Schaltfläche **Anmelden**“, „das Feld mit der Beschriftung **E-Mail**“.

![Ein geöffneter Schritt mit seinen Feldern für das Element](../../../../assets/screens/de/step-fields.png)

## Allgreen ausfüllen lassen

Am schnellsten klicken Sie das Element auf der Seite an: Wählen Sie **Auf der Seite auswählen** und klicken Sie darauf. Siehe [Auf der Seite auswählen](/allgreen/de/write/recording/#auf-der-seite-auswählen). Wenn Allgreen das Element nicht benennen kann, beschreiben Sie es selbst, wie unten gezeigt.

## Erkennen an

Wählen Sie unter **Erkennen an** einen Weg:

| Weg | Wofür | Beispiel |
| --- | --- | --- |
| **Seine Art und sein Name** | Schaltflächen, Links, Überschriften, Kontrollkästchen… Wählen Sie unter **Art des Elements** die Art; geben Sie unter **Angezeigter Name** seinen sichtbaren Text oder seine Beschriftung ein. | Art **Schaltfläche**, Name `In den Warenkorb` |
| **Seine Beschriftung** | Ein Formularfeld, an der Beschriftung daneben. | `E-Mail` |
| **Sein sichtbarer Text** | Beliebiger Text auf der Seite: eine Meldung, ein Preis, ein Titel. | `Bestellung bestätigt` |
| **Sein Hinweistext (im leeren Feld)** | Ein Feld ohne Beschriftung, an dem grauen Hinweis, den es zeigt, solange es leer ist. | `Im Shop suchen` |
| **Seine Bildbeschreibung (Alternativtext)** | Ein Bild, an der Beschreibung für Menschen, die es nicht sehen können. | `Firmenlogo` |
| **Sein Tooltip** | Ein Element, an dem kleinen Text, der erscheint, wenn die Maus darauf ruht. | `Schließen` |
| **Seine Test-ID (von den Entwicklern vergeben)** | Ein Element, das Ihre Entwickler für Tests markiert haben. Fragen Sie sie nach der ID. | `checkout-button` |
| **Sein Code in der Seite (für Fortgeschrittene)** | Der letzte Ausweg, wenn nichts anderes das Element benennt. Fragen Sie einen Entwickler. | `#cart .total` |

Die häufigsten Arten stehen unter **Art des Elements** ganz oben: Schaltfläche, Link, Textfeld, Kontrollkästchen, Optionsfeld, Auswahlliste, Überschrift, Bereich, Fenster, Navigation, Bild, Listeneintrag. **Weitere Arten** enthält die übrigen.

Bei **Seine Art und sein Name** können Sie **Angezeigter Name** leer lassen, um jeden Namen zu akzeptieren: zum Beispiel „das Dialogfenster“, egal mit welchem Titel.

### Nur genau dieser Text

Standardmäßig muss der eingegebene Text nur ein **Teil** des Textes des Elements sein, und Groß- und Kleinschreibung spielt keine Rolle: `in den warenkorb` findet eine Schaltfläche namens „In den Warenkorb (2)“. Haken Sie **Nur genau dieser Text** an, wenn der ganze Text übereinstimmen muss, einschließlich Groß- und Kleinschreibung.

## Wenn mehrere Elemente passen

Eine Seite hat oft mehrere Schaltflächen „In den Warenkorb“. Passt mehr als ein Element, schlägt der Schritt fehl, und der Bericht sagt, wie viele gepasst haben. Geben Sie an, welches gemeint ist:

- **Welches**: `1` für das erste, `2` für das zweite, in der Reihenfolge der Seite.
- **Das letzte**: das letzte davon, egal wie viele es gibt.
- **Das den Text enthält**: dasjenige, das irgendwo darin einen Text enthält. Nützlich für Zeilen und Karten: die Schaltfläche „Entfernen“ **in der Zeile, die** „Blaue Tasse“ **enthält**.
- **Nur in einem Bereich suchen**: nur innerhalb eines anderen Elements suchen, etwa eines Bereichs, eines Formulars, eines Fensters oder einer Produktkarte. Den Bereich beschreiben Sie genauso wie ein Element. Ein Bereich kann selbst in einem anderen Bereich liegen, bis zu drei Ebenen tief. **Bereich entfernen** nimmt ihn wieder weg.

Der Satz des Schritts zeigt Ihre Wahl, zum Beispiel: Auf die 2. Schaltfläche „In den Warenkorb“ im Bereich „Produkt B“ klicken.

## Wo ist es? (eingebettete Rahmen)

Manche Teile einer Seite sind eine andere, darin eingebettete Seite: ein Zahlungsformular, eine Karte, ein Videoplayer. Allgreen sieht nicht hinein, wenn Sie es nicht angeben. Unter **Wo ist es?**:

- **Auf der Seite**: der übliche Fall.
- **In einem eingebetteten Rahmen, nach seinem Titel**: Geben Sie den **Titel des Rahmens** ein.
- **In einem eingebetteten Rahmen, nach seiner Position**: Geben Sie **Welcher Rahmen (1 = der erste der Seite)** ein.

## Tipps für Schritte, die weiter funktionieren

Ein Plan sollte auch dann noch erfolgreich sein, wenn sich die Website ein wenig ändert. Wählen Sie die Art, ein Element zu erkennen, die auch ein Besucher nutzen würde, denn sie ändert sich am wenigsten:

- Bevorzugen Sie **Seine Art und sein Name** und **Seine Beschriftung**. Sie folgen dem, was ein Besucher sieht und liest.
- Verwenden Sie **Sein sichtbarer Text** für Meldungen und Inhalte, nicht für Schaltflächen (ein Text kann an mehreren Stellen stehen).
- Verwenden Sie **Seine Test-ID**, wenn Ihre Entwickler solche vergeben: Sie sind dafür gemacht, gleich zu bleiben.
- Vermeiden Sie **Sein Code in der Seite (für Fortgeschrittene)**: Er bricht, wenn Entwickler den Aufbau der Seite ändern, auch wenn sich sichtbar nichts geändert hat.
- Vermeiden Sie **Welches**, wo es geht: Positionen ändern sich, wenn Inhalte hinzukommen. **Das den Text enthält** oder **Nur in einem Bereich suchen** halten meist länger.
- Halten Sie Namen kurz und beständig. `In den Warenkorb` hält länger als `In den Warenkorb – nur noch 3 da!`.

:::tip
Wenn ein Schritt mit „Kein Element passt“ fehlschlägt, öffnen Sie das Bildschirmfoto des Fehlschlags: Der Text kann leicht abweichen (ein Tippfehler, andere Worte), oder das Element liegt in einem eingebetteten Rahmen.
:::

:::note[Unter der Haube]
Jeder Weg unter **Erkennen an** ist in Playwright eine [Elementsuche](https://playwright.dev/docs/locators): [`getByRole`](https://playwright.dev/docs/api/class-locator#locator-get-by-role), [`getByLabel`](https://playwright.dev/docs/api/class-locator#locator-get-by-label), [`getByText`](https://playwright.dev/docs/api/class-locator#locator-get-by-text), [`getByPlaceholder`](https://playwright.dev/docs/api/class-locator#locator-get-by-placeholder), [`getByAltText`](https://playwright.dev/docs/api/class-locator#locator-get-by-alt-text), [`getByTitle`](https://playwright.dev/docs/api/class-locator#locator-get-by-title), [`getByTestId`](https://playwright.dev/docs/api/class-locator#locator-get-by-test-id) und [CSS](https://playwright.dev/docs/locators#locate-by-css-or-xpath). **Nur genau dieser Text** ist die Option [`exact`](https://playwright.dev/docs/locators#locate-by-text). **Welches** und **Das letzte** sind [`nth`](https://playwright.dev/docs/api/class-locator#locator-nth) und [`last`](https://playwright.dev/docs/api/class-locator#locator-last); **Das den Text enthält** ist [`filter`](https://playwright.dev/docs/api/class-locator#locator-filter); **Nur in einem Bereich suchen** [verkettet zwei Suchen](https://playwright.dev/docs/locators#matching-inside-a-locator). Eingebettete Rahmen verwenden [`contentFrame`](https://playwright.dev/docs/api/class-locator#locator-content-frame) (siehe [Frames](https://playwright.dev/docs/frames)). Eine solche Suche schlägt fehl, wenn mehrere Elemente passen: Das ist die [Strenge](https://playwright.dev/docs/locators#strictness) von Playwright.
:::
