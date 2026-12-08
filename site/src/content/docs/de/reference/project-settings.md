---
title: Projekteinstellungen
description: Jede Einstellung eines Projekts und was ein Projektordner enthält.
sidebar:
  order: 4
---

Öffnen Sie **Projekteinstellungen** in der Seitenleiste. Die Einstellungen stehen in fünf Karten, jede mit einer Zeile, die sagt, wofür sie da ist. Ändern Sie, was Sie brauchen, und klicken Sie dann auf **Speichern** in der Leiste unten auf der Seite, die immer sichtbar ist. Solange Änderungen nicht gespeichert sind, zeigt die Leiste **Nicht gespeicherte Änderungen**, und **Änderungen verwerfen** stellt die gespeicherten Einstellungen wieder her. Die Einstellungen gelten für jeden Plan des Projekts.

## Die Website

![Die Karte Die Website: Projektname, Adresse der Website, Anmeldeplan und geschützter Zugang](../../../../assets/screens/de/settings-site.png)

| Einstellung | Was sie bedeutet | Standard |
| --- | --- | --- |
| **Name des Projekts** | Der Name, den Allgreen anzeigt, 1 bis 120 Zeichen. | |
| **Adresse der Website** | Die Adresse, bei der jeder Plan beginnt, zum Beispiel `https://shop.example.com`. Sie muss mit `http://` oder `https://` beginnen und darf keinen Benutzernamen und kein Passwort enthalten. Ein Schritt **Eine Seite aufrufen** hängt seine Adresse der Seite daran an: `/warenkorb` öffnet `https://shop.example.com/warenkorb`. | |
| **Anmeldeplan** | Ein Plan, der vor den anderen läuft, damit sie angemeldet beginnen. | **Keiner** |

Unter **Geschützter Zugang** zwei Schalter:

