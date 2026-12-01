---
title: Prüfungen
description: Jede Prüfung, die ein Plan an einem Element, an der Seite oder an einem Feld vornehmen kann.
sidebar:
  order: 4
---

Eine **Prüfung** ist ein Schritt, der erfolgreich ist oder fehlschlägt. Mit ihr sagt Ihnen ein Plan, dass Ihre Website funktioniert: „die Bestätigungsmeldung wird angezeigt“, „im Warenkorb stehen 2 Artikel“, „die Adresse endet auf /danke“.

Um eine hinzuzufügen, wählen Sie **Schritt hinzufügen** und dann unter **Prüfen** eine der drei Gruppen:

- **Ein Element prüfen**: etwas auf der Seite.
- **Die Seite prüfen**: ihre Adresse, ihren Titel, ihren letzten Dialog, ihr Aussehen.
- **Ein Feld prüfen**: was ein Feld enthält.

Wählen Sie dann unter **Was geprüft wird** die genaue Prüfung. Sie können sie später ändern, das Element bleibt erhalten.

:::note[Prüfungen warten ein wenig]
Eine Prüfung schlägt nicht beim ersten Blick fehl. Sie wartet einige Sekunden, bis sie erfolgreich ist (die **Geduld**, eingestellt in den **Projekteinstellungen**), und schlägt erst dann fehl. Pausen vor einer Prüfung brauchen Sie also nicht.
:::

## Ein Element prüfen

Geben Sie zuerst an, welches Element gemeint ist, wie bei jedem Schritt (siehe [Das richtige Element finden](/allgreen/de/write/elements/)). Dann unter **Was geprüft wird**:

| Was geprüft wird | Erfolgreich, wenn |
| --- | --- |
| **wird angezeigt** | Das Element ist auf der Seite sichtbar. Die häufigste Prüfung. |
| **wird nicht angezeigt** | Das Element fehlt oder ist verborgen: eine verschwundene Fehlermeldung, ein geschlossenes Fenster. |
| **ist auf der Seite, auch unsichtbar** | Das Element ist in der Seite vorhanden, sichtbar oder nicht. |
| **enthält einen Text** | Der Text des Elements enthält den **Erwarteten Text**. |
| **wie viele es gibt** | Genau **Wie viele** Elemente passen (`0` oder mehr). Zum Beispiel 3 Zeilen im Warenkorb. |
| **ist aktiviert** | Eine Schaltfläche oder ein Feld kann benutzt werden. |
| **ist deaktiviert** | Eine Schaltfläche oder ein Feld ist ausgegraut und kann nicht benutzt werden. |
| **ist angehakt** | Ein Kontrollkästchen oder Optionsfeld ist angehakt. |
| **ist bearbeitbar** | Sie können in das Feld schreiben (es ist nicht schreibgeschützt oder deaktiviert). |
| **ist leer** | Ein Feld enthält nichts, oder ein Element hat keinen Text. |
| **hat den Fokus** | Das Element hat den Cursor, zum Beispiel das Feld, in das Sie gerade schreiben. |
| **ist ohne Scrollen sichtbar** | Das Element ist so, wie der Bildschirm gerade ist, ohne Scrollen zu sehen. |
| **hat ein Attribut** | Eine der verborgenen Eigenschaften des Elements hat einen bestimmten Wert (siehe unten). |
| **sieht gleich aus** | Das Element sieht genauso aus wie ein gespeichertes Bild. Siehe [Aussehen prüfen](/allgreen/de/write/looks/). |

### Das Gegenteil

Die meisten Element-Prüfungen haben ein Kästchen **Das Gegenteil (prüft, dass es nicht so ist)**. Haken Sie es an, um das Umgekehrte zu prüfen: „ist nicht aktiviert“, „ist nicht angehakt“, „enthält den Text nicht“, „die Anzahl ist nicht 3“.

**wird angezeigt** und **wird nicht angezeigt** sind bereits das Gegenteil voneinander, daher haben sie kein Kästchen. **sieht gleich aus** hat ebenfalls keines.

### Genauer Text

Bei **enthält einen Text** muss der Text nur ein Teil des Textes des Elements sein: `2 Artikel` ist erfolgreich bei „Ihr Warenkorb: 2 Artikel“. Haken Sie **Genau dieser Text** an, wenn der ganze Text genau dieser Text sein muss.

### Anzahlen

