---
title: Alle Schritte
description: Jeder Schritt und jede Prüfung, die Sie einem Plan hinzufügen können, mit dem Satz, den sie zeigen, und dem, was sie tun.
sidebar:
  order: 1
---

Im Plan-Editor öffnet **Schritt hinzufügen** ein Menü mit vier Gruppen: **Irgendwohin gehen**, **Auf der Seite handeln**, **Prüfen** und **Festhalten**. Sie können es auch durchsuchen: Geben Sie „klicken“, „prüfen“, „Adresse“… ein.

Jeder Schritt wird als Satz angezeigt. Die Beispiele unten sind diese Sätze. Ein Wert, der aus einem Geheimwert stammt, erscheint als `••••`.

## Irgendwohin gehen

| Schritt | Beispielsatz | Was er tut |
| --- | --- | --- |
| **Eine Seite aufrufen** | Zur Seite /warenkorb gehen | Öffnet eine Seite der Website. Geben Sie in **Adresse der Seite** den Teil nach der Adresse der Website an, beginnend mit `/`. Meist der erste Schritt eines Plans. |
| **Zurückgehen** | Zurückgehen | Geht zur vorherigen Seite zurück, wie die Zurück-Schaltfläche des Browsers. |
| **Vorwärtsgehen** | Vorwärtsgehen | Geht nach einem Zurück wieder vorwärts. |
| **Die Seite neu laden** | Die Seite neu laden | Lädt die Seite erneut. |
| **Zum ersten Tab zurückkehren** | Zum ersten Tab zurückkehren | Kehrt nach einem Klick, der einen neuen Tab geöffnet hat, zu dem Tab zurück, in dem der Plan begonnen hat. |
| **Warten, bis…** | Warten, bis die Statusmeldung „Lädt“ verschwindet (höchstens 10 s) | Wartet, bis ein Element **erscheint** oder **verschwindet**, höchstens 1 bis 120 Sekunden lang. Besser als eine feste Zeit zu warten. |
| **Kurz warten** | 2000 ms warten | Pausiert eine feste Zeit, in Millisekunden (1000 = 1 Sekunde, höchstens 30000). Nur als letzter Ausweg: Die anderen Schritte warten bereits auf die Seite. |

## Auf der Seite handeln

