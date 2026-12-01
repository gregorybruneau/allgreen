---
title: Aufnehmen oder auf der Seite auswählen
description: Schritte erstellen, indem Sie sich durch Ihre Website klicken, oder das Element eines Schritts ausfüllen, indem Sie es auf der Seite anklicken.
sidebar:
  order: 3
---

Sie müssen nicht jeden Schritt und jedes Element selbst eingeben. Allgreen bietet zwei Wege, sie durch Klicken auf Ihrer Website zu erstellen:

- **Im Browser aufnehmen**: Sie gehen den ganzen Ablauf selbst durch, und Ihre Klicks und Eingaben werden zu Schritten.
- **Auf der Seite auswählen**: Für einen einzelnen Schritt klicken Sie das Element auf der Seite an, und Allgreen trägt ein, woran es zu erkennen ist.

## Einen Ablauf aufnehmen

1. Öffnen Sie einen Plan im Editor (einen neuen oder einen, den Sie fortsetzen möchten).
2. Wählen Sie **Im Browser aufnehmen**. Ein Browserfenster öffnet sich auf Ihrer Website, auf der Seite, die der Plan zuletzt aufgerufen hat (sein letzter Schritt **Eine Seite aufrufen**), oder auf der Startseite.
3. Gehen Sie Ihren Ablauf in diesem Fenster durch: klicken, eingeben, in Listen auswählen, Kästchen anhaken.
4. Jede Aktion erscheint sofort im Editor unter **Bisherige Schritte**, als Satz.
5. Wenn Sie fertig sind, wählen Sie im Editor **Beenden** oder schließen Sie einfach das Fenster.

Die Schritte werden am Ende des Plans hinzugefügt, **aber noch nicht gespeichert**. Lesen Sie sie, korrigieren Sie, was nötig ist, fügen Sie dann Ihre Prüfungen hinzu und wählen Sie **Speichern**.

:::caution[Fügen Sie die Prüfungen selbst hinzu]
Eine Aufnahme erstellt nur **Aktionen**, nie Prüfungen. Ein Plan ohne Prüfungen beweist nur, dass die Klicks funktioniert haben. Fügen Sie nach der Aufnahme mindestens eine Prüfung hinzu, etwa „die Bestätigungsmeldung wird angezeigt“ (siehe [Prüfungen](/allgreen/de/write/checks/)).
:::

## Was zu einem Schritt wird

| Was Sie im Fenster tun | Daraus wird |
| --- | --- |
| Klicken (einfach, doppelt oder mit der rechten Maustaste) | **Klicken** |
| Ein Klick, der einen neuen Tab öffnet | **Klicken**, mit **Öffnet einen neuen Tab (die nächsten Schritte finden dort statt)** |
| Ein Klick, der eine Datei herunterlädt | **Klicken**, mit **Lädt eine Datei herunter** |
| In ein Feld schreiben | **Ein Feld ausfüllen** |
| In einer Auswahlliste auswählen | **In einer Liste auswählen** |
| Ein Kästchen anhaken oder den Haken entfernen, ein Optionsfeld wählen | **Anhaken oder Haken entfernen** |
| Eine Taste drücken (Enter, Tab, Escape…) | **Eine Taste drücken** |
| Über ihre Adresse eine andere Seite der Website aufrufen | **Eine Seite aufrufen** |
| Eine Datei wählen, die das Projekt bereits hat | **Eine Datei hochladen** |

Jedes Element wird so erkannt, wie ein Mensch es beschreiben würde, zum Beispiel: Auf die Schaltfläche „In den Warenkorb“ klicken.

### Passwörter werden zu Geheimwerten

