---
title: Fehlermeldungen
description: Jede Meldung, die ein fehlgeschlagener Schritt zeigen kann, was sie bedeutet und was zu tun ist.
sidebar:
  order: 2
---

Wenn ein Plan fehlschlägt, nennt seine Detailansicht den fehlgeschlagenen Schritt und den Grund, mit einem Bildschirmfoto der Seite in diesem Moment. Hier steht jede Meldung, was sie bedeutet und was zu tun ist.

![Die Detailansicht eines fehlgeschlagenen Plans](../../../../assets/screens/de/report-fail.png)

Unter **Erste Zeilen des Fehlers** zeigt die Detailansicht auch die Meldung von Playwright selbst, für Entwickler.

## Das Element finden

| Meldung | Was sie bedeutet | Was zu tun ist |
| --- | --- | --- |
| Kein Element passt: Prüfen Sie seinen Text oder seine Elementart auf der Seite. | Allgreen hat innerhalb der Geduld nichts gefunden, das zur Beschreibung des Elements passt. | Vergleichen Sie den Schritt mit dem Bildschirmfoto: Der Text ist vielleicht anders geschrieben, oder das Element ist von einer anderen Art (ein Link, keine Schaltfläche). Versuchen Sie **Auf der Seite auswählen**, um es per Klick zu beschreiben. Erscheint das Element spät, erhöhen Sie die **Geduld** oder fügen Sie **Warten, bis…** hinzu. |
| 3 Elemente passen: Geben Sie an, welches gemeint ist (seine Position oder den Bereich, in dem es liegt). | Mehrere Elemente passen zur Beschreibung, und Allgreen rät nicht. | Grenzen Sie es ein: **Welches** (1 für das erste), **Das letzte**, **Das den Text enthält** oder **Nur in einem Bereich suchen**. |
| Der Code des Elements in der Seite ist ungültig: Prüfen Sie ihn oder beschreiben Sie das Element auf andere Weise. | Das Element wird an **Sein Code in der Seite (für Fortgeschrittene)** erkannt, und dieser Code ist nicht korrekt geschrieben. | Korrigieren Sie ihn oder wählen Sie unter **Erkennen an** einen anderen Weg. |

## Prüfungen

| Meldung | Was sie bedeutet |
| --- | --- |
| „Bestellung bestätigt“ wird auf der Seite nicht angezeigt. | Die Prüfung **wird angezeigt**: Das Element ist nicht sichtbar. |
| „Fehler“ wird auf der Seite noch angezeigt. | Die Prüfung **wird nicht angezeigt**: Das Element ist noch sichtbar. |
| Die Adresse der Seite war /warenkorb: Sie enthält /danke nicht. | Die Prüfung der Adresse der Seite ist fehlgeschlagen. Die Meldung sagt, wo der Browser wirklich war. |
| Der Titel der Seite war „Warenkorb“: Er enthält „Kasse“ nicht. | Die Prüfung des Titels der Seite ist fehlgeschlagen. |
| Der letzte Dialog lautete „Gespeichert“: Das enthält „Sind Sie sicher“ nicht. | Die Prüfung des Dialogs ist fehlgeschlagen. |
| Es wurde kein Dialog angezeigt, also lautete keiner „Sind Sie sicher“. | Die Prüfung des Dialogs hat einen Dialog erwartet, aber keiner wurde angezeigt. |
| Das Feld enthält „10117“ statt „10115“. | Die Prüfung **Ein Feld prüfen**: Der Wert ist ein anderer. |
| „Summe“ zeigt „40 €“: Das enthält „42 €“ nicht. | Die Prüfung **enthält einen Text**. |
| „Summe“ zeigt „40 €“ statt „42 €“. | Dasselbe, mit **Genau dieser Text**. |
| „Summe“ enthält noch „42 €“. | Das Gegenteil von **enthält einen Text**. |
| 2 Elemente passen zu „Produkt“ statt 3. | Die Prüfung **wie viele es gibt**. |
| Genau 3 Elemente passen zu „Produkt“. | Das Gegenteil von **wie viele es gibt**. |
| „Start“ hat das Attribut „href“ mit dem Wert „/en“ statt „/“. | Die Prüfung **hat ein Attribut**. |
| „Start“ hat noch das Attribut „href“ mit dem Wert „/“. | Das Gegenteil von **hat ein Attribut**. |
| „Bezahlen“ ist nicht aktiviert. / „Bezahlen“ ist noch aktiviert. | **ist aktiviert** oder sein Gegenteil. Dieselbe Form gilt für deaktiviert, angehakt, bearbeitbar, leer, auf der Seite und ohne Scrollen sichtbar. |
| „E-Mail“ hat keinen Fokus. / „E-Mail“ hat noch den Fokus. | **hat den Fokus** oder sein Gegenteil. |
| Die Prüfung ist fehlgeschlagen: Die Seite ist nicht im erwarteten Zustand. | Eine Prüfung ist fehlgeschlagen, und Allgreen konnte nicht mehr dazu sagen. |

**Was zu tun ist:** Sehen Sie sich das Bildschirmfoto an. Ist die Website falsch, haben Sie einen Fehler gefunden: Dafür ist der Plan da. Ist die Website richtig und der Plan veraltet, korrigieren Sie den Schritt (klicken Sie beim Fehlschlag auf **Schritt bearbeiten**, um ihn zu öffnen). War die Seite einfach noch nicht bereit, erhöhen Sie die **Geduld**.

## Sieht gleich aus

