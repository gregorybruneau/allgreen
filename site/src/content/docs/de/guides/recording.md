---
title: Im Browser aufnehmen
description: Erstellen Sie Schritte, indem Sie sich durch Ihre Website klicken, und fügen Sie dann die Prüfungen hinzu.
sidebar:
  order: 5
---

Statt Schritte einzeln hinzuzufügen, können Sie den Ablauf selbst auf Ihrer Website durchgehen: Allgreen macht aus Ihren Klicks und Eingaben Schritte.

## Einen Ablauf aufnehmen

1. Öffnen Sie einen Plan im Editor (einen neuen oder einen, den Sie fortsetzen wollen).
2. Wählen Sie **Im Browser aufnehmen**. Ein Browserfenster öffnet sich auf Ihrer Website, auf der Seite, zu der der Plan zuletzt gegangen ist (sein letzter Schritt **Eine Seite aufrufen**), oder auf der Startseite.
3. Gehen Sie Ihren Ablauf in diesem Fenster durch: klicken, eingeben, in Listen auswählen, Kästchen anhaken.
4. Jede Aktion erscheint im Editor fortlaufend unter **Bisherige Schritte**, als Satz.
5. Wenn Sie fertig sind, wählen Sie **Beenden** im Editor oder schließen Sie einfach das Fenster.

Die Schritte werden am Ende des Plans hinzugefügt, **noch nicht gespeichert**. Lesen Sie sie, korrigieren Sie, was nötig ist, fügen Sie dann Ihre Prüfungen hinzu und wählen Sie **Speichern**.

:::caution[Fügen Sie die Prüfungen selbst hinzu]
Eine Aufnahme erstellt nur **Aktionen**, nie Prüfungen. Ein Plan ohne Prüfungen beweist nur, dass die Klicks funktioniert haben. Fügen Sie nach der Aufnahme mindestens eine Prüfung hinzu, etwa „die Bestätigungsmeldung wird angezeigt“ (siehe [Prüfungen](/allgreen/de/guides/checks/)).
:::

## Was zu einem Schritt wird

| Das tun Sie im Fenster | Daraus wird |
| --- | --- |
| Klicken (einfach, doppelt oder mit rechts) | **Klicken** |
| Ein Klick, der einen neuen Tab öffnet | **Klicken**, mit **Öffnet einen neuen Tab (die nächsten Schritte finden dort statt)** |
| Ein Klick, der eine Datei herunterlädt | **Klicken**, mit **Lädt eine Datei herunter** |
| In ein Feld schreiben | **Ein Feld ausfüllen** |
| In einer Auswahlliste auswählen | **In einer Liste auswählen** |
| Ein Kästchen anhaken oder den Haken entfernen, ein Optionsfeld wählen | **Anhaken oder Haken entfernen** |
| Eine Taste drücken (Enter, Tab, Escape…) | **Eine Taste drücken** |
| Über ihre Adresse zu einer anderen Seite der Website gehen | **Eine Seite aufrufen** |
| Eine Datei wählen, die das Projekt bereits hat | **Eine Datei hochladen** |

Jedes Element wird so erkannt, wie ein Mensch es beschreiben würde, zum Beispiel: Auf die Schaltfläche „In den Warenkorb“ klicken.

### Passwörter werden zu Geheimwerten

Text, der in ein Passwortfeld eingegeben wird, wird nie in den Plan geschrieben. Allgreen bewahrt ihn als [Geheimwert](/allgreen/de/guides/writing-steps/#einen-geheimwert-verwenden) auf, benannt nach dem Feld (zum Beispiel `PASSWORD`), und der Schritt verwendet diesen Geheimwert. Am Ende listet der Editor die angelegten Geheimwerte auf. Ihre Werte können Sie auf der Seite **Geheimwerte** ändern.

## Angemeldet beginnen

Hat das Projekt einen Anmeldeplan (festgelegt in den **Projekteinstellungen**), öffnet sich das Fenster bereits angemeldet, mit der Sitzung des letzten Durchlaufs, der sich angemeldet hat. Der Editor sagt es: „Angemeldet mit der Sitzung des Durchlaufs vom …“.

Hat sich noch kein Durchlauf angemeldet, steht dort „Keine Sitzung: Starten Sie zuerst einen Durchlauf, um angemeldet zu beginnen.“ Führen Sie Ihre Pläne einmal aus und nehmen Sie dann erneut auf.

## Tabs

Ein Plan folgt jeweils einem Tab: dem ersten und einem Tab, den ein Klick geöffnet hat. Wenn Sie zum ersten Tab zurückkehren und dort handeln, fügt Allgreen für Sie einen Schritt **Zum ersten Tab zurückkehren** hinzu.

Was Sie in einem anderen Tab tun, wird nicht hinzugefügt.

## Was nicht hinzugefügt wird, und warum

Manche Aktionen können nicht zu einem Schritt werden. Sie stehen unter **Nicht hinzugefügt**, mit dem Grund:

- **Datei-Upload** einer Datei, die das Projekt noch nicht hat: Fügen Sie diesen Schritt von Hand hinzu, um die Datei auszuwählen. Sie wird dann im Projekt aufbewahrt.
- **Klick mit einer anderen Maustaste** oder mit gedrückter Taste (Strg, Umschalt…): nicht unterstützt.
- **Element ohne sichtbaren Namen**: Allgreen kann es nicht so beschreiben, dass die Beschreibung hält. Fügen Sie diesen Schritt von Hand hinzu und lesen Sie [Das richtige Element finden](/allgreen/de/guides/elements/).
- **In einem Tab ausgeführt, dem der Plan nicht folgt**: Nur der erste Tab und einer, den ein Klick geöffnet hat, zählen.
- **Seite einer anderen Website**: Ein Plan bleibt auf der Website des Projekts. Anmeldungen über eine andere Website (eine Zahlungsseite, „Anmelden mit…“) können nicht aufgenommen werden.
- **Aktion nicht unterstützt**: Fügen Sie diesen Schritt von Hand hinzu.

## Grenzen

- Das Fenster ist Chromium, in der Größe eines Computerbildschirms. Der Plan läuft trotzdem in jedem Browser und auf jedem Gerät des Projekts.
- Es ist jeweils nur eine Aufnahme möglich.
- Direkt nach dem Laden einer Seite kann eine sehr schnelle Aktion verloren gehen, ohne aufgelistet zu werden. Fehlt ein Schritt, fügen Sie ihn von Hand hinzu.