Was Sie in ein Passwortfeld eingeben, wird nie in den Plan geschrieben. Allgreen speichert es als [Geheimwert](/allgreen/de/write/steps/#einen-geheimwert-verwenden), benannt nach dem Feld (zum Beispiel `PASSWORD`), und der Schritt verwendet diesen Geheimwert. Am Ende listet der Editor die angelegten Geheimwerte auf. Ihre Werte können Sie auf der Seite **Geheimwerte** ändern.

## Angemeldet beginnen

Hat das Projekt einen Anmeldeplan (festgelegt in den **Projekteinstellungen**), öffnet sich das Fenster bereits angemeldet, mit der Sitzung des letzten Durchlaufs, der sich angemeldet hat. Der Editor zeigt das an: „Angemeldet mit der Sitzung des Durchlaufs vom …“.

Hat sich noch kein Durchlauf angemeldet, steht dort „Keine Sitzung: Starten Sie zuerst einen Durchlauf, um angemeldet zu beginnen.“ Führen Sie Ihre Pläne einmal aus und nehmen Sie dann erneut auf.

## Tabs

Ein Plan folgt jeweils einem Tab: dem ersten und einem Tab, den ein Klick geöffnet hat. Wenn Sie zum ersten Tab zurückkehren und dort etwas tun, fügt Allgreen für Sie einen Schritt **Zum ersten Tab zurückkehren** hinzu.

Was Sie in einem anderen Tab tun, wird nicht hinzugefügt.

## Was nicht hinzugefügt wird, und warum

Manche Aktionen können kein Schritt werden. Sie stehen unter **Nicht hinzugefügt**, mit dem Grund:

- **Datei-Upload** einer Datei, die das Projekt noch nicht hat: Fügen Sie diesen Schritt von Hand hinzu, um die Datei auszuwählen. Sie wird dann im Projekt aufbewahrt.
- **Klick mit einer anderen Maustaste** oder mit gedrückter Taste (Strg, Umschalt…): nicht unterstützt.
- **Element ohne sichtbaren Namen**: Allgreen kann es nicht dauerhaft beschreiben. Fügen Sie diesen Schritt von Hand hinzu und lesen Sie [Das richtige Element finden](/allgreen/de/write/elements/), oder verwenden Sie [Auf der Seite auswählen](#auf-der-seite-auswählen).
- **In einem Tab ausgeführt, dem der Plan nicht folgt**: Nur der erste Tab und einer, den ein Klick geöffnet hat, zählen.
- **Seite einer anderen Website**: Ein Plan bleibt auf der Website des Projekts. Anmeldungen über eine andere Website (eine Bezahlseite, „Anmelden mit …“) können nicht aufgenommen werden.
- **Aktion nicht unterstützt**: Fügen Sie diesen Schritt von Hand hinzu.

## Grenzen

- Das Fenster ist Chromium, in der Größe eines Computerbildschirms. Der Plan läuft trotzdem in jedem Browser und auf jedem Gerät des Projekts.
- Es gibt immer nur eine Aufnahme gleichzeitig.
- Direkt nach dem Laden einer Seite kann eine sehr schnelle Aktion verloren gehen, ohne dass sie aufgeführt wird. Fehlt ein Schritt, fügen Sie ihn von Hand hinzu.

## Auf der Seite auswählen

Wenn Sie einen Schritt von Hand schreiben, kann Allgreen sein Element für Sie ausfüllen:

1. Wählen Sie im Schritt unter **Das Element** die Option **Auf der Seite auswählen**.
2. Ein Browserfenster öffnet sich auf der Seite, auf der der Schritt handelt (die Seite des letzten Schritts **Eine Seite aufrufen** davor).
3. Klicken Sie in diesem Fenster auf das Element. Allgreen schließt das Fenster und füllt die Felder von **Erkennen an** für Sie aus.

Mit **Abbrechen** brechen Sie ab.

Der erste Klick in diesem Fenster wählt das Element. Ein Element, das erst nach anderen Klicks erscheint (ein geöffnetes Menü, ein ausgefülltes Formular), beschreiben Sie leichter selbst. Meldet Allgreen, dass es dieses Element noch nicht benennen kann, beschreiben Sie es selbst: [Das richtige Element finden](/allgreen/de/write/elements/) erklärt alle Möglichkeiten.

:::note[Unter der Haube]
**Im Browser aufnehmen** startet den eigenen Rekorder von Playwright, den hinter [codegen](https://playwright.dev/docs/codegen), und macht aus jeder Aktion, die er meldet, einen Schritt statt Code. **Auf der Seite auswählen** verwendet [`page.pickLocator`](https://playwright.dev/docs/api/class-page#page-pick-locator): Playwright wählt für das angeklickte Element die robusteste [Beschreibung](https://playwright.dev/docs/locators), und Allgreen macht daraus die Felder von **Erkennen an**.
:::