| Schritt | Beispielsatz | Was er tut |
| --- | --- | --- |
| **Klicken** | Auf die Schaltfläche „In den Warenkorb“ klicken | Klickt auf ein Element. **Art des Klicks**: **Einfacher Klick**, **Doppelklick** oder **Rechtsklick**. **Was der Klick bewirkt**: **Nichts weiter**, **Öffnet einen neuen Tab (die nächsten Schritte finden dort statt)** oder **Lädt eine Datei herunter** (siehe [Tabs, Dialoge und Downloads](/allgreen/de/write/tabs-dialogs-downloads/)). |
| | Auf „Produkt B“ doppelklicken | Ein Doppelklick. |
| | Auf den Link „AGB“ klicken, was einen neuen Tab öffnet | Ein Klick, der einen Tab öffnet. |
| | Auf den Link „Rechnung“ klicken und eine Datei herunterladen, deren Name „.pdf“ enthält | Ein Klick, der eine Datei herunterlädt. |
| **Mit der Maus über ein Element fahren** | Mit der Maus über die Schaltfläche „Konto“ fahren | Bewegt die Maus darüber, ohne zu klicken: Menüs, die sich beim Darüberfahren öffnen, Tooltips. |
| **Ein Feld ausfüllen** | „E-Mail“ mit „ana@example.com“ ausfüllen | Gibt einen Text in ein Feld ein. Kann **Geheimwert verwenden**. Schalten Sie **Taste für Taste eingeben (für Felder, die auf jede Taste reagieren)** für Suchfelder ein, die schon beim Tippen Vorschläge machen. Leer gelassen, leert er das Feld. |
| | „par“ Taste für Taste in „Ort“ eingeben | Taste für Taste eingegeben. |
| | „Gutschein“ leeren | Ein leerer Wert leert das Feld. |
| **In einer Liste auswählen** | „Deutschland“ in „Land“ auswählen | Wählt eine Option in einer Auswahlliste. **Mehrere Optionen** wählt mehr als eine in einer Liste, die das erlaubt. Kann einen Geheimwert verwenden. |
| **Anhaken oder Haken entfernen** | Haken bei „Ich akzeptiere die AGB“ setzen / Haken bei „Newsletter“ entfernen | Setzt oder entfernt einen Haken in einem Kästchen oder wählt ein Optionsfeld. |
| **Eine Taste drücken** | Taste „Enter“ in „Suche“ drücken | Drückt eine Taste wie `Enter`, `Tab`, `Escape` oder `ArrowDown`, auf der Seite oder in einem bestimmten Element (**In einem bestimmten Element drücken**). |
| **Eine Datei hochladen** | „lebenslauf.pdf“ in „Ihr Lebenslauf“ hochladen | Sendet eine oder mehrere Dateien über ein Formular. Die Dateien werden im Projekt aufbewahrt, damit der Plan sie überall findet, wo er läuft. |
| **Ziehen und ablegen** | „Aufgabe 1“ auf den Bereich „Erledigt“ ziehen | Zieht ein Element und legt es auf einem anderen ab. |
| **Zu einem Element scrollen** | Zur Überschrift „Kontakt“ scrollen | Scrollt, bis das Element auf dem Bildschirm ist. |
| **Die Seite scrollen** | Die Seite um 3 Bildschirme nach unten scrollen | Scrollt **Nach unten** oder **Nach oben**, um 1 bis 20 Bildschirmhöhen. |
| **Ein Element fokussieren** | „E-Mail“ fokussieren | Setzt den Cursor in ein Element, ohne zu klicken. |
| **Ein Element antippen** | Die Schaltfläche „Menü“ antippen | Berührt ein Element mit dem Finger, auf einem Telefon oder Tablet. Auf einem Computer wird es angeklickt. |
| **Den nächsten Dialog beantworten** | Beim nächsten Dialog „Berlin“ eingeben und bestätigen | Legt fest, wie der nächste Dialog des Browsers beantwortet wird: **Bestätigen (OK)** (mit einem optionalen **Einzugebender Text**) oder **Ablehnen (Abbrechen)**. Setzen Sie ihn vor den Klick, der den Dialog anzeigt. |

## Prüfen

Wählen Sie **Ein Element prüfen**, **Die Seite prüfen** oder **Ein Feld prüfen** und dann **Was geprüft wird**.

### Ein Element prüfen

Die meisten haben **Das Gegenteil (prüft, dass es nicht so ist)**: Der Satz sagt dann „nicht“…

| Was geprüft wird | Beispielsatz | Erfolgreich, wenn |
| --- | --- | --- |
| **wird angezeigt** | Prüfen, dass „Bestellung bestätigt“ sichtbar ist | Das Element ist sichtbar. Die häufigste Prüfung. |
| **wird nicht angezeigt** | Prüfen, dass die Hinweismeldung „Fehler“ nicht sichtbar ist | Das Element fehlt oder ist verborgen. |
| **ist auf der Seite, auch unsichtbar** | Prüfen, dass der Bereich „Warenkorb“ auf der Seite vorhanden ist, auch wenn unsichtbar | Das Element ist in der Seite vorhanden, sichtbar oder nicht. |
| **enthält einen Text** | Prüfen, dass die Statusmeldung „Summe“ den Text „42 €“ enthält | Der Text des Elements enthält den angegebenen Text oder ist genau dieser (**Genau dieser Text**). |
| **wie viele es gibt** | Prüfen, dass der Artikel „Produkt“ genau 3-mal vorhanden ist | Genau so viele Elemente passen (**Wie viele**, 0 oder mehr). |
| **ist aktiviert** | Prüfen, dass die Schaltfläche „Bezahlen“ aktiviert ist | Das Element kann benutzt werden. |
| **ist deaktiviert** | Prüfen, dass die Schaltfläche „Bezahlen“ deaktiviert ist | Das Element ist ausgegraut. |
| **ist angehakt** | Prüfen, dass „Angemeldet bleiben“ angehakt ist | Das Kästchen oder Optionsfeld ist angehakt. |
| **ist bearbeitbar** | Prüfen, dass „Name“ bearbeitbar ist | Man könnte in das Feld tippen. |
| **ist leer** | Prüfen, dass „Suche“ leer ist | Das Feld oder das Element enthält nichts. |
| **hat den Fokus** | Prüfen, dass „E-Mail“ den Fokus hat | Der Cursor ist in diesem Element. |
| **ist ohne Scrollen sichtbar** | Prüfen, dass die Schaltfläche „Kaufen“ ohne Scrollen auf dem Bildschirm zu sehen ist | Das Element ist ohne Scrollen sichtbar. |
| **hat ein Attribut** | Prüfen, dass der Link „Start“ das Attribut „href“ mit dem Wert „/“ hat | Eine der verborgenen Eigenschaften des Elements (**Attribut**, zum Beispiel `href` für die Adresse eines Links oder `alt` für die Beschreibung eines Bildes) hat **Sein Wert**. Kann einen Geheimwert verwenden. |
| **sieht gleich aus** | Prüfen, dass der Seitenkopf „Kopfzeile“ genauso aussieht wie „Kopfzeile“ | Das Element sieht so aus wie beim Speichern der Referenz (siehe unten). |

