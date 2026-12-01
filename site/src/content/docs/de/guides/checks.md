---
title: Prüfungen
description: Alle Prüfungen, die ein Plan an einem Element, an der Seite oder an einem Feld vornehmen kann.
sidebar:
  order: 3
---

Eine **Prüfung** ist ein Schritt, der erfolgreich ist oder fehlschlägt. So sagt Ihnen ein Plan, dass Ihre Website funktioniert: „die Bestätigungsmeldung wird angezeigt“, „der Warenkorb zeigt 2 Artikel“, „die Adresse endet auf /danke“.

Um eine hinzuzufügen, wählen Sie **Schritt hinzufügen** und dann eine der drei Familien unter **Prüfen**:

- **Ein Element prüfen**: etwas auf der Seite.
- **Die Seite prüfen**: ihre Adresse, ihr Titel, ihr letzter Dialog, ihr Aussehen.
- **Ein Feld prüfen**: was ein Feld enthält.

Wählen Sie dann die genaue Prüfung in **Was geprüft wird**. Sie können sie später ändern, das Element bleibt.

:::note[Prüfungen warten ein wenig]
Eine Prüfung schlägt nicht beim ersten Blick fehl. Sie wartet einige Sekunden, bis sie erfolgreich ist (die **Geduld**, eingestellt in den **Projekteinstellungen**), und schlägt erst dann fehl. Sie brauchen also keine Pausen vor einer Prüfung.
:::

## Ein Element prüfen

Geben Sie zuerst an, welches Element, wie bei jedem Schritt (siehe [Das richtige Element finden](/allgreen/de/guides/elements/)). Dann in **Was geprüft wird**:

| Was geprüft wird | Erfolgreich, wenn |
| --- | --- |
| **wird angezeigt** | Das Element ist auf der Seite sichtbar. Die häufigste Prüfung. |
| **wird nicht angezeigt** | Das Element fehlt oder ist verborgen: eine verschwundene Fehlermeldung, ein geschlossenes Fenster. |
| **ist auf der Seite, auch unsichtbar** | Das Element ist auf der Seite vorhanden, sichtbar oder nicht. |
| **enthält einen Text** | Der Text des Elements enthält den **Erwarteter Text**. |
| **wie viele es gibt** | Genau **Wie viele** Elemente passen (`0` oder mehr). Zum Beispiel 3 Zeilen im Warenkorb. |
| **ist aktiviert** | Eine Schaltfläche oder ein Feld kann benutzt werden. |
| **ist deaktiviert** | Eine Schaltfläche oder ein Feld ist ausgegraut und kann nicht benutzt werden. |
| **ist angehakt** | Ein Kontrollkästchen oder Optionsfeld ist angehakt. |
| **ist bearbeitbar** | Sie können in das Feld schreiben (es ist nicht schreibgeschützt oder deaktiviert). |
| **ist leer** | Ein Feld enthält nichts, oder ein Element hat keinen Text. |
| **hat den Fokus** | Das Element hat den Cursor, zum Beispiel das Feld, in das Sie gerade schreiben. |
| **ist ohne Scrollen sichtbar** | Das Element ist auf dem Bildschirm sichtbar, so wie er ist, ohne zu scrollen. |
| **hat ein Attribut** | Eine der verborgenen Eigenschaften des Elements hat einen bestimmten Wert (siehe unten). |
| **sieht gleich aus** | Das Element sieht so aus wie ein gespeichertes Bild. Siehe [Aussehen-Prüfungen](/allgreen/de/guides/looks/). |

### Das Gegenteil

Die meisten Element-Prüfungen haben ein Kästchen **Das Gegenteil (prüft, dass es nicht so ist)**. Haken Sie es an, um das Umgekehrte zu prüfen: „ist nicht aktiviert“, „ist nicht angehakt“, „enthält den Text nicht“, „die Anzahl ist nicht 3“.

