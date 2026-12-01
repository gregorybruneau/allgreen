---
title: Ihre Pläne ausführen
description: Wählen Sie Browser und Geräte, führen Sie alle Pläne oder einen aus, sehen Sie einem Durchlauf zu, wiederholen Sie einen Plan und lesen Sie den Verlauf der Durchläufe.
sidebar:
  order: 9
---

Ein Durchlauf spielt Ihre Pläne in echten Browsern auf Ihrem Computer ab und gibt Ihnen einen Bericht in einfachen Worten.

## Browser und Geräte

Wählen Sie in den **Projekteinstellungen**:

- **Browser**: Chromium (die Engine von Chrome und Edge), Firefox und WebKit (die Engine, auf der Safari aufbaut). Wählen Sie mindestens einen.
- **Geräte**: **Computer** (ein Desktop-Fenster) und jedes Telefon oder Tablet, das Playwright kennt, etwa iPhone 15 oder Pixel 7. Wählen Sie mindestens eines.

Jeder Plan läuft in **jedem Browser mit jedem Gerät**. Drei Browser und zwei Geräte ergeben sechs Ergebnisse pro Plan.

:::note
Telefone und Tablets werden **emuliert**: Allgreen gibt dem Browser Bildschirmgröße, Touch und Kennung des Telefons. Das kommt einem echten Telefon nahe, ist aber keines. Ebenso ist WebKit nicht das echte Safari. Firefox kann keine Telefone emulieren: Diese Ergebnisse zeigen **Entfällt**.
:::

## Alle Pläne ausführen oder einen

- **Alle:** Klicken Sie auf der Seite **Pläne** auf **Alle ausführen**.
- **Einen:** Klicken Sie auf der Seite **Pläne** auf die Ausführen-Schaltfläche in seiner Zeile. Oder öffnen Sie den Plan und klicken Sie auf **Diesen Plan ausführen**.

Hat das Projekt einen Anmeldeplan, läuft er immer zuerst, auch wenn Sie nur einen Plan ausführen (siehe [Geheimwerte und Anmeldung](/allgreen/de/guides/secrets-and-sign-in/)).

Der Bericht öffnet sich und aktualisiert sich von selbst, während die Pläne laufen. Mit **Durchlauf stoppen** können Sie jederzeit anhalten. Es läuft jeweils nur ein Durchlauf.

![Ein Bericht, in dem jeder Plan erfolgreich war](../../../../assets/screens/de/report-pass.png)

Der Bericht hat eine Zeile pro Plan und eine Spalte pro Browser und Gerät. Jedes Ergebnis lautet **Erfolgreich**, **Fehlgeschlagen**, **Erfolgreich, instabil**, **Nicht ausgeführt** oder **Entfällt**. Klicken Sie auf ein fehlgeschlagenes Ergebnis, um den fehlgeschlagenen Schritt zu sehen, ein Bildschirmfoto der Seite in diesem Moment, das Video des fehlgeschlagenen Versuchs und den Trace (für Entwickler). Von dort können Sie **Diesen Plan erneut ausführen**, und im Bericht **Fehlgeschlagene Pläne erneut ausführen**.

Auf der Kommandozeile macht `allgreen run` dasselbe: siehe die [Referenz der Kommandozeile](/allgreen/de/reference/cli/).

## Anders ausführen…

Im Plan-Editor bietet **Anders ausführen…** zwei weitere Arten, den geöffneten Plan auszuführen.

### In einem Browserfenster zusehen

Wählen Sie **In einem Browserfenster zusehen**, dann einen **Browser** und ein **Gerät**. Der Plan läuft in einem Fenster, das Sie sehen, verlangsamt, in diesem einen Browser und auf diesem einen Gerät, ohne neuen Versuch. Nützlich, um zu verstehen, was ein Plan wirklich tut.

Schalten Sie **Schritt für Schritt** ein, damit er vor jedem Schritt anhält. Der Bericht zeigt den Schritt, der als Nächstes läuft; klicken Sie auf **Weiter**, um ihn abzuspielen, oder auf **Alles abspielen**, um den Rest laufen zu lassen. Das Browserfenster wartet so lange auf Sie, wie Sie möchten.

### Wiederholen

Wählen Sie **Wiederholen** und **Wie oft** (2- bis 10-mal). Der Plan läuft so oft in jedem Browser und auf jedem Gerät, ohne neuen Versuch, sodass Sie sehen, ob er immer erfolgreich ist oder nur manchmal.

## Einstellungen zur Ausführung

In den **Projekteinstellungen** unter **Ausführung**:

| Einstellung | Was sie bewirkt | Standard |
| --- | --- | --- |
| **Neue Versuche nach einem Fehlschlag** | Ein fehlgeschlagener Plan wird so oft erneut versucht (0, 1 oder 2). Ist ein neuer Versuch erfolgreich, gilt der Plan als **Erfolgreich, instabil**. | 1 |
| **Geduld (Sekunden)** | Wie lange ein Schritt auf ein Element oder eine Prüfung wartet, bevor er fehlschlägt, von 1 bis 60. | **Standard**: 10 Sekunden für eine Aktion, 5 für eine Prüfung |
| **Nach so vielen Fehlschlägen anhalten** | Der Durchlauf hält an, sobald so viele Ergebnisse (ein Plan in einem Browser und auf einem Gerät) fehlgeschlagen sind. | Leer: Der Durchlauf geht bis zum Ende |

:::tip
Erhöhen Sie die **Geduld**, wenn Ihre Website langsam ist, zum Beispiel ein Testserver. Fügen Sie stattdessen keine Schritte **Kurz warten** hinzu: Jeder Schritt wartet bereits, bis die Seite bereit ist.
:::

## Instabile Ergebnisse

Ein Plan, der einmal fehlgeschlagen und dann bei einem neuen Versuch erfolgreich ist, zeigt **Erfolgreich, instabil**. Er funktioniert, aber nicht zuverlässig. Der Bericht zählt solche Pläne: „1 Plan war erst beim zweiten Versuch erfolgreich“.

Häufige Ursachen:

- Die Website ist manchmal langsam. Erhöhen Sie die **Geduld**.
- Ein Schritt handelt zu früh, bevor die Seite bereit ist. Fügen Sie vor diesem Schritt **Warten, bis…** ein Element erscheint hinzu.
- Ein Schritt beschreibt ein Element zu ungenau und erwischt manchmal ein anderes. Machen Sie ihn genauer.

Um eine Korrektur zu prüfen, verwenden Sie **Anders ausführen…**, dann **Wiederholen**, 10-mal.

## Verlauf der Durchläufe

Die Seite **Durchläufe** listet jeden Durchlauf auf, den neuesten zuerst: **Alles grün**, **Fehlgeschlagen**, **Läuft** oder **Unterbrochen** (ein Durchlauf, der vor dem Ende angehalten wurde, zum Beispiel weil Allgreen geschlossen wurde). Klicken Sie auf einen Durchlauf, um seinen Bericht zu öffnen.

Die Seite Pläne zeigt außerdem für jeden Plan, wann er zuletzt erfolgreich war oder fehlgeschlagen ist.

Jeder Durchlauf wird mit seinen Bildschirmfotos, Videos und heruntergeladenen Dateien aufbewahrt. Mit der Kommandozeile liegen die Durchläufe in `.allgreen/runs/` in Ihrem Projektordner: Löschen Sie alte Durchlauf-Ordner, um Platz zu schaffen. Siehe [wo Dateien aufbewahrt werden](/allgreen/de/help/faq/#wo-werden-meine-dateien-aufbewahrt).