### Die Seite prüfen

| Was geprüft wird | Beispielsatz | Erfolgreich, wenn |
| --- | --- | --- |
| **ihre Adresse** | Prüfen, dass die Adresse /danke enthält | Die Adresse der Seite enthält den Text oder ist genau dieser (**Genau diese Adresse**). |
| **ihr Titel** | Prüfen, dass der Titel „Kasse“ enthält | Der Titel (der Name im Browser-Tab) enthält den Text oder ist genau dieser (**Genau dieser Titel**). |
| **ihr letzter Dialog** | Prüfen, dass die Meldung des letzten Dialogs „Sind Sie sicher“ enthält | Die Meldung des letzten Dialogs des Browsers enthält den Text (**Seine Meldung enthält**). |
| **sieht gleich aus** | Prüfen, dass die Seite genauso aussieht wie „Start“ (1 Bereich ignoriert) | Die Seite, **Was auf dem Bildschirm ist** oder **Die ganze Seite**, sieht so aus wie beim Speichern der Referenz. |

### Ein Feld prüfen

| Was geprüft wird | Beispielsatz | Erfolgreich, wenn |
| --- | --- | --- |
| **sein Wert** | Prüfen, dass „Postleitzahl“ den Wert „10115“ hat | Das Feld enthält genau den **Erwarteter Wert**. **Mehrere Werte (eine Liste mit Mehrfachauswahl)** prüft jede Auswahl einer Liste. Kann einen Geheimwert verwenden. |

### Sieht gleich aus

Der erste Durchlauf einer Prüfung „sieht gleich aus“ speichert ein Bild als **Referenz** (geben Sie ihr einen **Name der Referenz**). Die nächsten Durchläufe vergleichen damit. Sie können einen **Zu ignorierenden Bereich hinzufügen** (ein Datum, eine Werbung, ein Karussell) und **Wie streng** wählen: **Streng: genau gleich**, **Normal** oder **Locker**. Wenn sich das Aussehen absichtlich geändert hat, öffnen Sie den Fehlschlag und klicken Sie auf **Neues Aussehen übernehmen** (oder im Bericht auf **Jedes neue Aussehen übernehmen**). Siehe [Sieht gleich aus](/allgreen/de/write/looks/).

## Festhalten

| Schritt | Beispielsatz | Was er tut |
| --- | --- | --- |
| **Bildschirmfoto aufnehmen** | Bildschirmfoto „Voller Warenkorb“ der ganzen Seite aufnehmen | Nimmt ein Bild auf, das im Bericht für jeden Browser und jedes Gerät erscheint. **Was aufgenommen wird**: **Was auf dem Bildschirm ist**, **Die ganze Seite** oder **Ein Element**. |

## Das Element, auf das ein Schritt wirkt

Die meisten Schritte wirken auf ein Element. Sie beschreiben es mit **Erkennen an** (seine Art und sein Name, seine Beschriftung, sein sichtbarer Text…) und können es eingrenzen mit **Welches**, **Das letzte**, **Das den Text enthält**, **Nur in einem Bereich suchen** oder **Wo ist es?** (ein eingebetteter Rahmen). Siehe [die Anleitung zu Elementen](/allgreen/de/write/elements/).
