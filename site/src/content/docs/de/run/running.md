---
title: Pläne ausführen
description: Browser und Geräte wählen, alle Pläne oder einen ausführen, einem Durchlauf zusehen, einen Plan wiederholen und den Verlauf der Durchläufe lesen.
sidebar:
  order: 1
---

Ein Durchlauf spielt Ihre Pläne in echten Browsern ab, auf Ihrem Computer, und liefert Ihnen einen Bericht in einfachen Worten.

## Browser und Geräte

Wählen Sie in den **Projekteinstellungen** unter **Browser und Geräte**:

- **Browser**: Chromium (die Engine von Chrome und Edge), Firefox und WebKit (die Engine, auf der Safari aufbaut). Wählen Sie mindestens einen.
- **Geräte**: **Computer** (ein Desktop-Fenster) und jedes Telefon oder Tablet, das Playwright kennt, etwa iPhone 15 oder Pixel 7. Wählen Sie mindestens eines.

Jeder Plan läuft in **jedem Browser auf jedem Gerät**. Drei Browser und zwei Geräte ergeben sechs Ergebnisse pro Plan.

:::note
Telefone und Tablets werden **emuliert**: Allgreen gibt dem Browser die Bildschirmgröße, die Touch-Bedienung und die Kennung des Telefons. Das kommt einem echten Telefon nahe, ist aber keines. Ebenso ist WebKit nicht das echte Safari. Firefox kann keine Telefone emulieren: Diese Ergebnisse zeigen **Entfällt**.
:::

## Alle Pläne ausführen, oder einen

- **Alle:** Klicken Sie auf der Seite **Pläne** auf **Alle ausführen**.
- **Einen:** Klicken Sie auf der Seite **Pläne** auf die Ausführen-Schaltfläche in seiner Zeile. Oder öffnen Sie den Plan und klicken Sie auf **Diesen Plan ausführen**.

Hat das Projekt einen Anmeldeplan, läuft er immer zuerst, auch wenn Sie nur einen Plan ausführen (siehe [Geheimwerte und Anmeldung](/allgreen/de/write/sign-in-and-secrets/)).

Der Bericht öffnet sich und aktualisiert sich von selbst, während die Pläne laufen. Sie können jederzeit **Durchlauf stoppen** wählen. Es läuft immer nur ein Durchlauf gleichzeitig.

Während des Durchlaufs zeigt ein Balken, wie viele Ergebnisse fertig sind, und das **Protokoll** darunter zeigt die letzten Schritte, sobald sie beginnen, dann jeden Plan, der in jedem Browser und auf jedem Gerät besteht oder fehlschlägt. Jeder Schritt zeigt, wie lange er gedauert hat, sobald er beendet ist.

![Ein Bericht, in dem jeder Plan erfolgreich war](../../../../assets/screens/de/report-pass.png)

