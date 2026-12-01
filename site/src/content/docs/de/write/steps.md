---
title: Schritte schreiben
description: Jede Art von Schritt, die Sie einem Plan hinzufügen können, und wie Sie Schritte bearbeiten, verschieben und löschen.
sidebar:
  order: 1
---

Ein Plan ist eine Liste von Schritten. Jeden fügen Sie mit **Schritt hinzufügen** hinzu. Das öffnet ein Fenster mit allen Arten von Schritten, in vier Gruppen. Geben Sie oben im Suchfeld ein Wort ein (etwa „klicken“, „prüfen“ oder „Adresse“), um schnell einen zu finden.

![Das Fenster „Schritt hinzufügen“](../../../../assets/screens/de/add-step.png)

## Irgendwohin gehen

| Schritt | Was er tut |
| --- | --- |
| **Eine Seite aufrufen** | Öffnet eine Seite der Website, zum Beispiel `/cart`. Meist der erste Schritt eines Plans. |
| **Zurückgehen** | Geht zur vorherigen Seite zurück, wie die Zurück-Schaltfläche des Browsers. |
| **Vorwärtsgehen** | Geht nach einem Zurück wieder vorwärts. |
| **Die Seite neu laden** | Lädt die Seite erneut, wie die Neu-laden-Schaltfläche des Browsers. |
| **Zum ersten Tab zurückkehren** | Kehrt nach einem Klick, der einen neuen Tab geöffnet hat, zu dem Tab zurück, in dem der Plan begonnen hat. |
| **Warten, bis…** | Wartet, bis ein Element erscheint oder verschwindet, höchstens einige Sekunden (1 bis 120). |
| **Kurz warten** | Pausiert eine feste Zeit, in Millisekunden (1000 = 1 Sekunde, höchstens 30000). |

:::tip[Feste Pausen vermeiden]
Jeder Schritt wartet bereits, bis die Seite bereit ist. Verwenden Sie **Warten, bis…**, wenn etwas Langsames erscheinen oder verschwinden muss (eine Ladeanzeige), und **Kurz warten** nur als letzten Ausweg.
:::

## Auf der Seite handeln

| Schritt | Was er tut |
| --- | --- |
| **Klicken** | Klickt auf eine Schaltfläche, einen Link, einen Tab oder ein anderes Element. Unter **Art des Klicks**: **Einfacher Klick**, **Doppelklick** oder **Rechtsklick**. |
| **Mit der Maus über ein Element fahren** | Bewegt die Maus über ein Element, ohne zu klicken: Menüs, die sich beim Darüberfahren öffnen, Tooltips. |
| **Ein Feld ausfüllen** | Gibt einen Text in ein Feld ein: E-Mail, Suche, Passwort. Lassen Sie **Einzugebender Text** leer, um das Feld zu leeren. |
| **In einer Liste auswählen** | Wählt eine Option in einer Auswahlliste, zum Beispiel ein Land oder eine Größe. Haken Sie **Mehrere Optionen** an für eine Liste mit Mehrfachauswahl. |
| **Anhaken oder Haken entfernen** | Setzt oder entfernt einen Haken in einem Kästchen oder wählt ein Optionsfeld. Unter **Das Kästchen bleibt**: **Angehakt** oder **Nicht angehakt**. |
| **Eine Taste drücken** | Drückt eine Taste wie `Enter`, `Tab`, `Escape` oder `ArrowDown`, auf der Seite oder, mit **In einem bestimmten Element drücken**, in einem bestimmten Feld. |
| **Eine Datei hochladen** | Sendet eine Datei über ein Formular, zum Beispiel einen Lebenslauf oder ein Foto. |
| **Ziehen und ablegen** | Zieht ein Element (**Das zu ziehende Element**) und legt es auf einem anderen ab (**Ablegen auf**). |
| **Zu einem Element scrollen** | Scrollt, bis ein Element auf dem Bildschirm ist. |
| **Die Seite scrollen** | Scrollt die ganze Seite um 1 bis 20 Bildschirme **Nach unten** oder **Nach oben**: um mehr Ergebnisse zu laden oder das Ende zu erreichen. |
| **Ein Element fokussieren** | Setzt den Cursor in ein Element, ohne zu klicken. |
| **Ein Element antippen** | Berührt ein Element mit dem Finger, auf einem Telefon oder Tablet. Auf einem Computer wird es angeklickt. |
| **Den nächsten Dialog beantworten** | Legt fest, wie der nächste Dialog des Browsers („Sind Sie sicher?“) beantwortet wird: **Bestätigen (OK)** oder **Ablehnen (Abbrechen)**, mit einem optionalen **Einzugebender Text (optional)**, wenn der Dialog eine Frage stellt. Setzen Sie ihn **vor** den Klick, der den Dialog anzeigt. |

:::note[Manche Felder reagieren auf jede Taste]
Ein Suchfeld, das beim Tippen Vorschläge macht, ignoriert vielleicht einen Text, der auf einmal eingefüllt wird. Haken Sie in **Ein Feld ausfüllen** die Option **Taste für Taste eingeben (für Felder, die auf jede Taste reagieren)** an.
:::

### Was ein Klick danach bewirkt

Ein Schritt **Klicken** hat die Einstellung **Was der Klick bewirkt**:

- **Nichts weiter**: der übliche Fall.
- **Öffnet einen neuen Tab (die nächsten Schritte finden dort statt)**: Die nächsten Schritte handeln im neuen Tab. Mit **Zum ersten Tab zurückkehren** kommen Sie zurück.
- **Lädt eine Datei herunter**: Der Plan wartet auf den Download. Unter **Dateiname enthält (optional)** können Sie den Namen prüfen, zum Beispiel `Rechnung` oder `.pdf`. Die Datei wird im Bericht aufbewahrt.

