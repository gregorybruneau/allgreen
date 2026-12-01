---
title: Ihr erstes Projekt
description: Ein Projekt erstellen oder öffnen, ihm die Adresse Ihrer Website geben und seine Browser und Geräte auswählen.
sidebar:
  order: 3
---

Ein **Projekt** ist ein Ordner mit Plänen für eine Website. Es enthält die Adresse der Website, die Browser und Geräte, auf denen getestet wird, und Ihre Pläne.

## Ein Projekt erstellen

### In der Desktop-App

1. Wählen Sie unter **Meine Projekte** die Option **Neu**.
2. Wählen Sie den Ordner, in den das Projekt kommt: einen leeren Ordner oder den Ordner Ihrer Website selbst.
3. Füllen Sie aus:
   - **Name des Projekts**: ein beliebiger Name, zum Beispiel „Mein Shop“.
   - **Adresse der Website**: die Adresse, bei der jeder Plan beginnt, zum Beispiel `https://shop.example.com`.
4. Wählen Sie **Erstellen**.

Das Projekt öffnet sich auf der Seite **Pläne**, mit einem ersten Plan, der Ihre Startseite prüft. Bearbeiten oder löschen Sie ihn.

### Über die Kommandozeile

Führen Sie `npx allgreen` in dem Ordner aus, in den das Projekt kommt. Hat der Ordner noch kein Projekt, sehen Sie **Projekt erstellen**: Füllen Sie **Name des Projekts** und **Adresse der Website** aus und wählen Sie dann **Projekt erstellen**.

## Ein vorhandenes Projekt öffnen

Wählen Sie in der Desktop-App unter **Meine Projekte** die Option **Ordner öffnen…** und wählen Sie den Ordner, der das Projekt enthält (den mit einem Ordner `allgreen` darin). Er kommt in Ihre Liste. Es ist jeweils nur ein Projekt geöffnet: **Projekt wechseln** im Menü bringt Sie zu einem anderen.

Über die Kommandozeile führen Sie `npx allgreen` in diesem Ordner aus.

:::tip
Eine Kollegin oder ein Kollege kann dieselben Pläne verwenden: Teilen Sie den Projektordner (über ein gemeinsames Laufwerk, einen Synchronisierungsdienst oder git). Jede Person behält ihre eigenen Durchläufe und Geheimwerte auf ihrem eigenen Computer.
:::

## Adresse, Browser und Geräte festlegen

Öffnen Sie **Projekteinstellungen** im Menü. Die Adresse der Website steht in der ersten Karte, **Die Website**; Browser und Geräte in der zweiten, **Browser und Geräte**.

![Die Projekteinstellungen](../../../../assets/screens/de/project-settings.png)

- **Adresse der Website**: wo jeder Plan beginnt. Ein Schritt „Eine Seite aufrufen“ braucht nur das Ende der Adresse, etwa `/warenkorb`. Um dieselben Pläne auf einer anderen Version Ihrer Website zu testen (einer Testseite, einer neuen Version), ändern Sie diese Adresse.
- **Browser**: Chromium (die Engine von Chrome und Edge), Firefox und WebKit (die Engine, auf der Safari aufbaut). Jeder Plan läuft in jedem Browser, den Sie auswählen.
- **Geräte**: **Computer** und Telefone oder Tablets wie das iPhone 15. Ein neues Projekt hat Computer und iPhone 15.

Wählen Sie **Speichern** in der Leiste unten auf der Seite, wenn Sie fertig sind.

:::note[Zu Telefonen und Safari]
Ein Telefon wird hier **emuliert**: Ein Desktop-Browser übernimmt Bildschirmgröße, Touch-Bedienung und Kennung des Telefons. Das kommt einem echten Telefon nahe, ist aber keines. Ebenso ist WebKit nicht das echte Safari. Firefox kann keine Telefone emulieren: Seine Ergebnisse für Telefone zeigen **Entfällt**.
:::

Dieselbe Seite hat weitere Einstellungen: ein Passwort, das die Website verlangt, bevor sie etwas anzeigt, einen Anmeldeplan, der zuerst läuft, wie viele neue Versuche ein fehlgeschlagener Plan bekommt, wie lange ein Schritt wartet, und Banner, die geschlossen werden, sobald sie erscheinen (ein Cookie-Banner, ein Newsletter-Fenster).

## Was wo gespeichert wird

Ihre Pläne sind Dateien im Ordner `allgreen` Ihres Projekts:

| Was | Wo |
| --- | --- |
| Die Projekteinstellungen | `allgreen/` im Projektordner |
| Ihre Pläne, je eine Datei | `allgreen/plans/` |
| Dateien, die Ihre Pläne hochladen | `allgreen/files/` |
| Referenzen für Prüfungen des Aussehens | `allgreen/references/` |
| Durchläufe (Berichte, Bildschirmfotos, Videos) | Nur auf diesem Computer |
| Geheimwerte (Passwörter…) | Nur auf diesem Computer |

Sie können den Projektordner also kopieren, teilen oder sichern: Ihre Pläne gehen mit, Ihre Geheimwerte nicht.

- In der **Desktop-App** bleiben Durchläufe im eigenen Ordner der App und Geheimwerte im Schlüsselbund Ihres Computers.
- Über die **Kommandozeile** liegen Durchläufe in `.allgreen/runs/` neben dem Ordner `allgreen` und Geheimwerte in `allgreen/secrets.local.json`. Teilen Sie keines von beiden. Wenn Sie git verwenden, ist die Geheimwerte-Datei bereits ausgeschlossen; fügen Sie auch `.allgreen/` zu Ihrer `.gitignore` hinzu.

:::caution
Durchläufe brauchen Platz: Jeder fehlgeschlagene Versuch behält ein Video. Über die Kommandozeile löschen Sie alte Ordner in `.allgreen/runs/`, um Platz freizugeben.
:::

## Weiter

[Ihren ersten Plan schreiben](/allgreen/de/start/first-plan/).
