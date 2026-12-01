---
title: Geheimwerte und Anmeldung
description: Passwörter aus Ihren Plänen heraushalten, sich einmal für alle Pläne anmelden und an einem Website-Passwort vorbeikommen.
sidebar:
  order: 7
---

Viele Websites verlangen eine Anmeldung. Mit Allgreen geht das, ohne ein Passwort in einen Plan zu schreiben und ohne sich in jedem Plan erneut anzumelden.

## Geheimwerte

Ein **Geheimwert** ist ein privater Wert, den Ihre Pläne verwenden: ein Passwort, eine Kartennummer, ein Code. Ein Plan enthält nie den Wert selbst, nur den **Namen** des Geheimwerts.

![Die Seite Geheimwerte](../../../../assets/screens/de/secrets.png)

### Namen

Der Name eines Geheimwerts besteht aus Großbuchstaben, Ziffern und Unterstrichen und beginnt mit einem Buchstaben: `PASSWORD`, `SITE_PASSWORD`, `CARD_NUMBER`. Wenn Sie einen Namen eingeben, werden Leerzeichen automatisch zu `_`.

### Einen Geheimwert hinzufügen

Sie können einen Geheimwert an zwei Stellen hinzufügen:

- **Auf der Seite Geheimwerte.** Öffnen Sie **Geheimwerte** in der Seitenleiste. Geben Sie unter **Geheimwert hinzufügen** einen **Name** und einen **Wert** ein und klicken Sie dann auf **Hinzufügen**.
- **In einem Schritt.** Schalten Sie in einem Schritt, der einen Wert eingibt oder auswählt, **Geheimwert verwenden** ein. Wählen Sie unter **Geheimwert** einen Namen oder geben Sie einen neuen ein. Hat er noch keinen Wert, erscheint ein Feld **Wert von …**: Geben Sie den Wert ein und klicken Sie auf **Festlegen**. Er wird sofort gespeichert, nur auf diesem Computer.

Diese Schritte können einen Geheimwert verwenden: **Ein Feld ausfüllen**, **In einer Liste auswählen**, **Ein Feld prüfen** (sein Wert) und **Ein Element prüfen** (hat ein Attribut).

Auf der Seite Geheimwerte zeigt jeder Geheimwert **Wert gespeichert** oder **Noch kein Wert**. Um einen Wert zu ändern, geben Sie ihn in seiner Zeile ein und klicken Sie auf **Festlegen**. **Löschen** entfernt den Wert.

:::note
Verwendet ein Plan einen Geheimwert ohne Wert, startet der Durchlauf nicht. Allgreen nennt die fehlenden Geheimwerte und bietet **Geheimwerte öffnen** an.
:::

### Wo Geheimwerte aufbewahrt werden

Geheimwerte verlassen nie Ihren Computer, und Allgreen sendet sie nirgendwohin.

- **In der Desktop-App** werden sie im Schlüsselbund Ihres Computers aufbewahrt (dem Passwortspeicher des Systems).
- **Über die Befehlszeile** werden sie in `allgreen/secrets.local.json` in Ihrem Projektordner aufbewahrt. Allgreen markiert diese Datei so, dass Git sie auslässt. Geben Sie sie nicht weiter.

### Nie angezeigt

Einmal gespeichert, wird ein Wert nie wieder angezeigt, auch Ihnen nicht. Wenn Sie ihn vergessen, legen Sie einen neuen fest.

Im Plan-Editor und in Berichten zeigt ein Schritt, der einen Geheimwert verwendet, `••••` statt des Werts, zum Beispiel: „Passwort“ mit •••• ausfüllen. Berichte und die Ausgabe der Befehlszeile enthalten nie Werte von Geheimwerten.

:::caution
Ein Bildschirmfoto zeigt, was die Seite zeigt. Ein Passwortfeld zeigt Punkte, aber ein Geheimwert, der in ein gewöhnliches Feld eingegeben wird, ist auf Bildschirmfotos, im Video eines fehlgeschlagenen Versuchs und im Trace lesbar. Der Trace enthält alles, was während des Durchlaufs eingegeben wurde: Teilen Sie ihn nur mit Personen, denen Sie vertrauen.
:::

### Die Aufnahme macht aus Passwörtern Geheimwerte