| Meldung | Was sie bedeutet | Was zu tun ist |
| --- | --- | --- |
| Das Aussehen hat sich geändert: 4,2 % des Bereichs sind anders. | Die Seite oder das Element sieht nicht wie seine Referenz aus. | Vergleichen Sie **Referenz**, **Erhalten** und **Unterschiede**. Ist die Änderung gewollt, klicken Sie auf **Neues Aussehen übernehmen**. Wenn nicht, ist es ein Fehler. Hat ein kleiner beweglicher Teil sie verursacht, fügen Sie einen **Zu ignorierenden Bereich** hinzu oder stellen Sie **Wie streng** lockerer ein. |
| Die Seite hat sich ständig verändert: Fügen Sie die Bereiche, die sich ändern, zu den ignorierten Bereichen hinzu. | Allgreen konnte nicht zwei gleiche Bilder hintereinander aufnehmen: Etwas bewegt sich (eine Animation, ein Karussell, eine Uhr). | Fügen Sie die beweglichen Teile als **Zu ignorierende Bereiche** hinzu. |
| Die Größe ist nicht mehr dieselbe: 1440×1200 statt 1440×900. | Das Bild hat eine andere Größe als die Referenz, zum Beispiel weil die Seite länger geworden ist. | Ist das erwartet, übernehmen Sie das neue Aussehen. |

## Tabs, Downloads und die Seite

| Meldung | Was sie bedeutet | Was zu tun ist |
| --- | --- | --- |
| Der Klick hat keinen neuen Tab geöffnet. | Der Klick ist auf **Öffnet einen neuen Tab** eingestellt, aber es hat sich keiner geöffnet. | Prüfen Sie, ob der Link wirklich einen neuen Tab öffnet, oder stellen Sie **Was der Klick bewirkt** auf **Nichts weiter**. |
| Der Klick hat keine Datei heruntergeladen. | Der Klick ist auf **Lädt eine Datei herunter** eingestellt, aber nichts wurde heruntergeladen. | Prüfen Sie das Element oder die Einstellung des Klicks. |
| Die heruntergeladene Datei heißt „report.csv“, ohne „.pdf“ im Namen. | Eine Datei wurde heruntergeladen, aber ihr Name enthält nicht, was Sie angegeben haben. | Korrigieren Sie **Dateiname enthält**, oder melden Sie die falsche Datei. |
| Die Seite hatte einen Fehler: „…“. | **Fehlschlagen, wenn die Seite einen Fehler hat** ist eingeschaltet, und der Code der Seite hatte während dieses Schritts einen Fehler. | Zeigen Sie die Meldung einem Entwickler. Ist der Fehler harmlos, schalten Sie die Einstellung aus (siehe [Banner und Unvorhergesehenes](/allgreen/de/run/surprises/)). |

## Die Website und die Zeit

| Meldung | Was sie bedeutet | Was zu tun ist |
| --- | --- | --- |
| Die Website ist unter https://… nicht erreichbar: Prüfen Sie, ob sie läuft und die Adresse stimmt. | Der Browser konnte die Website nicht öffnen. | Prüfen Sie, ob die Website läuft und ob die **Adresse der Website** in den Projekteinstellungen stimmt. Ein Testserver auf Ihrem Computer muss vor dem Durchlauf gestartet werden. |
| Microsoft Edge ist auf diesem Computer nicht installiert: Installieren Sie ihn oder wählen Sie Chromium in den Projekteinstellungen. | **Chromium-Pläne laufen in** steht auf Google Chrome oder Microsoft Edge, und dieser Browser ist auf diesem Computer nicht installiert. | Installieren Sie ihn, oder stellen Sie **Chromium-Pläne laufen in** in den Projekteinstellungen wieder auf **Chromium (von Allgreen heruntergeladen)** (siehe [Browser und Geräte](/allgreen/de/reference/project-settings/#browser-und-geräte)). |
| Der Schritt hat zu lange gedauert und wurde abgebrochen. | Dem Schritt oder dem ganzen Plan ist die Zeit ausgegangen (zum Beispiel bei einer Seite, die nie fertig geladen hat). | Prüfen Sie die Geschwindigkeit der Website. Erhöhen Sie die **Geduld**. Vermeiden Sie lange Schritte **Kurz warten**. |
| Das Element wurde nach Ablauf der Zeit noch angezeigt. | Ein Schritt **Warten, bis…** hat darauf gewartet, dass ein Element verschwindet, und das ist innerhalb seiner Zeit nicht geschehen. | Geben Sie ihm mehr Sekunden, oder prüfen Sie, warum es bleibt. |
| Der Schritt ist mit einem unerwarteten Fehler fehlgeschlagen (Details unten). | Etwas, das Allgreen nicht erkennt, ist schiefgegangen. | Lesen Sie **Erste Zeilen des Fehlers** oder fragen Sie einen Entwickler. Passiert es immer wieder, [melden Sie es](/allgreen/de/help/faq/#ein-problem-melden). |

## Wenn der Schritt nicht genannt wird

„Der fehlgeschlagene Schritt konnte nicht ermittelt werden.“ bedeutet, dass der Plan außerhalb seiner Schritte fehlgeschlagen ist, zum Beispiel beim Starten des Browsers. Sehen Sie unter **Erste Zeilen des Fehlers** nach.

Wurde der Plan seit dem Durchlauf geändert, sagt die Detailansicht, dass der Schritt „nicht mehr darin“ ist. Führen Sie den Plan erneut aus, um das aktuelle Ergebnis zu sehen.
