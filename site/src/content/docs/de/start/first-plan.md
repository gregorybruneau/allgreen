---
title: Ihr erster Plan
description: Legen Sie einen Plan an, fügen Sie einige Schritte und eine Prüfung hinzu und speichern Sie ihn.
sidebar:
  order: 3
---

Ein **Plan** ist ein kurzes Szenario auf Ihrer Website, Schritt für Schritt geschrieben: eine Seite aufrufen, auf etwas klicken, ein Feld ausfüllen und dann prüfen, ob das Richtige passiert ist.

In diesem Beispiel prüfen Sie, ob ein Besucher im Shop suchen und ein Produkt finden kann.

## Den Plan anlegen

1. Öffnen Sie **Pläne** im Menü.
2. Geben Sie in **Name des neuen Plans** einen Namen ein, zum Beispiel `Ein Produkt suchen`.
3. Wählen Sie **Plan erstellen**.

![Die Liste der Pläne](../../../../assets/screens/de/plans.png)

Der Plan öffnet sich im Editor. Er hat bereits einen Schritt: Zur Seite / gehen, also die Startseite Ihrer Website.

![Ein im Editor geöffneter Plan](../../../../assets/screens/de/editor.png)

Jeder Schritt liest sich wie ein Satz. Wählen Sie **Bearbeiten** bei einem Schritt, um seine Felder zu sehen, und **Schließen**, um ihn wieder einzuklappen.

## Schritt 1: eine Seite aufrufen

Der erste Schritt ruft die Startseite auf. Um woanders zu beginnen, öffnen Sie den Schritt und ändern Sie **Adresse der Seite**: Geben Sie das Ende der Adresse ein, beginnend mit `/`, zum Beispiel `/shop`. Die Adresse der Website selbst kommt aus den [Projekteinstellungen](/allgreen/de/start/first-project/).

## Schritt 2: ein Feld ausfüllen

1. Wählen Sie **Schritt hinzufügen**. Ein Fenster listet alle Arten von Schritten auf.
2. Wählen Sie **Ein Feld ausfüllen**. Sie können auch „ausfüllen“ in das Suchfeld oben eingeben.

   ![Das Fenster „Schritt hinzufügen“](../../../../assets/screens/de/add-step.png)

3. Geben Sie an, welches Feld. Behalten Sie unter **Erkennen an** die Option **Seine Beschriftung** und geben Sie in **Zu suchender Text** die Beschriftung ein, die neben dem Feld steht, zum Beispiel `Suche`.
4. Geben Sie in **Einzugebender Text** `blaue Tasse` ein.

Der Schritt lautet jetzt: „Suche“ mit „blaue Tasse“ ausfüllen.

:::tip[Nicht sicher, wie das Element heißt?]
Wählen Sie **Auf der Seite auswählen**. Ein Fenster öffnet sich mit Ihrer Website: Klicken Sie dort auf das Element, und Allgreen füllt die Felder für Sie aus. Siehe [Das richtige Element finden](/allgreen/de/guides/elements/).
:::

## Schritt 3: auf eine Schaltfläche klicken

1. Wählen Sie **Schritt hinzufügen** und dann **Klicken**.
2. **Erkennen an** steht auf **Seine Art und sein Name**, und **Art des Elements** auf **Schaltfläche**. Geben Sie in **Angezeigter Name** den Text auf der Schaltfläche ein, zum Beispiel `Suchen`.

Der Schritt lautet: Auf die Schaltfläche „Suchen“ klicken.

## Schritt 4: das Ergebnis prüfen

Ein Plan ist nützlich, wenn er etwas prüft. Hier prüfen Sie, ob das Produkt angezeigt wird.

1. Wählen Sie **Schritt hinzufügen** und dann **Ein Element prüfen**.
2. **Was geprüft wird** steht auf **wird angezeigt**. Behalten Sie das.
3. Geben Sie an, welches Element. Für einen Text auf der Seite stellen Sie **Erkennen an** auf **Sein sichtbarer Text** und geben in **Zu suchender Text** `Blaue Tasse` ein.

Der Schritt lautet: Prüfen, dass „Blaue Tasse“ sichtbar ist.

:::note
Schritte warten von selbst auf die Seite: Ein Klick wartet, bis die Schaltfläche erscheint, und eine Prüfung wartet einige Sekunden, bis der Text erscheint. Sie müssen keine Pausen einfügen.
:::

## Speichern

Wählen Sie **Speichern**. Sie sehen **Plan gespeichert**.

Fehlt etwas, nennt Allgreen den Schritt und das Feld und speichert nicht. Korrigieren Sie es und speichern Sie erneut. Wenn Sie den Editor vor dem Speichern verlassen, fragt Allgreen, ob Sie ohne Speichern verlassen wollen.

## Weiter

[Führen Sie Ihren Plan aus und lesen Sie den Bericht](/allgreen/de/start/run-and-report/).
