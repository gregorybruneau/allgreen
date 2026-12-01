---
title: Geheimwerte und Anmeldung
description: Halten Sie Passwörter aus Ihren Plänen heraus, melden Sie sich einmal für alle Pläne an und kommen Sie an einem Passwort der Website vorbei.
sidebar:
  order: 6
---

Viele Websites verlangen eine Anmeldung. Mit Allgreen geht das, ohne ein Passwort in einen Plan zu schreiben und ohne sich in jedem Plan neu anzumelden.

## Geheimwerte

Ein **Geheimwert** ist ein privater Wert, den Ihre Pläne verwenden: ein Passwort, eine Kartennummer, ein Code. Ein Plan enthält nie den Wert selbst, nur den **Namen** des Geheimwerts.

![Die Seite Geheimwerte](../../../../assets/screens/de/secrets.png)

### Namen

Der Name eines Geheimwerts besteht aus Großbuchstaben, Ziffern und Unterstrichen und beginnt mit einem Buchstaben: `PASSWORD`, `SITE_PASSWORD`, `CARD_NUMBER`. Wenn Sie einen Namen eingeben, werden Leerzeichen für Sie zu `_`.

### Einen Geheimwert hinzufügen

Sie können einen Geheimwert an zwei Stellen hinzufügen:

- **Auf der Seite Geheimwerte.** Öffnen Sie **Geheimwerte** in der Seitenleiste. Geben Sie unter **Geheimwert hinzufügen** einen **Name** und einen **Wert** ein und klicken Sie dann auf **Hinzufügen**.
- **In einem Schritt.** Schalten Sie in einem Schritt, der einen Wert eingibt oder auswählt, **Geheimwert verwenden** ein. Wählen Sie einen Namen in **Geheimwert** oder geben Sie einen neuen ein. Hat er noch keinen Wert, erscheint ein Feld **Wert von …**: Geben Sie den Wert ein und klicken Sie auf **Festlegen**. Er wird sofort gespeichert, nur auf diesem Computer.

Diese Schritte können einen Geheimwert verwenden: **Ein Feld ausfüllen**, **In einer Liste auswählen**, **Ein Feld prüfen** (sein Wert) und **Ein Element prüfen** (hat ein Attribut).

Auf der Seite Geheimwerte zeigt jeder Geheimwert **Wert gespeichert** oder **Noch kein Wert**. Um einen Wert zu ändern, geben Sie ihn in seiner Zeile ein und klicken Sie auf **Festlegen**. **Löschen** entfernt den Wert.

:::note
Verwendet ein Plan einen Geheimwert ohne Wert, startet der Durchlauf nicht. Allgreen nennt die fehlenden Geheimwerte und bietet **Geheimwerte öffnen** an.
:::

### Wo Geheimwerte aufbewahrt werden

Geheimwerte verlassen nie Ihren Computer, und Allgreen sendet sie nirgendwohin.

- **In der Desktop-App** werden sie im Schlüsselbund Ihres Computers aufbewahrt (dem Passwortspeicher des Systems).
- **Mit der Kommandozeile** werden sie in `allgreen/secrets.local.json` in Ihrem Projektordner aufbewahrt. Allgreen markiert diese Datei so, dass Git sie auslässt. Teilen Sie sie nicht.

### Nie angezeigt

Einmal gespeichert, wird ein Wert nie wieder angezeigt, nicht einmal Ihnen. Wenn Sie ihn vergessen, legen Sie einen neuen fest.

Im Plan-Editor und in Berichten zeigt ein Schritt, der einen Geheimwert verwendet, `••••` statt des Werts, zum Beispiel: „Passwort“ mit •••• ausfüllen. Berichte und die Ausgabe der Kommandozeile enthalten nie Werte von Geheimwerten.