Zum Lesen siehe [Ausführen und den Bericht lesen](/allgreen/de/start/run-and-report/#die-ergebnisse) und [Einen Fehlschlag verstehen](/allgreen/de/run/understand-a-failure/).

In der Befehlszeile macht `allgreen run` dasselbe: siehe die [Referenz der Befehlszeile](/allgreen/de/reference/cli/).

Um das Ergebnis eines Durchlaufs jemandem zu schicken, siehe [Einen Bericht teilen](/allgreen/de/run/share-a-report/).

![Das Menü neben Alle ausführen: ein Screenshot bei jedem Schritt oder jeden Plan filmen](../../../../assets/screens/de/run-all-menu.png)

## Ausführungsoptionen…

Im Plan-Editor bietet **Ausführungsoptionen…** vier weitere Arten, den geöffneten Plan auszuführen, und sein Netzwerk auch bei Erfolg zu behalten.

![Das Fenster Ausführungsoptionen, Filmen gewählt, Mauszeiger zeigen angehakt](../../../../assets/screens/de/run-options.png)

### In einem Browserfenster zusehen

Wählen Sie **In einem Browserfenster zusehen**, dann einen **Browser** und ein **Gerät**. Der Plan läuft in einem Fenster, das Sie sehen, verlangsamt, in diesem einen Browser auf diesem einen Gerät, ohne neuen Versuch. Nützlich, um zu verstehen, was ein Plan wirklich tut.

Schalten Sie **Schritt für Schritt** ein, um vor jedem Schritt anzuhalten. Der Bericht zeigt den Schritt, der als Nächstes läuft; klicken Sie auf **Weiter**, um ihn abzuspielen, oder auf **Alles abspielen**, um den Rest laufen zu lassen. Das Browserfenster wartet so lange auf Sie, wie Sie möchten.

### Wiederholen

Wählen Sie **Wiederholen** und **Wie oft** (von 2 bis 10). Der Plan läuft so oft in jedem Browser auf jedem Gerät, ohne neuen Versuch, sodass Sie sehen, ob er immer erfolgreich ist oder nur manchmal.

### Ein Screenshot bei jedem Schritt

Wählen Sie **Für einen Bericht zum Versenden: ein Screenshot bei jedem Schritt**. Der Plan läuft in jedem Browser und auf jedem Gerät, etwas langsamer, mit einem Screenshot nach jedem Schritt. Für alle Pläne auf einmal öffnen Sie auf der Seite **Pläne** das Menü neben **Alle ausführen**. Siehe [Einen Bericht teilen](/allgreen/de/run/share-a-report/).

### Jeden Plan filmen, gespielt wie von einer Person

Für Bewegung (Animationen, Hover-Effekte, Scrollen): filmen. Für die Einzelheiten einer ruhenden Seite besser ein Screenshot bei jedem Schritt: Ein Video ist komprimiert, ein Screenshot bleibt schärfer.

Wählen Sie **Filmen, gespielt wie von einer Person**, um danach anzusehen, dass alles richtig erscheint und sich richtig bewegt. Der Plan läuft auf jedem Browser und Gerät, gespielt wie von einer Person: Die Seite scrollt sanft zu jedem Element, die Maus bewegt sich dorthin, Text wird Buchstabe für Buchstabe getippt, und jeder Schritt endet mit einer Pause, damit Animationen enden können. Das ist langsamer und ohne neuen Versuch. Für alle Pläne auf einmal öffnen Sie das Menü neben **Alle ausführen** auf der Seite **Pläne** und wählen **Jeden Plan filmen, gespielt wie von einer Person** (der Mauszeiger wird dann gezeigt).

**Mauszeiger zeigen**, standardmäßig angehakt, zeichnet einen Punkt, der der Maus folgt und bei jedem Klick größer wird. Auf einem Telefon oder Tablet ist es ein Finger. Er erscheint nie in Screenshots oder Aussehensprüfungen.

Der Bericht bekommt einen Teil **Videos**: jeder Plan auf jedem Browser und Gerät, auch bestandene, in der Größe des Bildschirms. Mit Chromium sind die Videos flüssiger; mit Firefox und WebKit kann eine schnelle Bewegung ruckeln. Man sieht sie in Allgreen, auf der Seite des Durchlaufs: Der exportierte Bericht enthält sie nicht. **Video herunterladen** behält eine Kopie zum Versenden.

Was getippt wird, sieht man in den Videos Buchstabe für Buchstabe: Ein Passwortfeld zeigt Punkte, aber ein Geheimnis in einem normalen Feld ist lesbar. Siehe [Wie Geheimwerte aufbewahrt werden](/allgreen/de/security/secrets/).

Ist im Projekt **Bewegung reduzieren** aktiv, zeigen die Videos die Animationen nicht; Allgreen sagt es beim Start.

![Der Teil Videos eines Berichts: ein Player pro Browser und Gerät](../../../../assets/screens/de/videos.png)

### Das Netzwerk jedes Plans

Ein fehlgeschlagener Plan behält immer sein Netzwerk: jede Anfrage der Seite und jede erhaltene Antwort, mit Inhalt und Dauer, in einer `.har`-Datei. Im Detail des Fehlers steht **Netzwerkdatei herunterladen (.har)** neben dem Trace, bereit für ein Ticket an die Entwickler, auch bei einem Fehler, der sich nicht wiederholen lässt.

Kreuzen Sie **Auch das Netzwerk erfolgreicher Pläne behalten (.har-Datei)** an, um es für jeden Plan zu behalten und einen Fehler mit einem Durchlauf zu vergleichen, der funktioniert. Das geht mit jeder Art zu starten oben: Filmen Sie einen Plan und behalten Sie sein Netzwerk, dann bekommt ein Ticket beides. Für alle Pläne auf einmal steht dasselbe Kästchen im Menü neben **Alle ausführen** auf der Seite **Pläne**: Ankreuzen, dann **Alle ausführen** oder eine Art aus dem Menü wählen.

Der Teil **Netzwerkdateien** des Berichts listet jede Datei: ein **Netzwerkdatei herunterladen** pro Plan, Browser und Gerät. Die Entwicklertools eines Browsers öffnen sie (in Chrome, Firefox oder Edge der Tab **Netzwerk**, dann importieren), ebenso die meisten Ticket- und Support-Werkzeuge. Eine Seite voller Fotos wiegt etwa 7 MB pro Besuch, ein Plan kann also eine Datei von einigen zehn MB ergeben; die Seite **Durchläufe** zeigt, wie viel Platz jeder Durchlauf belegt, und löscht alte. In der Desktop-App landet jeder Download (ein Video, eine Netzwerkdatei) in Ihrem Ordner Downloads, und eine Meldung bietet **Im Ordner anzeigen** an.

:::caution[Eine Netzwerkdatei enthält, was gesendet wurde]
Die Datei enthält alles, was die Seite gesendet und empfangen hat, auch was in ein Formular getippt wurde, Passwörter eingeschlossen, und die Sitzungs-Cookies. Teilen Sie sie nur mit jemandem, dem Sie vertrauen. Siehe [Wie Geheimwerte aufbewahrt werden](/allgreen/de/security/secrets/).
:::

## Einstellungen zur Ausführung

In den **Projekteinstellungen**, unter **Ausführung**:

| Einstellung | Was sie bewirkt | Standard |
| --- | --- | --- |
| **Neue Versuche nach einem Fehlschlag** | Ein fehlgeschlagener Plan wird so oft erneut versucht (0, 1 oder 2). Ist ein neuer Versuch erfolgreich, zählt der Plan als **Erfolgreich, instabil**. | 1 |
| **Geduld (Sekunden)** | Wie lange ein Schritt auf ein Element oder eine Prüfung wartet, bevor er fehlschlägt, von 1 bis 60. | Leer: 10 Sekunden für eine Aktion, 5 für eine Prüfung |
| **Nach so vielen Fehlschlägen anhalten** | Der Durchlauf hält an, sobald so viele Ergebnisse (ein Plan in einem Browser auf einem Gerät) fehlgeschlagen sind. | Leer: Der Durchlauf geht bis zum Ende |

:::tip
Erhöhen Sie die **Geduld**, wenn Ihre Website langsam ist, zum Beispiel ein Testserver. Fügen Sie stattdessen keine Schritte **Kurz warten** ein: Jeder Schritt wartet bereits, bis die Seite bereit ist.
:::

## Was die Website vom Besucher sieht

Um Ihre Website in einer anderen Sprache oder Zeitzone oder im Dunkelmodus zu testen, füllen Sie **Was die Website vom Besucher sieht** in den **Projekteinstellungen** aus. Für einen großen Computerbildschirm oder das echte Google Chrome oder Microsoft Edge stellen Sie **Bildschirmgröße des Computers** oder **Chromium-Pläne laufen in** unter **Browser und Geräte** ein. Sie gelten für jeden Plan. Siehe [Was die Website vom Besucher sieht](/allgreen/de/reference/project-settings/#was-die-website-vom-besucher-sieht).

## Instabile Ergebnisse

Ein Plan, der einmal fehlgeschlagen ist und dann bei einem neuen Versuch erfolgreich war, zeigt **Erfolgreich, instabil**. Er funktioniert, aber nicht zuverlässig. Der Bericht zählt solche Pläne: „1 Plan war erst beim zweiten Versuch erfolgreich“.

Häufige Ursachen:

- Die Website ist manchmal langsam. Erhöhen Sie die **Geduld**.
- Ein Schritt handelt zu früh, bevor die Seite bereit ist. Fügen Sie davor einen Schritt **Warten, bis…** ein Element erscheint ein.
- Ein Schritt beschreibt ein Element zu ungenau und erwischt manchmal ein anderes. Beschreiben Sie es genauer.

Um eine Korrektur zu prüfen, wählen Sie **Ausführungsoptionen…**, dann **Wiederholen**, 10-mal.

## Verlauf der Durchläufe

Die Seite **Durchläufe** listet jeden Durchlauf auf, den neuesten zuerst: **Alles grün**, **Fehlgeschlagen**, **Läuft** oder **Unterbrochen** (ein Durchlauf, der vor dem Ende angehalten wurde, zum Beispiel weil Allgreen geschlossen wurde). Klicken Sie auf einen Durchlauf, um seinen Bericht zu öffnen.

![Die Seite Durchläufe: der belegte Platz, dann jeder Durchlauf mit seiner Größe und seinem Papierkorb](../../../../assets/screens/de/runs-list.png)

Die Seite Pläne zeigt außerdem für jeden Plan, wann er zuletzt erfolgreich war oder fehlgeschlagen ist.

Jeder Durchlauf wird mit seinen Bildschirmfotos, Videos und heruntergeladenen Dateien aufbewahrt. Die Seite **Durchläufe** zeigt, wie viel Platz jeder belegt: Löschen Sie die nicht mehr benötigten mit dem Papierkorb daneben. In der Desktop-App zeigt **Ordner öffnen** sie in Ihrem Dateimanager, ein Ordner pro Durchlauf. Mit der Befehlszeile werden Durchläufe in `.allgreen/runs/` in Ihrem Projektordner aufbewahrt: Löschen Sie alte Durchlauf-Ordner, um Platz zu schaffen. Siehe [wo Dateien aufbewahrt werden](/allgreen/de/help/faq/#wo-werden-meine-dateien-aufbewahrt).

Für die Playwright-Einstellungen dahinter siehe [Für Entwickler](/allgreen/de/teams/for-developers/#einstellungen-in-playwright).