## Prüfen

Prüfungen machen einen Plan erst nützlich: Sie sind erfolgreich oder schlagen fehl. Das Fenster bietet drei Familien:

- **Ein Element prüfen**: Ein Element wird angezeigt, ist verborgen, enthält einen Text, ist aktiviert, angehakt, leer…
- **Die Seite prüfen**: ihre Adresse, ihr Titel, ihr letzter Dialog oder ihr Aussehen.
- **Ein Feld prüfen**: der Wert, den ein Feld enthält.

Nachdem Sie eine Familie gewählt haben, wählen Sie unter **Was geprüft wird** die genaue Prüfung. Alle finden Sie unter [Prüfungen](/allgreen/de/write/checks/), und unter [Aussehen prüfen](/allgreen/de/write/looks/), wie Sie das Aussehen einer Seite vergleichen.

## Festhalten

| Schritt | Was er tut |
| --- | --- |
| **Bildschirmfoto aufnehmen** | Nimmt an dieser Stelle des Plans ein Bild auf. Geben Sie ihm einen **Name des Bildschirmfotos**, etwa `Voller Warenkorb`, um es im Bericht zu finden. Unter **Was aufgenommen wird**: **Was auf dem Bildschirm ist**, **Die ganze Seite** oder **Ein Element**. |

## Schritte bearbeiten, verschieben und löschen

Jeder Schritt erscheint als Satz, zum Beispiel: Auf die Schaltfläche „In den Warenkorb“ klicken.

- **Bearbeiten** öffnet die Felder des Schritts; **Schließen** klappt ihn wieder zu seinem Satz zusammen. Es ist immer nur ein Schritt geöffnet.
- **Was zu tun ist**, oben in einem geöffneten Schritt, ändert seine Art. Was noch sinnvoll ist, bleibt erhalten: das Element, der eingegebene Text, die Adresse.
- Die Pfeil-Schaltflächen verschieben einen Schritt nach oben oder unten.
- Die Papierkorb-Schaltfläche löscht einen Schritt.

Nichts wird gespeichert, bevor Sie **Speichern** wählen. Ein Schritt mit einem Problem zeigt **Zu reparieren**, und das zu reparierende Feld sagt, warum.

![Ein geöffneter Schritt mit seinen Feldern](../../../../assets/screens/de/step-fields.png)

## Einen Geheimwert verwenden

Ein Passwort sollte nicht in einem Plan stehen: Pläne sind Dateien, die Sie vielleicht weitergeben. Bewahren Sie es stattdessen als **Geheimwert** auf.

1. Haken Sie in einem Schritt **Ein Feld ausfüllen** (oder **In einer Liste auswählen**, oder einer Prüfung des Werts eines Felds) **Geheimwert verwenden** an.
2. Wählen Sie unter **Geheimwert** einen Geheimwert oder geben Sie einen neuen Namen in Großbuchstaben ein, zum Beispiel `PASSWORD`.
3. Hat der Geheimwert noch keinen Wert, erscheint ein Feld **Wert von PASSWORD**: Geben Sie den Wert ein und wählen Sie **Festlegen**. Er wird sofort gespeichert, nur auf diesem Computer, und nie wieder angezeigt.

Der Schritt zeigt dann Punkte statt des Werts, zum Beispiel: „Passwort“ mit •••• ausfüllen.

Sie können Geheimwerte auch auf der Seite **Geheimwerte** hinzufügen, ändern oder löschen.

![Die Seite Geheimwerte](../../../../assets/screens/de/secrets.png)

:::caution
Ein Geheimwert erscheint nie im Bericht oder im Plan. Aber ein Geheimwert, der in ein gewöhnliches Feld (kein Passwortfeld) eingegeben wird, ist auf Bildschirmfotos, in Videos und in Traces des Durchlaufs lesbar.
:::

## Eine Datei hochladen

Wählen Sie in einem Schritt **Eine Datei hochladen** die Schaltfläche **Datei auswählen…** und dann die Datei auf Ihrem Computer. Allgreen kopiert sie ins Projekt (nach `allgreen/files/`), damit der Plan sie auf jedem Computer findet, auf den das Projekt kommt. Sie können mehrere Dateien auswählen.

:::note[Unter der Haube]
Jeder Schritt wird zu einem [`test.step`](https://playwright.dev/docs/api/class-test#test-step), benannt nach seinem Satz. **Eine Seite aufrufen** ist [`page.goto`](https://playwright.dev/docs/api/class-page#page-goto); die Aktionen sind die Playwright-Methoden [`click`](https://playwright.dev/docs/api/class-locator#locator-click), [`fill`](https://playwright.dev/docs/api/class-locator#locator-fill) (oder [`pressSequentially`](https://playwright.dev/docs/api/class-locator#locator-press-sequentially), Taste für Taste), [`selectOption`](https://playwright.dev/docs/api/class-locator#locator-select-option), [`setChecked`](https://playwright.dev/docs/api/class-locator#locator-set-checked), [`press`](https://playwright.dev/docs/api/class-locator#locator-press), [`setInputFiles`](https://playwright.dev/docs/api/class-locator#locator-set-input-files), [`dragTo`](https://playwright.dev/docs/api/class-locator#locator-drag-to), [`hover`](https://playwright.dev/docs/api/class-locator#locator-hover) und [`tap`](https://playwright.dev/docs/api/class-locator#locator-tap) (siehe [Actions](https://playwright.dev/docs/input)). Schritte warten von selbst auf die Seite, dank [Auto-Waiting](https://playwright.dev/docs/actionability); **Kurz warten** ist [`page.waitForTimeout`](https://playwright.dev/docs/api/class-page#page-wait-for-timeout).
:::