:::caution
Ein Bildschirmfoto zeigt, was die Seite zeigt. Ein Passwortfeld zeigt Punkte, aber ein Geheimwert, der in ein gewöhnliches Feld eingegeben wird, ist in Bildschirmfotos, im Video eines fehlgeschlagenen Versuchs und im Trace lesbar. Der Trace enthält alles, was während des Durchlaufs eingegeben wurde: Teilen Sie ihn nur mit Personen, denen Sie vertrauen.
:::

### Die Aufnahme macht aus Passwörtern Geheimwerte

Wenn Sie **Im Browser aufnehmen** verwenden und in ein Passwortfeld schreiben, schreibt Allgreen das Eingegebene nicht in den Plan. Es bewahrt es als Geheimwert auf, benannt nach dem Feld (ein Feld namens „Password“ ergibt `PASSWORD`), und der Schritt verwendet diesen Geheimwert. Am Ende sagt Ihnen die Aufnahme, welche Geheimwerte sie angelegt hat.

## Der Anmeldeplan

Für die meisten Pläne müssen Sie angemeldet sein. Statt die Anmeldeschritte in jedem Plan zu wiederholen, schreiben Sie sie einmal, in einem eigenen Plan:

1. Legen Sie einen Plan an, zum Beispiel „Anmelden“, der die Anmeldeseite aufruft, E-Mail und Passwort ausfüllt (mit einem Geheimwert), auf die Schaltfläche klickt und prüft, dass Sie angemeldet sind.
2. Öffnen Sie die **Projekteinstellungen** und wählen Sie ihn als **Anmeldeplan**. Klicken Sie auf **Speichern**.

Jetzt **läuft der Anmeldeplan zuerst**, in jedem Browser und auf jedem Gerät. Allgreen behält die Sitzung, die er geöffnet hat (die Cookies, die sagen „diese Person ist angemeldet“), und **jeder andere Plan beginnt damit angemeldet**. Auf der Seite Pläne trägt der Plan die Kennzeichnung **Anmeldung**.

- Wenn Sie einen einzelnen Plan ausführen, läuft der Anmeldeplan ebenfalls, und zwar zuerst.
- Schlägt der Anmeldeplan fehl, können die anderen Pläne nicht angemeldet beginnen: Sie erscheinen als **Nicht ausgeführt**. Reparieren Sie zuerst den Anmeldeplan.
- **Im Browser aufnehmen** beginnt ebenfalls angemeldet, mit der Sitzung des letzten Durchlaufs, der eine gespeichert hat. Gibt es noch keine, führen Sie Ihre Pläne zuerst einmal aus.

:::tip
Beenden Sie Ihren Anmeldeplan mit einer Prüfung, etwa „Prüfen, ob ein Element angezeigt wird“ für Ihren Namen oder einen Link „Abmelden“. So wird eine fehlgeschlagene Anmeldung gleich dort erkannt, nicht erst später in einem anderen Plan.
:::

## Eine Website, die zuerst ein Passwort verlangt

Manche Testseiten zeigen vor allem anderen ein Anmeldefenster des Browsers (das heißt HTTP- oder „Basic“-Authentifizierung). Ein Plan kann dieses Fenster nicht ausfüllen, aber das Projekt kann es für Sie beantworten:

1. Öffnen Sie die **Projekteinstellungen**.
2. Schalten Sie **Die Website verlangt ein Passwort, bevor sie etwas anzeigt** ein.
3. Füllen Sie den **Benutzername** aus.
4. Wählen Sie in **Passwort** den Namen eines Geheimwerts oder geben Sie ihn ein, zum Beispiel `SITE_PASSWORD`.
5. Klicken Sie auf **Speichern** und legen Sie dann auf der Seite **Geheimwerte** den Wert des Geheimwerts fest.

Jeder Plan kommt dann in jedem Browser und auf jedem Gerät an diesem Fenster vorbei.

:::note
Schreiben Sie Benutzername und Passwort nicht in die **Adresse der Website** (wie in `https://user:password@…`): Allgreen lehnt das ab. Verwenden Sie stattdessen diese Einstellung.
:::