Wenn Sie **Im Browser aufnehmen** verwenden und in ein Passwortfeld schreiben, schreibt Allgreen das Eingegebene nicht in den Plan. Es speichert es als Geheimwert, benannt nach dem Feld (ein Feld namens „Password“ ergibt `PASSWORD`), und der Schritt verwendet diesen Geheimwert. Am Ende sagt Ihnen die Aufnahme, welche Geheimwerte angelegt wurden.

## Der Anmeldeplan

Die meisten Pläne setzen voraus, dass Sie angemeldet sind. Statt die Anmeldeschritte in jedem Plan zu wiederholen, schreiben Sie sie einmal, in einem eigenen Plan:

1. Erstellen Sie einen Plan, zum Beispiel „Anmelden“, der die Anmeldeseite aufruft, E-Mail und Passwort (mit einem Geheimwert) ausfüllt, auf die Schaltfläche klickt und prüft, dass Sie angemeldet sind.
2. Öffnen Sie die **Projekteinstellungen** und wählen Sie ihn unter **Die Website** als **Anmeldeplan**. Klicken Sie auf **Speichern**.

Jetzt **läuft der Anmeldeplan zuerst**, in jedem Browser und auf jedem Gerät. Allgreen bewahrt die Sitzung auf, die er geöffnet hat (die Cookies, die sagen „diese Person ist angemeldet“), und **jeder andere Plan beginnt damit angemeldet**. Auf der Seite Pläne trägt der Plan die Markierung **Anmeldung**.

- Wenn Sie einen einzelnen Plan ausführen, läuft der Anmeldeplan ebenfalls, zuerst.
- Schlägt der Anmeldeplan fehl, können die anderen Pläne nicht angemeldet beginnen: Sie erscheinen als **Nicht ausgeführt**. Reparieren Sie zuerst den Anmeldeplan.
- **Im Browser aufnehmen** beginnt ebenfalls angemeldet, mit der Sitzung des letzten Durchlaufs, der eine gespeichert hat. Gibt es noch keine, führen Sie Ihre Pläne zuerst einmal aus.

:::tip
Beenden Sie Ihren Anmeldeplan mit einer Prüfung, etwa „Prüfen, ob ein Element angezeigt wird“ auf Ihren Namen oder einen Link „Abmelden“. So wird eine fehlgeschlagene Anmeldung genau dort erkannt und nicht erst später in einem anderen Plan.
:::

## Eine Website, die zuerst ein Passwort verlangt

Manche Testseiten zeigen vor allem anderen ein Anmeldefenster des Browsers (man nennt das HTTP- oder „Basic“-Authentifizierung). Ein Plan kann dieses Fenster nicht ausfüllen, aber das Projekt kann es für Sie beantworten:

1. Öffnen Sie die **Projekteinstellungen**.
2. Schalten Sie unter **Die Website**, bei **Geschützter Zugang**, **Die Website verlangt ein Passwort, bevor sie etwas anzeigt** ein.
3. Füllen Sie den **Benutzername** aus.
4. Wählen Sie unter **Passwort** den Namen eines Geheimwerts oder geben Sie ihn ein, zum Beispiel `SITE_PASSWORD`.
5. Klicken Sie auf **Speichern** und legen Sie dann auf der Seite **Geheimwerte** den Wert des Geheimwerts fest.

Jeder Plan kommt dann in jedem Browser und auf jedem Gerät an diesem Fenster vorbei.

:::note
Schreiben Sie Benutzername und Passwort nicht in die **Adresse der Website** (wie in `https://user:password@…`): Allgreen lehnt das ab. Verwenden Sie stattdessen diese Einstellung.
:::

:::note[Unter der Haube]
Der Anmeldeplan ist das Muster für die [Authentifizierung](https://playwright.dev/docs/auth) von Playwright: Er läuft als [Setup-Projekt](https://playwright.dev/docs/test-projects#dependencies), von dem die anderen Pläne abhängen, und speichert die angemeldete Sitzung mit [`storageState`](https://playwright.dev/docs/api/class-testoptions#test-options-storage-state), mit der dann jeder Plan beginnt. Ein Website-Passwort ist [`httpCredentials`](https://playwright.dev/docs/api/class-testoptions#test-options-http-credentials). Geheimwerte erreichen die Tests als Umgebungsvariablen (`ALLGREEN_…`) und werden nie in die Testdateien geschrieben.
:::
