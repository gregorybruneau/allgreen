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

Der Bericht hat eine Zeile pro Plan und eine Spalte pro Browser und Gerät. Jedes Ergebnis lautet **Erfolgreich**, **Fehlgeschlagen**, **Erfolgreich, instabil**, **Nicht ausgeführt** oder **Entfällt**. Klicken Sie auf ein fehlgeschlagenes Ergebnis, um den fehlgeschlagenen Schritt zu sehen, ein Bildschirmfoto der Seite in diesem Moment, das Video des fehlgeschlagenen Versuchs und den Trace (für Entwickler). Von dort aus können Sie **Diesen Plan erneut ausführen** wählen, und im Bericht **Fehlgeschlagene Pläne erneut ausführen**. Siehe [Einen Fehlschlag verstehen](/allgreen/de/run/understand-a-failure/).

In der Befehlszeile macht `allgreen run` dasselbe: siehe die [Referenz der Befehlszeile](/allgreen/de/reference/cli/).

Um das Ergebnis eines Durchlaufs jemandem zu schicken, siehe [Einen Bericht teilen](/allgreen/de/run/share-a-report/).

## Anders ausführen…

Im Plan-Editor bietet **Anders ausführen…** drei weitere Arten, den geöffneten Plan auszuführen.

### In einem Browserfenster zusehen

Wählen Sie **In einem Browserfenster zusehen**, dann einen **Browser** und ein **Gerät**. Der Plan läuft in einem Fenster, das Sie sehen, verlangsamt, in diesem einen Browser auf diesem einen Gerät, ohne neuen Versuch. Nützlich, um zu verstehen, was ein Plan wirklich tut.

Schalten Sie **Schritt für Schritt** ein, um vor jedem Schritt anzuhalten. Der Bericht zeigt den Schritt, der als Nächstes läuft; klicken Sie auf **Weiter**, um ihn abzuspielen, oder auf **Alles abspielen**, um den Rest laufen zu lassen. Das Browserfenster wartet so lange auf Sie, wie Sie möchten.

### Wiederholen

Wählen Sie **Wiederholen** und **Wie oft** (von 2 bis 10). Der Plan läuft so oft in jedem Browser auf jedem Gerät, ohne neuen Versuch, sodass Sie sehen, ob er immer erfolgreich ist oder nur manchmal.

### Ein Screenshot bei jedem Schritt

Wählen Sie **Für einen Bericht zum Versenden: ein Screenshot bei jedem Schritt**. Der Plan läuft in jedem Browser und auf jedem Gerät, etwas langsamer, mit einem Screenshot nach jedem Schritt. Nutzen Sie das, bevor Sie einen Bericht exportieren: siehe [Einen Bericht teilen](/allgreen/de/run/share-a-report/).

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

Um eine Korrektur zu prüfen, wählen Sie **Anders ausführen…**, dann **Wiederholen**, 10-mal.

## Verlauf der Durchläufe

Die Seite **Durchläufe** listet jeden Durchlauf auf, den neuesten zuerst: **Alles grün**, **Fehlgeschlagen**, **Läuft** oder **Unterbrochen** (ein Durchlauf, der vor dem Ende angehalten wurde, zum Beispiel weil Allgreen geschlossen wurde). Klicken Sie auf einen Durchlauf, um seinen Bericht zu öffnen.

Die Seite Pläne zeigt außerdem für jeden Plan, wann er zuletzt erfolgreich war oder fehlgeschlagen ist.

Jeder Durchlauf wird mit seinen Bildschirmfotos, Videos und heruntergeladenen Dateien aufbewahrt. Mit der Befehlszeile werden Durchläufe in `.allgreen/runs/` in Ihrem Projektordner aufbewahrt: Löschen Sie alte Durchlauf-Ordner, um Platz zu schaffen. Siehe [wo Dateien aufbewahrt werden](/allgreen/de/help/faq/#wo-werden-meine-dateien-aufbewahrt).

:::note[Unter der Haube]
Ein Durchlauf ist [`playwright test`](https://playwright.dev/docs/test-cli) auf Ihrem Computer. Jedes Paar aus Browser und Gerät ist ein Playwright-[Projekt](https://playwright.dev/docs/test-projects#configure-projects-for-multiple-browsers) und nutzt die [Browser](https://playwright.dev/docs/browsers) von Playwright und seine [Geräte-Emulation](https://playwright.dev/docs/emulation#devices). **Neue Versuche nach einem Fehlschlag** ist [`retries`](https://playwright.dev/docs/api/class-testconfig#test-config-retries) (siehe [Retries](https://playwright.dev/docs/test-retries)), **Geduld** setzt [`actionTimeout`](https://playwright.dev/docs/api/class-testoptions#test-options-action-timeout) und den [`expect`-Timeout](https://playwright.dev/docs/test-timeouts#expect-timeout), **Nach so vielen Fehlschlägen anhalten** ist [`maxFailures`](https://playwright.dev/docs/api/class-testconfig#test-config-max-failures), und **Wiederholen** ist [`repeatEach`](https://playwright.dev/docs/api/class-testconfig#test-config-repeat-each). **In einem Browserfenster zusehen** schaltet [`headless`](https://playwright.dev/docs/api/class-testoptions#test-options-headless) aus.
:::