| Einstellung | Was sie bedeutet | Standard | Playwright |
| --- | --- | --- | --- |
| **Die Website verlangt ein Passwort, bevor sie etwas anzeigt** | Für eine Website hinter einem Anmeldefenster des Browsers (HTTP-„Basic“-Authentifizierung). Füllen Sie dann **Benutzername** aus und in **Passwort** den Namen des Geheimwerts, der das Passwort enthält. | Aus | [`httpCredentials`](https://playwright.dev/docs/api/class-testoptions#test-options-http-credentials) |
| **Ein Zertifikat akzeptieren, dem der Browser nicht vertraut** | Öffnet eine Website, deren Zertifikat der Browser ablehnt, etwa einen Test- oder Staging-Server mit selbstsigniertem Zertifikat. Nie für eine echte Website: Dort ist ein nicht vertrauenswürdiges Zertifikat ein Problem, das man sehen soll. | Aus | [`ignoreHTTPSErrors`](https://playwright.dev/docs/api/class-testoptions#test-options-ignore-https-errors) |

Siehe [Geheimwerte und Anmeldung](/allgreen/de/write/sign-in-and-secrets/).

## Browser und Geräte

![Die Karte Browser und Geräte](../../../../assets/screens/de/settings-browsers.png)

| Einstellung | Was sie bedeutet | Standard | Playwright |
| --- | --- | --- | --- |
| **Browser** | Chromium, Firefox und WebKit (die Engine, auf der Safari aufbaut). Mindestens einer. | | |
| **Chromium-Pläne laufen in** | Erscheint, wenn Chromium angehakt ist. **Chromium (von Allgreen heruntergeladen)**, **Google Chrome auf diesem Computer** oder **Microsoft Edge auf diesem Computer**. Firefox- und WebKit-Pläne ändern sich nicht. Chrome oder Edge muss installiert sein, sonst schlägt der Durchlauf fehl und sagt es. | **Chromium (von Allgreen heruntergeladen)** | [`channel`](https://playwright.dev/docs/api/class-testoptions#test-options-channel) |
| **Geräte** | **Computer** (ein Desktop-Fenster) und jedes Telefon oder Tablet, das Playwright kennt. Mindestens eines. Telefone und Tablets werden emuliert, sie sind nicht echt. | | |
| **Bildschirmgröße des Computers** | **Breite** (320 bis 3840) und **Höhe** (320 bis 2400) des Geräts **Computer**, in Pixeln. Füllen Sie beide aus oder keines. Telefone und Tablets behalten ihre eigene. | Leer: 1440 × 900 | [`viewport`](https://playwright.dev/docs/api/class-testoptions#test-options-viewport) |

Jeder Plan läuft in jedem Browser auf jedem Gerät. Firefox kann keine Telefone emulieren: Diese Ergebnisse zeigen **Entfällt**. Siehe [Pläne ausführen](/allgreen/de/run/running/).

## Was die Website vom Besucher sieht

![Die Karte dessen, was die Website vom Besucher sieht: Sprache, Zeitzone, Erscheinungsbild, reduzierte Bewegung](../../../../assets/screens/de/settings-visitor.png)

Wie sich der Browser Ihrer Website zeigt, in jedem Plan: bei den Durchläufen und im exportierten Playwright-Code.

| Einstellung | Was sie bedeutet | Standard | Playwright |
| --- | --- | --- | --- |
| **Sprache des Browsers** | Die Sprache, die der Browser von der Website verlangt und in der Datumsangaben und Zahlen geschrieben werden: `de-DE`, `en-US` oder einfach `de`. | Leer: die des Browsers (Englisch) | [`locale`](https://playwright.dev/docs/api/class-testoptions#test-options-locale) |
| **Zeitzone** | Der Ort, dessen Uhrzeit der Browser folgt, aus einer durchsuchbaren Liste gewählt, zum Beispiel `Europe/Berlin`. | **Die des Computers** | [`timezoneId`](https://playwright.dev/docs/api/class-testoptions#test-options-timezone-id) |
| **Darstellung** | **Wie die Website es wählt**, **Hell** oder **Dunkel**: Der Browser verlangt von der Website ihre helle oder dunkle Darstellung, wie wenn das System so eingestellt ist. | **Wie die Website es wählt** | [`colorScheme`](https://playwright.dev/docs/api/class-testoptions#test-options-color-scheme) |
| **Bewegung reduzieren** | Ein Schalter: Der Browser bittet die Website, auf Animationen zu verzichten, wie bei Menschen, die Animationen in ihren Systemeinstellungen ausschalten. | Aus | [`reducedMotion: 'reduce'`](https://playwright.dev/docs/api/class-testoptions#test-options-reduced-motion) |

## Banner und Unvorhergesehenes

![Die Karte Banner und Unvorhergesehenes: ein Cookie-Banner zum Schließen, beschrieben durch seinen Text und seine Schaltfläche Consent](../../../../assets/screens/de/settings-surprises.png)

| Einstellung | Was sie bedeutet |
| --- | --- |
| **Banner 1**, **Banner 2**… | Jedes Banner ist eine Karte mit **Wenn dies erscheint (ein Cookie-Banner, ein Newsletter-Fenster…)** und **Hierauf klicken, um es zu schließen**: etwas, das auf jeder Seite erscheinen kann, und das Element, das es schließt. Allgreen schließt es, sobald es im Weg ist, in jedem Plan. **Etwas hinzufügen, das geschlossen wird, sobald es erscheint** fügt eines hinzu, bis zu 10; die Schaltfläche zum Löschen auf einer Karte entfernt es. |
| **Fehlschlagen, wenn die Seite einen Fehler hat** | Ein Schalter: Ein Fehler im Code der Seite selbst lässt den Schritt fehlschlagen, in dem er auftritt. Standardmäßig aus. |

Siehe [Banner und Unvorhergesehenes](/allgreen/de/run/surprises/).

## Ausführung

![Die Karte Ausführung: neue Versuche nach einem Fehlschlag, Geduld, Stopp nach so vielen Fehlschlägen](../../../../assets/screens/de/settings-running.png)

| Einstellung | Was sie bedeutet | Standard |
| --- | --- | --- |
| **Neue Versuche nach einem Fehlschlag** | 0, 1 oder 2. Ein fehlgeschlagener Plan wird so oft erneut versucht, bevor er als fehlgeschlagen gilt, oder als **Erfolgreich, instabil**, wenn ein neuer Versuch erfolgreich ist. | 1 |
| **Geduld (Sekunden)** | Wie lange ein Schritt auf ein Element oder eine Prüfung wartet, bevor er fehlschlägt, von 1 bis 60. | Leer: 10 Sekunden für eine Aktion, 5 für eine Prüfung |
| **Nach so vielen Fehlschlägen anhalten** | Der Durchlauf hält nach so vielen fehlgeschlagenen Ergebnissen an. | Leer: Der Durchlauf geht bis zum Ende |

Einige Grenzen sind fest: Das Öffnen einer Seite darf bis zu 30 Sekunden dauern, ein Versuch eines Plans bis zu 2 Minuten.

## Der Projektordner

Ein Projekt ist ein Ordner auf Ihrem Computer. Allgreen bewahrt alles, was es braucht, in einem Ordner `allgreen` darin auf:

```
your-project/
└── allgreen/
    ├── project.json         the project settings
    ├── plans/               one file per plan, such as checkout.json
    ├── files/               the files your plans upload
    ├── references/          the reference images of "looks the same" checks
    ├── secrets.local.json   secret values (command line only)
    └── .gitignore           keeps secrets.local.json out of Git
```

- **`plans/`**: Jeder Plan ist eine `.json`-Datei. Ihr Dateiname (ohne `.json`) ist der Name, unter dem die Kommandozeile den Plan kennt, zum Beispiel `allgreen run checkout`.
- **`files/`**: Wenn ein Schritt eine Datei hochlädt, kopiert Allgreen sie hierher, damit der Plan sie auf jedem Computer findet.
- **`references/`**: ein Bild pro Prüfung, Browser, Gerät und System, erstellt beim ersten Durchlauf jeder Prüfung „sieht gleich aus“.
- **`secrets.local.json`**: nur mit der Kommandozeile. Die Desktop-App speichert Geheimwerte stattdessen im Schlüsselbund Ihres Computers.

Sie können den Ordner `allgreen` mit Ihrem Team teilen, zum Beispiel in Git oder einem synchronisierten Ordner, aber **teilen Sie niemals `secrets.local.json`**.

Durchläufe werden getrennt von den Plänen aufbewahrt: mit der Kommandozeile in `.allgreen/runs/` neben `allgreen/`, mit der Desktop-App im eigenen Datenordner der App. Siehe [wo Dateien aufbewahrt werden](/allgreen/de/help/faq/#wo-werden-meine-dateien-aufbewahrt).

:::caution
`.allgreen/` enthält Traces, Bildschirmfotos und gespeicherte Anmeldesitzungen, die Geheimwerte im Klartext enthalten können. Teilen Sie den Ordner nicht.
:::