**wird angezeigt** und **wird nicht angezeigt** sind bereits das Gegenteil voneinander, daher haben sie kein Kästchen. **sieht gleich aus** hat auch keines.

### Genauer Text

Mit **enthält einen Text** muss der Text nur Teil des Texts des Elements sein: `2 Artikel` ist erfolgreich bei „Ihr Warenkorb: 2 Artikel“. Haken Sie **Genau dieser Text** an, wenn der ganze Text genau dieser Text sein muss.

### Anzahlen

**wie viele es gibt** zählt jedes Element, das zur Beschreibung passt, zum Beispiel jede Schaltfläche „Entfernen“ oder jeden Listeneintrag im Bereich „Warenkorb“. Damit prüfen Sie, dass das Hinzufügen eines Produkts eine Zeile hinzufügt oder dass eine Suche nichts findet (`0`).

### Attribute

Manches ist nicht als Text sichtbar, aber die Seite enthält es: wohin ein Link führt, die Beschreibung eines Bildes. **hat ein Attribut** prüft das:

- **Attribut**: sein Name, zum Beispiel `href` für die Adresse eines Links oder `alt` für die Beschreibung eines Bildes.
- **Sein Wert**: der erwartete Wert.

Fragen Sie einen Entwickler, wenn Sie den Namen des Attributs nicht sicher wissen.

## Die Seite prüfen

| Was geprüft wird | Erfolgreich, wenn |
| --- | --- |
| **ihre Adresse** | Die **Adresse der Seite** enthält den angegebenen Text, zum Beispiel `/danke` nach einer Bestellung. Haken Sie **Genau diese Adresse** für eine genaue Übereinstimmung an. |
| **ihr Titel** | Der **Titel der Seite** (der Name im Browser-Tab) enthält den Text. Haken Sie **Genau dieser Titel** für eine genaue Übereinstimmung an. |
| **ihr letzter Dialog** | Der letzte Dialog des Browsers („Sind Sie sicher?“, „Gespeichert!“) hatte eine Meldung, die **Seine Meldung enthält** enthält. |
| **sieht gleich aus** | Die Seite sieht so aus wie ein gespeichertes Bild. Siehe [Aussehen-Prüfungen](/allgreen/de/guides/looks/). |

### Meldungen von Dialogen

Browser-Dialoge sind die kleinen grauen Fenster, die der Browser selbst anzeigt, mit einer Schaltfläche OK und manchmal Abbrechen. Um einen zu prüfen:

1. Fügen Sie vor dem Klick, der ihn anzeigt, **Den nächsten Dialog beantworten** hinzu und wählen Sie **Bestätigen (OK)** oder **Ablehnen (Abbrechen)**. Ohne diesen Schritt wird der Dialog abgelehnt.
2. Fügen Sie den Klick hinzu.
3. Fügen Sie **Die Seite prüfen** mit **ihr letzter Dialog** hinzu und geben Sie einen Teil der erwarteten Meldung ein.

Der Schritt lautet: Prüfen, dass die Meldung des letzten Dialogs „Sind Sie sicher“ enthält.

:::note
Ein Fenster, das die Website selbst zeichnet (die meisten Cookie-Banner, Anmeldefenster), ist kein Browser-Dialog: Prüfen Sie es als Element.
:::

## Ein Feld prüfen

**sein Wert** ist erfolgreich, wenn ein Feld genau den **Erwarteter Wert** enthält: zum Beispiel eine für Sie ausgefüllte Postleitzahl oder die Menge im Warenkorb.

- Für eine Liste, die mehrere Optionen erlaubt, haken Sie **Mehrere Werte (eine Liste mit Mehrfachauswahl)** an und geben jeden Wert an (**Einen hinzufügen** fügt einen weiteren hinzu).
- Der erwartete Wert kann ein Geheimwert sein: Haken Sie **Geheimwert verwenden** an (siehe [Schritte schreiben](/allgreen/de/guides/writing-steps/#einen-geheimwert-verwenden)).