**wie viele es gibt** zählt jedes Element, das zur Beschreibung passt, zum Beispiel jede Schaltfläche „Entfernen“ oder jeden Listeneintrag im Bereich „Warenkorb“. Damit prüfen Sie, dass das Hinzufügen eines Produkts eine Zeile hinzufügt oder dass eine Suche nichts findet (`0`).

### Attribute

Manches ist nicht als Text sichtbar, aber die Seite enthält es: wohin ein Link führt, die Beschreibung eines Bildes. **hat ein Attribut** prüft das:

- **Attribut**: sein Name, zum Beispiel `href` für die Adresse eines Links oder `alt` für die Beschreibung eines Bildes.
- **Sein Wert**: der erwartete Wert.

Fragen Sie einen Entwickler, wenn Sie den Namen des Attributs nicht genau kennen.

## Die Seite prüfen

| Was geprüft wird | Erfolgreich, wenn |
| --- | --- |
| **ihre Adresse** | Die **Adresse der Seite** enthält den angegebenen Text, zum Beispiel `/danke` nach einer Bestellung. Haken Sie **Genau diese Adresse** an, wenn sie genau übereinstimmen muss. |
| **ihr Titel** | Der **Titel der Seite** (der Name im Browser-Tab) enthält den Text. Haken Sie **Genau dieser Titel** an, wenn er genau übereinstimmen muss. |
| **ihr letzter Dialog** | Der letzte Dialog des Browsers („Sind Sie sicher?“, „Gespeichert!“) hatte eine Meldung, die **Seine Meldung enthält** enthält. |
| **sieht gleich aus** | Die Seite sieht genauso aus wie ein gespeichertes Bild. Siehe [Aussehen prüfen](/allgreen/de/write/looks/). |

### Meldungen von Dialogen

Dialoge des Browsers sind die kleinen grauen Fenster, die der Browser selbst anzeigt, mit einer Schaltfläche OK und manchmal Abbrechen. Um einen zu prüfen:

1. Fügen Sie vor dem Klick, der ihn anzeigt, **Den nächsten Dialog beantworten** hinzu und wählen Sie **Bestätigen (OK)** oder **Ablehnen (Abbrechen)**. Ohne diesen Schritt wird der Dialog abgelehnt.
2. Fügen Sie den Klick hinzu.
3. Fügen Sie **Die Seite prüfen** mit **ihr letzter Dialog** hinzu und geben Sie einen Teil der erwarteten Meldung ein.

Der Schritt lautet dann: Prüfen, dass die Meldung des letzten Dialogs „Sind Sie sicher“ enthält.

:::note
Ein Fenster, das die Website selbst zeichnet (die meisten Cookie-Banner, Anmeldefenster), ist kein Dialog des Browsers: Prüfen Sie es als Element.
:::

## Ein Feld prüfen

**sein Wert** ist erfolgreich, wenn ein Feld genau den **Erwarteten Wert** enthält: zum Beispiel eine für Sie vorausgefüllte Postleitzahl oder die Menge im Warenkorb.

- Bei einer Liste mit Mehrfachauswahl haken Sie **Mehrere Werte (eine Liste mit Mehrfachauswahl)** an und geben jeden Wert an (**Einen hinzufügen** fügt einen weiteren hinzu).
- Der erwartete Wert kann ein Geheimwert sein: Haken Sie **Geheimwert verwenden** an (siehe [Schritte schreiben](/allgreen/de/write/steps/#einen-geheimwert-verwenden)).

:::note[Unter der Haube]
Jede Prüfung ist eine Playwright-[Assertion](https://playwright.dev/docs/test-assertions), die es erneut versucht, bis sie erfolgreich ist oder ihre Zeit abläuft: zum Beispiel [`toBeVisible`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-be-visible), [`toContainText`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-contain-text) und [`toHaveText`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-text), [`toHaveCount`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-count), [`toHaveAttribute`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-attribute), [`toHaveValue`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-value), [`toHaveURL`](https://playwright.dev/docs/api/class-pageassertions#page-assertions-to-have-url) und [`toHaveTitle`](https://playwright.dev/docs/api/class-pageassertions#page-assertions-to-have-title). „Das Gegenteil“ ist [`not`](https://playwright.dev/docs/test-assertions#negating-matchers); die Dialog-Prüfung verwendet [`expect.poll`](https://playwright.dev/docs/test-assertions#expectpoll).
:::
